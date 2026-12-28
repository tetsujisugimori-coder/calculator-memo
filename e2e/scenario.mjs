import { captureBrowserSource } from './source-browser-bytes.mjs';
// Synthetic-only PR GUI regression harness. Run from the repository root.
import assert from "node:assert/strict";
import { runtimeResources } from "./runtime-resources.mjs";
import { assertHistoricalSourceText, expectedHistoricalBlocks } from "./source-evidence-contract.mjs";
import { exerciseAuditComparisonNavigation } from "./audit-comparison-navigation.mjs";
import { exerciseAuditBodyItemNavigation } from "./audit-body-item-navigation.mjs";
import { exerciseAuditItemNavigation } from "./audit-item-navigation.mjs";
import { exerciseAuditRoundtripNavigation } from "./audit-roundtrip-navigation.mjs";
import { exerciseAuditComparisonInsertion } from "./audit-comparison-insertion.mjs";
import { exerciseAuditRecordComparison } from "./audit-record-comparison.mjs";
import { exerciseAuditFixedRecord } from "./audit-fixed-record.mjs";
import { exerciseAuditStorage } from "./audit-storage.mjs";
import { performance } from "node:perf_hooks";
import { scenarios } from "./scenario-config.mjs";
import { validateScenarioCoverage } from "./ci-contract.mjs";
import { spawn, execFileSync } from "node:child_process";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { stripVTControlCharacters } from "node:util";

process.chdir(fileURLToPath(new URL("../", import.meta.url)));

const selected = scenarios.find(item => item.id === process.env.E2E_SCENARIO);
assert.ok(selected, "Scenario worker requires a known E2E_SCENARIO; run smoke.mjs for full coverage");
const output = process.env.GUI_EVIDENCE_DIR;
assert.ok(output, "Scenario worker requires an isolated evidence directory");
const port = Number(process.env.GUI_PORT);
assert.ok(Number.isInteger(port) && port >= 1024 && port <= 65535, "Valid isolated preview port required");
await mkdir(output, { recursive: true });
const metadata = {
  schemaVersion: 3, timings: { stages: [], screenshots: [], trace: [], input: {}, activations: [] }, screenshotCheckpoints: [], scenarios: [], status: "running", stage: "provenance", checks: [], errors: [],
  expectedSha: process.env.EXPECTED_SHA || null,
  branch: process.env.PR_BRANCH || null, pr: process.env.PR_NUMBER || null,
  run: process.env.GITHUB_RUN_ID || "local", attempt: process.env.GITHUB_RUN_ATTEMPT || "1",
  startedAt: new Date().toISOString(), node: process.version, resourcesAtStart: runtimeResources(),
  runner: { os: process.env.RUNNER_OS, image: process.env.ImageOS, version: process.env.ImageVersion },
  syntheticDataOnly: true, productionDeployed: false,
  method: "Playwright Chromium and WebKit on loopback-only Pages preview; mobile/touch emulation, not physical iPhone Safari",
};
const persist = () => writeFile(output + "/provenance.json", JSON.stringify(metadata, null, 2) + "\n");
await persist();
const origin = "http://127.0.0.1:" + port;
const base = origin + "/calculator-memo/";
let server, log, browser, context, page, expect;
let verifyBrowserSource;
let serverReady = false;
function assertOwnedServer() {
  assert.ok(server && serverReady && server.exitCode === null && server.signalCode === null && !metadata.serverError, "The preview started by this harness must still be alive");
}
let browserErrors = [];
let currentScenario;
let activeScenarioRecord;
// Locator.tap emits touch input; desktop retains mouse clicks. No forced clicks.
async function activate(locator) {
  const started = performance.now();
  const timing = { scenario: currentScenario.id, stage: metadata.stage, operation: currentScenario.hasTouch ? "tap" : "click", startMs: started };
  try {
    if (currentScenario.hasTouch) {
      const before = await page.evaluate(() => window.__guiTouchStarts);
      timing.dispatchStartMs = performance.now();
      await locator.tap();
      timing.dispatchEndMs = performance.now();
      await expect.poll(() => page.evaluate(() => window.__guiTouchStarts)).toBeGreaterThan(before);
      timing.touchObservedMs = performance.now();
      activeScenarioRecord.touchActivations = (activeScenarioRecord.touchActivations || 0) + 1;
    } else {
      timing.dispatchStartMs = performance.now();
      await locator.click();
      timing.dispatchEndMs = performance.now();
    }
  } finally {
    timing.endMs = performance.now();
    const durationMs = timing.endMs - started;
    metadata.timings.activations.push({ ...timing, durationMs });
    const input = metadata.timings.input[metadata.stage] ||= { count: 0, durationMs: 0, maxMs: 0 };
    input.count += 1; input.durationMs += durationMs; input.maxMs = Math.max(input.maxMs, durationMs);
  }
}
async function assertHorizontalFit(expectedWidth = currentScenario.width) {
  const dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }));
  assert.equal(dimensions.viewport, expectedWidth, "CSS viewport must remain configured width");
  assert.ok(dimensions.document <= dimensions.viewport + 1 && dimensions.body <= dimensions.viewport + 1, JSON.stringify(dimensions));
  for (const modal of await page.getByRole("dialog").all()) {
    if (!(await modal.isVisible())) continue;
    const bounds = await modal.boundingBox();
    assert.ok(bounds && bounds.x >= -1 && bounds.x + bounds.width <= expectedWidth + 1, "Dialog must fit horizontal viewport");
    const content = modal.locator(".modal-content");
    for (const scrollArea of await content.all()) {
      const size = await scrollArea.evaluate((element) => ({ scroll: element.scrollWidth, client: element.clientWidth }));
      // Failure-only diagnostics: identify overflowing boxes without capturing
      // their text/values or changing the layout/acceptance boundary.
      if (size.scroll > size.client + 1) {
        size.diagnostic = await scrollArea.evaluate(element => {
          const root = element.getBoundingClientRect();
          const descendants = [...element.querySelectorAll("*")];
          const round = number => Math.round(number * 100) / 100;
          const candidates = descendants.slice(0, 5000).map(child => {
            const rect = child.getBoundingClientRect();
            const style = getComputedStyle(child);
            const overflow = Math.max(root.left - rect.left, rect.right - root.right, child.scrollWidth - child.clientWidth);
            return { tag: child.tagName, class: (child.getAttribute("class") || "").slice(0, 160), role: (child.getAttribute("role") || "").slice(0, 64),
              left: round(rect.left), right: round(rect.right), width: round(rect.width), client: child.clientWidth, scroll: child.scrollWidth,
              display: style.display, gridTemplateColumns: style.gridTemplateColumns.slice(0, 160), minWidth: style.minWidth,
              whiteSpace: style.whiteSpace, fontSize: style.fontSize,
              overflow: round(overflow), visible: rect.width > 0 && rect.height > 0 };
          }).filter(item => item.visible && item.overflow > 1).sort((a, b) => b.overflow - a.overflow).slice(0, 12);
          return { container: { left: round(root.left), right: round(root.right), width: round(root.width) },
            inspected: Math.min(descendants.length, 5000), totalDescendants: descendants.length, offenders: candidates };
        });
      }
      assert.ok(size.scroll <= size.client + 1, "Synthetic modal content must not be horizontally clipped: " + JSON.stringify(size));
    }
  }
}
async function assertModalBackdropContract(expectedCount) {
  const observed = await page.locator(".modal-backdrop").evaluateAll(elements => elements.map(element => {
    const style = getComputedStyle(element), rect = element.getBoundingClientRect();
    return { filter: style.backdropFilter, position: style.position, zIndex: style.zIndex,
      nested: Boolean(element.parentElement.closest(".modal-backdrop")), hasNested: Boolean(element.querySelector(".modal-backdrop")),
      left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: innerWidth, height: innerHeight };
  }));
  assert.equal(observed.length, expectedCount, "Exercise the intended single/nested modal state");
  for (const item of observed) {
    assert.equal(item.filter, item.nested || item.hasNested ? "none" : "blur(3px)", "Only nested modal stacks suppress backdrop filters");
    assert.equal(item.position, "fixed"); assert.equal(item.zIndex, "100");
    assert.ok(item.left >= -1 && item.right <= item.width + 1 && item.top >= -1 && item.bottom <= item.height + 1, "Removing a filter containing block must not move its nested backdrop outside the viewport");
  }
}
async function exerciseFormulaLibrary(prefix) {
  await stage(prefix + ": formula-library-crud");
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem("calculation-memo:data")));
  const open = () => activate(page.getByRole("button", { name: "登録式ライブラリ", exact: true }));
  const dialog = () => page.getByRole("dialog", { name: "登録式ライブラリ", exact: true });
  await open();
  await activate(dialog().getByRole("button", { name: "計算式を登録", exact: true }));
  await dialog().getByLabel("登録名", { exact: true }).fill("Synthetic formula");
  await dialog().getByLabel("登録する計算式", { exact: true }).fill("price * quantity");
  await activate(dialog().getByRole("button", { name: "閉じる", exact: true }));
  await expect(dialog().getByRole("alert")).toContainText("編集中");
  await expect(dialog().getByLabel("登録する計算式", { exact: true })).toHaveValue("price * quantity");
  await activate(dialog().getByRole("button", { name: "登録する", exact: true }));
  await expect(dialog().getByRole("region", { name: "選択した登録式" })).toContainText("price、quantity");
  await expect(dialog()).toContainText("計算結果：未計算");
  await expect.poll(async () => (await storage()).formulaLibrary?.entries[0]).toMatchObject({ title: "Synthetic formula", expression: "price * quantity" });
  await expect(dialog().getByTestId("library-unsaved-changes")).toHaveCount(0);
  const original = await page.evaluate(() => JSON.parse(localStorage.getItem("calculation-memo:data")).formulaLibrary.entries[0]);
  await activate(dialog().getByRole("button", { name: "登録式を編集", exact: true }));
  await dialog().getByLabel("登録する計算式", { exact: true }).fill("x=2");
  await activate(dialog().getByRole("button", { name: "登録する", exact: true }));
  await expect(dialog().getByRole("alert")).toBeVisible();
  await activate(dialog().getByRole("button", { name: "編集をキャンセル", exact: true }));
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("calculation-memo:data")).formulaLibrary.entries[0]), original);
  await activate(dialog().getByRole("button", { name: "登録式を編集", exact: true }));
  await dialog().getByLabel("登録名", { exact: true }).fill("Synthetic renamed formula");
  await dialog().getByLabel("登録する計算式", { exact: true }).fill("price * quantity + tax");
  await activate(dialog().getByRole("button", { name: "登録する", exact: true }));
  await expect(dialog()).toContainText("price、quantity、tax");
  await expect(dialog().getByRole("button", { name: "Synthetic formula", exact: true })).toHaveCount(0);
  await expect(dialog().locator("h3.identity-registered")).toContainText("Synthetic renamed formula");
  await activate(dialog().getByRole("button", { name: "計算式を登録", exact: true }));
  await dialog().getByLabel("登録名", { exact: true }).fill("長い登録名".repeat(20));
  await dialog().getByLabel("登録する計算式", { exact: true }).fill("variable_with_a_very_long_name_123456789 * quantity");
  await activate(dialog().getByRole("button", { name: "登録する", exact: true }));
  await assertHorizontalFit();
  await screenshot(prefix + "-formula-library");
  await dialog().locator(".modal-content").evaluate((element) => { element.scrollTop = element.scrollHeight; });
  await expect(dialog().getByRole("button", { name: "登録式を編集", exact: true })).toBeInViewport();
  await expect(dialog().getByRole("button", { name: "登録式を削除", exact: true })).toBeInViewport();
  await assertHorizontalFit();
  await screenshot(prefix + "-formula-library-controls", currentScenario.width, false, true);
  await activate(dialog().getByRole("button", { name: "Synthetic renamed formula", exact: true }));
  await assertModalBackdropContract(1);
  const beforeNestedModal = await page.evaluate(() => localStorage.getItem("calculation-memo:data"));
  const deleteTrigger = dialog().getByRole("button", { name: "登録式を削除", exact: true });
  await deleteTrigger.focus();
  await activate(deleteTrigger);
  await assertModalBackdropContract(2);
  await assertHorizontalFit();
  const deleteCancel = page.getByRole("dialog", { name: "登録式を削除しますか？", exact: true }).getByRole("button", { name: "キャンセル", exact: true });
  if (currentScenario.hasTouch) {
    const target = await deleteCancel.boundingBox();
    assert.ok(target && target.width >= 44 && target.height >= 44, "Nested modal cancel retains its 44px touch target");
  }
  await activate(deleteCancel);
  await assertModalBackdropContract(1);
  await expect(deleteTrigger).toBeFocused();
  await assertHorizontalFit();
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeNestedModal);
  await passed(prefix + ": single nested and restored modal filters preserve viewport geometry focus touch targets and saved state");
  await expect(dialog()).toContainText("price * quantity + tax");
  await activate(dialog().getByRole("button", { name: "登録式を削除", exact: true }));
  await activate(page.getByRole("dialog", { name: "登録式を削除しますか？", exact: true }).getByRole("button", { name: "削除する", exact: true }));
  await expect(dialog().getByRole("button", { name: "Synthetic renamed formula", exact: true })).toHaveCount(0);
  await activate(dialog().getByRole("button", { name: "直前の削除を取り消す", exact: true }));
  await expect(dialog()).toContainText("price * quantity + tax");
  await expect.poll(async () => {
    const library = (await storage()).formulaLibrary;
    return { selectedId: library?.selectedId, count: library?.entries.length, restored: library?.entries.find(entry => entry.id === original.id) };
  }).toMatchObject({ selectedId: original.id, count: 2, restored: { id: original.id, title: "Synthetic renamed formula", expression: "price * quantity + tax" } });
  await expect(dialog().getByTestId("library-unsaved-changes")).toHaveCount(0);
  await activate(dialog().getByRole("button", { name: "閉じる", exact: true }));
  await page.reload();
  await open();
  await expect(dialog()).toContainText("price * quantity + tax");
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem("calculation-memo:data")));
  assert.deepEqual(after.notes, before.notes); assert.deepEqual(after.history, before.history);
  assert.equal(after.formulaLibrary.entries.length, 2);
  assert.equal(after.formulaLibrary.selectedId, original.id);
  await assertHorizontalFit();
  await activate(dialog().getByRole("button", { name: "閉じる", exact: true }));
  for (const mode of ["dark", "light"]) {
    await page.getByRole("combobox", { name: "テーマ", exact: true }).selectOption(mode);
    await expect.poll(async () => (await storage()).settings.theme).toBe(mode);
    await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
    await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
    await open();
    await activate(dialog().getByRole("button", { name: "長い登録名".repeat(20), exact: true }));
    await dialog().locator(".formula-library-detail").evaluate((element) => {
      const elements = [element, ...element.querySelectorAll("*")];
      const sizes = elements.map((child) => parseFloat(getComputedStyle(child).fontSize) * 2);
      elements.forEach((child, index) => { child.style.fontSize = sizes[index] + "px"; });
    });
    await assertHorizontalFit();
    await dialog().locator(".modal-content").evaluate((element) => { element.scrollTop = element.scrollHeight; });
    await expect(dialog().getByRole("button", { name: "登録式を編集", exact: true })).toBeInViewport();
    await screenshot(prefix + "-formula-library-" + mode + "-text-stress", currentScenario.width, false, true);
    await activate(dialog().getByRole("button", { name: "閉じる", exact: true }));
  }
  await passed(prefix + ": formula registration, syntax rejection, cancel, selection, edit, delete/undo, reload and unchanged notes/history");
}
// Shared by the live formal scenario and isolated negative controls. These are
// observations, not a replacement for the browser actions that collect them.
function assertUnknownReportSave(observed, expected) {
  assert.equal(observed.attempts, 1, "UNKNOWN must not trigger another storage mutation attempt");
  assert.equal(observed.raw, expected.raw, "Synthetic quota failure must leave the exact original raw intact");
  assert.equal(observed.title, expected.title, "UNKNOWN must retain the report title draft");
  assert.equal(observed.body, expected.body, "UNKNOWN must retain the complete Markdown draft");
  assert.equal(observed.remarks, expected.remarks, "UNKNOWN must retain all confirmation remarks");
  assert.deepEqual(observed.linkLabels, expected.linkLabels, "UNKNOWN must retain the selected evidence IDs");
  assert.equal(observed.confirmationDisabled, true, "UNKNOWN must disable confirmation retry");
  assert.equal(observed.ordinarySaveDisabled, true, "UNKNOWN must disable ordinary report save too");
}
async function exerciseFormulaReports(prefix) {
  await stage(prefix + ": formula-math-reports");
  const original = await storage();
  const now = "2026-10-23T00:00:00.000Z";
  const formulas = ["report-formula-a", "report-formula-b"].map(id => ({ id, title: "Same named formula", expression: "x * 2", createdAt: now, updatedAt: now }));
  const evidenceRecord = { id: "report-evidence-record", calculatedAt: now, persistedAt: now, evaluator: "calculator-memo-v1", status: "confirmed", blocks: [
    { blockId: "saved-source", position: 1, expression: "z = -0", evaluationMode: "note-variables", inputs: [], result: "-0", resultText: "0", status: "success" },
    { blockId: "saved-result", position: 2, expression: "z * 2", evaluationMode: "note-variables", inputs: [{ kind: "variable", name: "z", sourceBlockId: "saved-source", value: "-0" }], result: "-0", resultText: "0", status: "success" },
  ] };
  const evidenceMemo = { id: "report-evidence-memo", type: "plain-calculation", title: "Synthetic historical evidence", content: "Current edit is not past evidence", createdAt: now, updatedAt: now,
    blocks: [{ id: "saved-source", type: "calculation", expression: "z = 999", displayExpression: "z = 999", result: 999, resultText: "999", error: null, evaluationMode: "note-variables" }],
    calculationEvidence: { version: 1, records: [evidenceRecord, { ...evidenceRecord, id: "unselected-record-999" }] } };
  const fixtureNotes = [...original.notes, evidenceMemo];
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), { ...original, notes: fixtureNotes, formulaLibrary: { version: 1, entries: formulas, selectedId: formulas[0].id }, formulaReports: { version: 1, entries: [] } });
  await page.reload();
  const library = () => page.getByRole("dialog", { name: "登録式ライブラリ", exact: true });
  const report = () => page.getByRole("dialog", { name: "登録式の関連レポート", exact: true });
  const openLibrary = () => activate(page.getByRole("button", { name: "登録式ライブラリ", exact: true }));
  const closeReport = () => activate(report().getByRole("button", { name: "レポートを閉じる", exact: true }).first());
  const editFormula = async (name, expression) => {
    await activate(library().getByRole("button", { name: "登録式を編集", exact: true }));
    await library().getByLabel("登録名", { exact: true }).fill(name);
    await library().getByLabel("登録する計算式", { exact: true }).fill(expression);
    await activate(library().getByRole("button", { name: "登録する", exact: true }));
    await expect(library().getByTestId("library-unsaved-changes")).toHaveCount(0);
  };
  await openLibrary();
  const creation = library().getByRole("button", { name: "レポートを作成", exact: true });
  await creation.focus(); await page.keyboard.press("Enter");
  const body = '# 証明と導出\n\n$x^2$\n\n$$\n\\frac{1}{2}\n$$\n\n```html\n<script>alert("no")</script>\n```\n\n<img src=x onerror="window.reportExecuted=true">\n\n参考資料は未記入。\n' + '長い説明と識別情報'.repeat(50);
  await report().getByLabel("レポートタイトル", { exact: true }).fill("Synthetic report / math");
  await report().getByLabel("レポート本文（Markdown）", { exact: true }).fill(body);
  const navigationRaw = await page.evaluate(() => localStorage.getItem("calculation-memo:data"));
  const navigationBody = "# 同名\n\n```md\n# 隠す\n```\n\n" + "長い本文の行です。\n".repeat(120) + "\n## 同名\n\n### 日本語 $x^2$ <tag>\n";
  const bodyEditor = () => report().getByLabel("レポート本文（Markdown）", { exact: true });
  await bodyEditor().fill(navigationBody);
  const chapters = report().locator(".report-heading-navigation");
  await activate(chapters.locator("summary"));
  await expect(chapters.getByRole("button")).toHaveCount(3);
  await activate(chapters.getByRole("button", { name: "H2：同名", exact: true }));
  assert.equal(await bodyEditor().evaluate(el => el.value.slice(el.selectionStart, el.selectionEnd)), "## 同名");
  await expect(bodyEditor()).toBeFocused();
  assert.ok(await bodyEditor().evaluate(el => el.scrollTop > el.clientHeight), "Distant heading must scroll inside the textarea, not only move the selection");
  await activate(report().getByRole("button", { name: "レポートをプレビュー", exact: true }));
  await activate(chapters.getByRole("button", { name: "H2：同名", exact: true }));
  await expect(report().locator(".formula-report-preview h2")).toBeFocused();
  await activate(report().getByRole("button", { name: "Markdownを編集", exact: true }));
  await activate(report().getByRole("button", { name: "テンプレートを挿入（末尾に追加）", exact: true }));
  assert.ok((await bodyEditor().inputValue()).startsWith(navigationBody));
  await expect(chapters.getByRole("button")).toHaveCount(9);
  await activate(report().getByRole("button", { name: "直前のテンプレート追加を取り消す", exact: true }));
  await expect(bodyEditor()).toHaveValue(navigationBody);
  await activate(chapters.locator("summary"));
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), navigationRaw);
  await bodyEditor().fill(body);
  await passed(prefix + ": report template append and explicit undo preserve draft and raw storage; shared heading navigation distinguishes duplicates and fences with editor selection and preview focus");
  const remarks = report().getByLabel("確認時の備考（任意）", { exact: true });
  const confirmReport = report().getByRole("button", { name: "現在の式に対する内容を確認して保存", exact: true });
  const remarksPrefix = '導出式と参考文献を照合 😀\n**太字にはしない** <img src=x onerror="window.remarksExecuted=true">\n';
  const confirmationRemarks = remarksPrefix + "境".repeat(500 - remarksPrefix.length);
  assert.equal(confirmationRemarks.length, 500, "Boundary uses UTF-16 code units, including a surrogate-pair emoji");
  await remarks.fill(confirmationRemarks);
  await expect(remarks).toHaveAttribute("id", "formula-report-remarks");
  await expect(remarks).toHaveAttribute("aria-invalid", "false");
  await page.keyboard.press("Escape");
  const discard = page.getByRole("dialog", { name: "未保存のレポート編集を破棄しますか？", exact: true });
  await expect(discard).toBeVisible();
  await activate(discard.getByRole("button", { name: "編集に戻る", exact: true }));
  await expect(report().getByLabel("レポート本文（Markdown）", { exact: true })).toHaveValue(body);
  await expect(remarks).toHaveValue(confirmationRemarks);
  await remarks.fill(confirmationRemarks + "超");
  await expect(remarks).toHaveValue(confirmationRemarks + "超");
  await expect(remarks).toHaveAttribute("aria-invalid", "true");
  await expect(report().getByRole("alert")).toContainText("501/500 UTF-16");
  await expect(confirmReport).toBeDisabled();
  await activate(report().getByRole("button", { name: "レポートをプレビュー", exact: true }));
  await expect(report().locator(".katex")).not.toHaveCount(0);
  await expect(report().locator(".katex-display")).toHaveCount(1);
  await expect(report().getByRole("heading", { name: "証明と導出", exact: true })).toHaveCount(1);
  await expect(report().locator("pre code")).toContainText('<script>alert("no")</script>');
  assert.equal(await report().locator("script,img").count(), 0);
  assert.equal(await page.evaluate(() => window.reportExecuted), undefined);
  await activate(report().getByRole("button", { name: "レポートを保存", exact: true }));
  await expect.poll(async () => (await storage()).formulaReports.entries[0]).toMatchObject({ formulaId: formulas[0].id, body, confirmedExpression: null });
  await expect(remarks).toHaveValue(confirmationRemarks + "超");
  assert.deepEqual((await storage()).formulaReports.entries[0].evidence?.confirmations ?? [], []);
  await remarks.fill(confirmationRemarks);
  await expect(confirmReport).toBeEnabled();
  await passed(prefix + ": formula report renders safe Markdown math fences and HTML text; optional UTF-16 remarks reject overflow without truncation, survive canceled close and ordinary save without confirmation");
  const beforeLink = await storage();
  await activate(report().getByText("根拠となる保存済み計算記録", { exact: true }));
  const choices = report().getByLabel("関連付ける保存済み計算記録", { exact: true });
  await activate(choices); await choices.selectOption(JSON.stringify([evidenceMemo.id, evidenceRecord.id]));
  await activate(report().getByRole("button", { name: "根拠に追加", exact: true }));
  await activate(report().getByText("計算記録の詳細：Synthetic historical evidence", { exact: true }));
  await activate(report().getByText("ブロック saved-result", { exact: true }));
  // Unselected record IDs may legitimately contain the current-value sentinel.
  // Assert values only in the selected record detail, never the options list.
  await expect(choices).toContainText("unselected-record-999");
  const past = report().locator(".formula-report-evidence-item > details");
  await expect(past).toHaveCount(1);
  await expect(past).toContainText("実使用内部値"); await expect(past).toContainText("-0");
  await expect(past).not.toContainText("999");
  assert.deepEqual(await storage(), beforeLink);
  await passed(prefix + ": report evidence selection and historical actual inputs preserve negative zero without saving recalculating or using current memo values");
  for (const theme of ["light", "dark"]) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = "200%"; }, theme);
    await screenshot(prefix + "-report-evidence-" + theme + "-200-percent", currentScenario.width, false);
  }
  await page.evaluate(() => document.documentElement.style.fontSize = "");
  const beforeFailedConfirmation = await page.evaluate(() => localStorage.getItem("calculation-memo:data"));
  // A generic thrown mutation is UNKNOWN even when this synthetic fixture
  // deliberately throws before native setItem. API recovery cannot clear HOLD.
  await page.evaluate(() => {
    const setItem = Storage.prototype.setItem;
    let fail = true;
    window.__remarksWriteAttempts = 0;
    Storage.prototype.setItem = function (key, value) {
      if (this === localStorage && key === "calculation-memo:data") {
        window.__remarksWriteAttempts++;
        if (fail) throw new DOMException("Synthetic quota failure", "QuotaExceededError");
      }
      return setItem.call(this, key, value);
    };
    // Keep counting after availability returns, so a silent retry cannot pass.
    window.__allowRemarksWrite = () => { fail = false; };
  });
  await activate(confirmReport);
  const unknownNotice = report().getByRole("alert").filter({ hasText: "保存された可能性があるため再試行を停止" });
  await expect(unknownNotice).toHaveCount(1);
  await expect(unknownNotice).toBeVisible();
  await expect(report().getByRole("alert").filter({ hasText: "保存保護中" })).toBeVisible();
  await expect(remarks).toHaveValue(confirmationRemarks);
  await expect(remarks).toBeEnabled();
  const recoveryTouchStart = activeScenarioRecord.touchActivations || 0;
  // Recovery adds seven genuine UI activations, without removing historical
  // actions or disguising touch as keyboard/programmatic button activation.
  await activate(report().getByRole("button", { name: "Markdownを編集", exact: true })); // +1
  const expectedUnknown = { raw: beforeFailedConfirmation, title: "Synthetic report / math", body, remarks: confirmationRemarks,
    linkLabels: [`メモID：${evidenceMemo.id}　記録ID：${evidenceRecord.id}`] };
  const observeUnknown = async () => ({
    attempts: await page.evaluate(() => window.__remarksWriteAttempts),
    raw: await page.evaluate(() => localStorage.getItem("calculation-memo:data")),
    title: await report().getByLabel("レポートタイトル", { exact: true }).inputValue(),
    body: await bodyEditor().inputValue(), remarks: await remarks.inputValue(),
    linkLabels: await report().locator(".formula-report-evidence-item > p").allTextContents(),
    confirmationDisabled: await confirmReport.isDisabled(),
    ordinarySaveDisabled: await report().getByRole("button", { name: "レポートを保存", exact: true }).isDisabled(),
  });
  const unknownBefore = await observeUnknown();
  assertUnknownReportSave(unknownBefore, expectedUnknown);
  await page.evaluate(() => window.__allowRemarksWrite());
  // A new draft edit/render after API recovery still must not retry the unknown
  // operation. Keep the original remarks intact before leaving this runtime.
  await remarks.fill(confirmationRemarks.slice(0, -1));
  await remarks.fill(confirmationRemarks);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  // Explicit no-retry observation window, not a sleep used for UI readiness.
  const observationMs = 1600, observationStarted = performance.now();
  await page.waitForTimeout(observationMs);
  const unknownAfter = await observeUnknown();
  const observationElapsedMs = performance.now() - observationStarted;
  assertUnknownReportSave(unknownAfter, expectedUnknown);
  metadata.storageFaults = [...(metadata.storageFaults || []), { scenario: currentScenario.id, operation: "report-confirmation",
    injected: "synthetic-quota-throw-before-native-mutation", observed: "UNKNOWN/HOLD", observationMs, observationElapsedMs,
    attemptsBefore: unknownBefore.attempts, attemptsAfter: unknownAfter.attempts,
    originalRawUnchanged: unknownAfter.raw === unknownBefore.raw,
    draftRetained: unknownAfter.title === unknownBefore.title && unknownAfter.body === unknownBefore.body
      && unknownAfter.remarks === unknownBefore.remarks && JSON.stringify(unknownAfter.linkLabels) === JSON.stringify(unknownBefore.linkLabels),
    automaticRetryAttempts: unknownAfter.attempts - unknownBefore.attempts }];
  // An explicit reload creates a new runtime; this is a new user operation,
  // never a retry that clears the previous operation's uncertainty in-place.
  const reloadDialogs = [];
  const acceptReload = async dialog => { reloadDialogs.push(dialog.type()); if (dialog.type() === "beforeunload") await dialog.accept(); else await dialog.dismiss(); };
  page.on("dialog", acceptReload);
  try { await page.reload(); } finally { page.off("dialog", acceptReload); }
  assert.ok(reloadDialogs.every(type => type === "beforeunload"), "Only the explicit reload's beforeunload may be accepted");
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeFailedConfirmation);
  await openLibrary(); // +2
  await activate(library().getByRole("button", { name: "関連レポートを閲覧・編集", exact: true })); // +3
  await activate(report().getByRole("button", { name: "Markdownを編集", exact: true })); // +4
  await expect(report().getByLabel("レポートタイトル", { exact: true })).toHaveValue(expectedUnknown.title);
  await expect(bodyEditor()).toHaveValue(body);
  await expect(remarks).toHaveValue("");
  await remarks.fill(confirmationRemarks);
  await activate(report().getByText("根拠となる保存済み計算記録", { exact: true })); // +5
  await activate(choices); await choices.selectOption(JSON.stringify([evidenceMemo.id, evidenceRecord.id])); // +6
  await activate(report().getByRole("button", { name: "根拠に追加", exact: true })); // +7
  assert.deepEqual(await report().locator(".formula-report-evidence-item > p").allTextContents(), expectedUnknown.linkLabels);
  await expect(confirmReport).toBeEnabled();
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeFailedConfirmation);
  if (currentScenario.hasTouch) assert.equal(activeScenarioRecord.touchActivations - recoveryTouchStart, 7, "UNKNOWN recovery adds exactly seven native touch activations");
  await page.evaluate(() => {
    const locks = navigator.locks;
    const request = locks.request.bind(locks);
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    locks.request = (...args) => gate.then(() => request(...args));
    window.__releaseRemarksSave = () => { locks.request = request; release(); };
  });
  await activate(confirmReport);
  await expect(remarks).toBeDisabled();
  await expect(confirmReport).toBeDisabled();
  await expect(report().getByRole("status").filter({ hasText: "保存結果を確認しています" })).toHaveText("保存結果を確認しています。まだ保存済みではありません。");
  await expect(remarks).toHaveValue(confirmationRemarks);
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeFailedConfirmation);
  await page.evaluate(() => window.__releaseRemarksSave());
  await expect.poll(async () => (await storage()).formulaReports.entries[0].confirmedExpression).toBe("x * 2");
  await expect(remarks).toHaveValue("");
  const confirmed = (await storage()).formulaReports.entries[0];
  assert.deepEqual(confirmed.evidence.links, [{ memoId: evidenceMemo.id, recordId: evidenceRecord.id }]);
  assert.deepEqual(confirmed.evidence.confirmations[0].definition.variables, ["x"]);
  assert.equal(confirmed.evidence.confirmations[0].body, body);
  assert.equal(confirmed.evidence.confirmations[0].remarks, confirmationRemarks);
  assert.deepEqual((await storage()).notes, fixtureNotes);
  await closeReport();
  await expect(library().getByRole("button", { name: "関連レポートを閲覧・編集", exact: true })).toBeFocused();
  const detail = library().getByRole("region", { name: "保存済み登録式の詳細", exact: true });
  const beforeDetail = await page.evaluate(() => localStorage.getItem("calculation-memo:data"));
  await expect(detail.getByTestId("formula-detail-assessment")).toHaveText("確認済み・式一致");
  await expect(detail.locator(".katex")).not.toHaveCount(0);
  assert.equal(await detail.locator("script,img,input,textarea").count(), 0);
  await detail.getByText(/^確認履歴（1件）/).focus(); await page.keyboard.press("Enter");
  await activate(detail.getByText(/確認日時：.*最後の確認記録/));
  await expect(detail).toContainText(confirmed.evidence.confirmations[0].id);
  const savedRemarks = detail.locator("[data-confirmation-id]").getByRole("region", { name: "確認時の備考", exact: true });
  assert.equal(await savedRemarks.locator("p").nth(1).textContent(), confirmationRemarks);
  assert.equal(await savedRemarks.locator("img,script,strong").count(), 0);
  assert.equal(await page.evaluate(() => window.remarksExecuted), undefined);
  await activate(detail.getByRole("button", { name: "保存済み詳細を再取得", exact: true }));
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async text => { window.__formulaReportCopy = text; } } }));
  await activate(detail.getByRole("button", { name: "保存済みレポート本文をコピー", exact: true }));
  assert.equal(await page.evaluate(() => window.__formulaReportCopy), body);
  const detailDownloadPromise = page.waitForEvent("download");
  await activate(detail.getByRole("button", { name: "保存済みレポート.mdをダウンロード", exact: true }));
  assert.equal(await readFile(await (await detailDownloadPromise).path(), "utf8"), body);
  await activate(library().getByRole("button", { name: "Same named formula", exact: true }).nth(1));
  await expect(library().getByRole("region", { name: "保存済み登録式の詳細", exact: true })).toContainText("関連レポートは未登録");
  await activate(library().getByRole("button", { name: "Same named formula", exact: true }).first());
  for (const theme of ["light", "dark"]) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = "200%"; }, theme);
    await assertHorizontalFit();
  }
  await page.evaluate(() => document.documentElement.style.fontSize = "");
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeDetail);
  await passed(prefix + ": saved formula detail safely renders report and history, preserves raw storage during selection refresh copy download, and fits both themes at 200 percent text");
  await expect(library().locator(".formula-library-list > li").first().getByText("確認済み", { exact: true })).toBeVisible();
  await editFormula("Renamed report formula", "x * 2");
  await expect(detail.getByTestId("formula-detail-assessment")).toHaveText("確認済み・式一致");
  await activate(library().getByRole("button", { name: "関連レポートを閲覧・編集", exact: true }));
  await expect(report()).toContainText("確認済み・式一致");
  await closeReport();
  await editFormula("Renamed report formula", "x * 3");
  await expect(detail.getByTestId("formula-detail-assessment")).toHaveText("要再確認・式変更あり");
  await expect(detail).toContainText("x * 3");
  await expect(library().locator(".formula-library-list > li").first().getByText("要再確認", { exact: true })).toBeVisible();
  await activate(library().getByRole("button", { name: "関連レポートを閲覧・編集", exact: true }));
  await expect(report()).toContainText("式変更あり");
  assert.equal((await storage()).formulaReports.entries[0].confirmedExpression, "x * 2");
  await activate(report().getByRole("button", { name: "現在の式に対する内容を確認して保存", exact: true }));
  await expect.poll(async () => (await storage()).formulaReports.entries[0].evidence.confirmations.at(-1).definition.expression).toBe("x * 3");
  assert.equal((await storage()).formulaReports.entries[0].evidence.confirmations.at(-1).remarks, "");
  await activate(report().getByRole("button", { name: "Markdownを編集", exact: true }));
  await report().getByLabel("レポート本文（Markdown）", { exact: true }).fill(body + "\n編集");
  await remarks.fill("通常保存では履歴へ記録しない備考");
  await activate(report().getByRole("button", { name: "レポートを保存", exact: true }));
  await expect.poll(async () => (await storage()).formulaReports.entries[0].body).toBe(body + "\n編集");
  assert.equal((await storage()).formulaReports.entries[0].confirmedExpression, "x * 2");
  assert.equal((await storage()).formulaReports.entries[0].evidence.confirmations.length, 2);
  await expect(remarks).toHaveValue("通常保存では履歴へ記録しない備考");
  assert.deepEqual((await storage()).formulaReports.entries[0].evidence.confirmations[0], confirmed.evidence.confirmations[0]);
  await remarks.fill(""); // The user may explicitly clear an unsaved draft before closing.
  await expect(report()).toContainText("未確認");
  await passed(prefix + ": explicit report confirmation binds expression and content while rename remains distinct from expression changes and body edits invalidate confirmation");
  await closeReport();
  await expect(detail.getByTestId("formula-detail-assessment")).toHaveText("未確認");
  await expect(detail.getByRole("region", { name: "保存済み関連レポート", exact: true })).toContainText("編集");
  await expect(library().locator(".formula-library-list > li").first().getByText("未確認", { exact: true })).toBeVisible();
  await passed(prefix + ": list assessments follow successful formula and report saves without treating old confirmation history as current confirmation");
  await activate(library().getByRole("button", { name: "Same named formula", exact: true }));
  await expect(library().getByRole("button", { name: "レポートを作成", exact: true })).toHaveCount(1);
  await activate(library().getByRole("button", { name: "Renamed report formula", exact: true }));
  await activate(library().getByRole("button", { name: "登録式を削除", exact: true }));
  await expect(page.getByRole("dialog", { name: "登録式を削除しますか？", exact: true })).toContainText("レポート");
  await activate(page.getByRole("dialog", { name: "登録式を削除しますか？", exact: true }).getByRole("button", { name: "削除する", exact: true }));
  await expect.poll(async () => (await storage()).formulaReports.entries.length).toBe(1);
  await activate(library().getByRole("button", { name: /Synthetic report \/ math/ }));
  await expect(report()).toContainText("登録式が見つからない");
  await expect(report().getByRole("button", { name: "現在の式に対する内容を確認して保存", exact: true })).toBeDisabled();
  const saved = (await storage()).formulaReports.entries[0];
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async text => { window.__formulaReportCopy = text; } } }));
  await activate(report().getByRole("button", { name: "レポート本文をコピー", exact: true }));
  assert.equal(await page.evaluate(() => window.__formulaReportCopy), saved.body);
  const downloadPromise = page.waitForEvent("download");
  await activate(report().getByRole("button", { name: "レポート.mdをダウンロード", exact: true }));
  const download = await downloadPromise;
  assert.equal(await readFile(await download.path(), "utf8"), saved.body);
  assert.ok(!download.suggestedFilename().includes("/"));
  assert.deepEqual((await storage()).formulaReports.entries[0], saved);
  await passed(prefix + ": stable formula IDs separate same-name entries and deletion retains orphan report for exact Markdown copy and download rescue");
  for (const theme of ["light", "dark"]) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = "200%"; }, theme);
    const keyboardActivate = async locator => { await locator.focus(); await page.keyboard.press("Enter"); };
    await keyboardActivate(report().getByRole("button", { name: "Markdownを編集", exact: true }));
    const beforeTemplate = await bodyEditor().inputValue();
    await keyboardActivate(report().getByRole("button", { name: "テンプレートを挿入（末尾に追加）", exact: true }));
    assert.ok((await bodyEditor().inputValue()).startsWith(beforeTemplate));
    await keyboardActivate(report().getByRole("button", { name: "直前のテンプレート追加を取り消す", exact: true }));
    await expect(bodyEditor()).toHaveValue(beforeTemplate);
    await keyboardActivate(report().getByRole("button", { name: "レポートをプレビュー", exact: true }));
    await keyboardActivate(chapters.locator("summary"));
    await keyboardActivate(chapters.getByRole("button").first());
    await expect(report().locator(".formula-report-preview h1")).toBeFocused();
    await keyboardActivate(chapters.locator("summary"));
    assert.deepEqual((await storage()).formulaReports.entries[0], saved);
    await report().getByRole("button", { name: "レポート.mdをダウンロード", exact: true }).scrollIntoViewIfNeeded();
    await expect(report().getByRole("button", { name: "レポート.mdをダウンロード", exact: true })).toBeInViewport();
    await expect(report().locator(".report-heading-navigation summary")).toBeVisible();
    await screenshot(prefix + "-formula-report-" + theme + "-200-percent", currentScenario.width, false);
  }
  await page.evaluate(() => document.documentElement.style.fontSize = "");
  await passed(prefix + ": formula report editor and rescue controls remain reachable in both themes at 200 percent text across desktop and mobile widths");
  await closeReport(); await activate(library().getByRole("button", { name: "閉じる", exact: true }).first());
  await page.reload(); await openLibrary();
  await activate(library().getByRole("button", { name: /Synthetic report \/ math/ }));
  await activate(report().getByRole("button", { name: "Markdownを編集", exact: true }));
  await expect(report().getByLabel("レポート本文（Markdown）", { exact: true })).toHaveValue(saved.body);
  assert.deepEqual((await storage()).notes, fixtureNotes); assert.deepEqual((await storage()).history, original.history);
  await closeReport(); await activate(library().getByRole("button", { name: "閉じる", exact: true }).first());
  await openLibrary();
  await activate(library().getByRole("button", { name: /Synthetic report \/ math/ }));
  await activate(report().getByText("根拠となる保存済み計算記録", { exact: true }));
  const missing = await storage(); missing.notes = missing.notes.filter(note => note.id !== evidenceMemo.id);
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), missing);
  await activate(report().getByRole("button", { name: "保存済み根拠を再取得", exact: true }));
  await expect(report()).toContainText("参照不能");
  await expect(report().getByText("計算記録の詳細：Synthetic historical evidence", { exact: true })).toHaveCount(0);
  assert.deepEqual(await storage(), missing);
  await passed(prefix + ": explicit evidence refresh shows missing stable IDs without stale values or writes and retained confirmation history survives content edits");
  await closeReport(); await activate(library().getByRole("button", { name: "閉じる", exact: true }).first());
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), original);
  await page.reload();
  await passed(prefix + ": formula report and orphan survive reload without altering existing calculation notes history or registered execution data");
}

async function exerciseFormulaQuotes(prefix) {
  await stage(prefix + ": formula-calculation-quotes");
  const original = await storage();
  const now = "2026-10-24T00:00:00.000Z";
  const formula = { id: "quote-formula", title: "Quote formula", expression: "x * 2", createdAt: now, updatedAt: now };
  const record = { id: "quote-record-" + "r".repeat(100), calculatedAt: now, persistedAt: now, evaluator: "calculator-memo-v1", status: "confirmed", blocks: [
    { blockId: "quote-source", position: 1, expression: "z = -0", evaluationMode: "note-variables", inputs: [], result: "-0", resultText: "0", status: "success" },
    { blockId: "quote-result", position: 2, expression: "z*2" + "+0".repeat(100), evaluationMode: "note-variables", inputs: [{ kind: "variable", name: "z", sourceBlockId: "quote-source", value: "-0" }], result: "-0", resultText: "0", status: "success" },
  ] };
  const comparisonRecord = { ...structuredClone(record), id: "quote-comparison-record", blocks: [
    { ...structuredClone(record.blocks[0]), expression: "z = 6", result: "6", resultText: "6" },
    { ...structuredClone(record.blocks[1]), inputs: [{ kind: "variable", name: "z", sourceBlockId: "quote-source", value: "6" }], result: "12", resultText: "12" },
    { blockId: "quote-added", position: 3, expression: "8", evaluationMode: "note-variables", inputs: [], result: "8", resultText: "8", status: "success" },
  ] };
  const unlinkedRecord = { ...structuredClone(comparisonRecord), id: "quote-unlinked-record" };
  const memo = { id: "quote-memo", type: "plain-calculation", title: "Quote saved source", content: "Current draft is not historical evidence", createdAt: now, updatedAt: now,
    blocks: [{ id: "quote-source", type: "calculation", expression: "z = 999", displayExpression: "z = 999", result: 999, resultText: "999", error: null, evaluationMode: "note-variables" }], calculationEvidence: { version: 1, records: [record, comparisonRecord, unlinkedRecord] } };
  const otherMemo = { ...structuredClone(memo), id: "quote-other-memo", title: "Unrelated linked memo" };
  const body = "前文\n選択した文章も残す\n後文";
  const savedReport = { id: "quote-report", formulaId: formula.id, title: "Quote report", body, createdAt: now, updatedAt: now, confirmedExpression: null,
    evidence: { version: 1, links: [{ memoId: memo.id, recordId: record.id }, { memoId: memo.id, recordId: comparisonRecord.id }, { memoId: otherMemo.id, recordId: comparisonRecord.id }], confirmations: [] } };
  const seeded = { ...original, notes: [...original.notes, memo, otherMemo], formulaLibrary: { version: 1, entries: [formula], selectedId: formula.id }, formulaReports: { version: 1, entries: [savedReport] } };
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), seeded);
  await page.reload();
  const library = () => page.getByRole("dialog", { name: "登録式ライブラリ", exact: true });
  const report = () => page.getByRole("dialog", { name: "登録式の関連レポート", exact: true });
  const picker = () => page.getByRole("dialog", { name: "計算根拠を引用", exact: true });
  const editor = () => report().getByLabel("レポート本文（Markdown）", { exact: true });
  const tracking = () => report().getByRole("region", { name: "計算根拠引用の状態", exact: true });
  const assertQuoteWrapping = async region => {
    const codes = region.locator('pre > code[data-language="text"], pre > code[data-language="calculator-memo-evidence-v1"]');
    await expect(codes).toHaveCount(2);
    for (const code of await codes.all()) {
      const dimensions = await code.evaluate(element => {
        const pre = element.parentElement;
        return { whiteSpace: getComputedStyle(element).whiteSpace, codeScroll: element.scrollWidth, codeClient: element.clientWidth, preScroll: pre.scrollWidth, preClient: pre.clientWidth };
      });
      assert.equal(dimensions.whiteSpace, "pre-wrap", "Citation code must wrap despite the general Markdown code selector");
      assert.ok(dimensions.codeScroll <= dimensions.codeClient + 1 && dimensions.preScroll <= dimensions.preClient + 1, "Citation must not require internal horizontal scrolling: " + JSON.stringify(dimensions));
    }
  };
  const inspectThemes = async region => {
    for (const theme of ["light", "dark"]) {
      await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = "200%"; }, theme);
      await assertQuoteWrapping(region); await assertHorizontalFit();
    }
    await page.evaluate(() => document.documentElement.style.fontSize = "");
  };
  const open = async (verifySaved = false) => {
    await activate(page.getByRole("button", { name: "登録式ライブラリ", exact: true }));
    if (verifySaved) await inspectThemes(library().getByRole("region", { name: "保存済み関連レポート", exact: true }));
    await activate(library().getByRole("button", { name: "関連レポートを閲覧・編集", exact: true }));
    if (verifySaved) await inspectThemes(report().getByRole("region", { name: "関連レポートのプレビュー", exact: true }));
    await activate(report().getByRole("button", { name: "Markdownを編集", exact: true }));
  };
  await open();
  const rawBefore = await page.evaluate(() => localStorage.getItem("calculation-memo:data"));
  await activate(report().getByRole("button", { name: "計算根拠を引用", exact: true }));
  await activate(picker().getByRole("button", { name: "引用選択を取り消す", exact: true }));
  await expect(editor()).toHaveValue(body);
  const insert = async () => {
    await editor().evaluate(element => { element.focus(); element.setSelectionRange(3, 13); });
    await activate(report().getByRole("button", { name: "計算根拠を引用", exact: true }));
    await picker().getByLabel("引用する保存済み計算記録", { exact: true }).selectOption(JSON.stringify([memo.id, record.id]));
    await picker().getByLabel("引用するブロック", { exact: true }).selectOption("quote-result");
    // Assert recorded values, excluding acquisition timestamps and identifiers.
    await expect(picker().locator(".evidence-block-values")).toContainText("-0");
    await expect(picker().locator(".evidence-block-values")).not.toContainText("999");
    await activate(picker().getByRole("button", { name: "引用の挿入前プレビュー", exact: true }));
    await expect(picker().getByRole("region", { name: "引用の挿入前プレビュー", exact: true })).toContainText("quote-result");
    await inspectThemes(picker().getByRole("region", { name: "引用の挿入前プレビュー", exact: true }));
    await activate(picker().getByRole("button", { name: "この引用を本文へ挿入", exact: true }));
    const inserted = await editor().inputValue();
    assert.ok(inserted.startsWith(body.slice(0, 3)) && inserted.endsWith(body.slice(3)), "Citation insertion preserves the selected text and unrelated suffix");
    assert.ok(inserted.includes("calculator-memo-evidence-v1"));
    assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), rawBefore);
    return inserted;
  };
  await insert();
  await activate(report().getByRole("button", { name: "直前の引用を取り消す", exact: true }));
  await expect(editor()).toHaveValue(body);
  const quotedBody = await insert();
  for (const theme of ["light", "dark"]) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = "200%"; }, theme);
    await assertHorizontalFit();
  }
  await page.evaluate(() => document.documentElement.style.fontSize = "");
  await activate(report().getByRole("button", { name: "レポートを保存", exact: true }));
  await expect.poll(async () => (await storage()).formulaReports.entries[0].body).toBe(quotedBody);
  assert.deepEqual((await storage()).formulaReports.entries[0].evidence.confirmations, []);
  assert.deepEqual((await storage()).notes, seeded.notes); assert.deepEqual((await storage()).history, original.history);
  await page.reload(); await open(true);
  await expect(editor()).toHaveValue(quotedBody);
  const beforeView = await page.evaluate(() => localStorage.getItem("calculation-memo:data"));
  await activate(tracking().getByRole("button", { name: "引用元の保存記録・ブロックを開く", exact: true }));
  const source = page.getByRole("dialog", { name: "引用元の保存記録・ブロック", exact: true });
  await expect(source).toContainText("quote-result"); await expect(source.locator(".evidence-block-values")).toContainText("-0"); await expect(source.locator(".evidence-block-values")).not.toContainText("999");
  await activate(source.getByRole("button", { name: "引用元表示を閉じる", exact: true }));
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeView);
  await passed(prefix + ": saved calculation quote cancel insertion undo preview ordinary save reload and source block viewing preserve selected text negative zero and confirmation history in both themes at 200 percent");
  const comparison = () => page.getByRole("dialog", { name: "引用時の記録と別の保存記録を比較", exact: true });
  const differences = () => comparison().getByRole("region", { name: "引用時と比較先の差分", exact: true });
  const selectedDifference = () => comparison().getByRole("region", { name: "選択ブロックの差分", exact: true });
  const comparisonTrigger = () => tracking().getByRole("button", { name: "別の保存記録と比較", exact: true });
  const target = () => comparison().getByLabel("比較先の保存記録", { exact: true });
  const targetKey = JSON.stringify([memo.id, comparisonRecord.id]);
  const openComparison = async () => {
    await comparisonTrigger().focus();
    await activate(comparisonTrigger());
    await expect(target()).toHaveValue("");
    await expect(differences()).toHaveCount(0);
    assert.deepEqual(await target().locator("option").evaluateAll(options => options.map(option => option.value)), ["", targetKey], "Only another explicitly linked record from the quoted memo may be selected");
    await target().selectOption(targetKey);
    await expect(differences()).toContainText("変更 2 / 追加 1 / 削除 0");
    await expect(selectedDifference()).toContainText("quote-result");
    await expect(selectedDifference()).toContainText("-0");
    await expect(selectedDifference()).toContainText("12");
    await expect(differences()).not.toContainText("999");
  };
  await openComparison();
  for (const theme of ["light", "dark"]) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = "200%"; }, theme);
    await assertHorizontalFit();
  }
  await page.evaluate(() => document.documentElement.style.fontSize = "");
  await comparison().getByRole("button", { name: "比較表示を閉じる", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(comparison().getByRole("button", { name: "閉じる", exact: true })).toBeFocused();
  await differences().getByLabel("詳細を確認するブロック", { exact: true }).selectOption("quote-added");
  await expect(selectedDifference()).toContainText("引用時の記録には存在しません");
  await activate(comparison().getByRole("button", { name: "比較表示を閉じる", exact: true }));
  await expect(comparisonTrigger()).toBeFocused();
  const editedBody = quotedBody.replace("z*2", "manually edited citation");
  assert.notEqual(editedBody, quotedBody);
  await editor().fill(editedBody);
  await openComparison();
  await expect(comparison().getByRole("status")).toContainText("引用本文は編集されています");
  await expect(selectedDifference()).toContainText(record.blocks[1].expression);
  await expect(selectedDifference()).not.toContainText("manually edited citation");
  await activate(comparison().getByRole("button", { name: "比較表示を閉じる", exact: true }));
  await editor().fill(quotedBody);
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeView);
  await passed(prefix + ": explicit quote comparison excludes unrelated and unlinked records, preserves embedded negative zero and full block differences, edited citation notice and two-theme 200 percent layout without saving");
  const insertionPreview = () => page.getByRole("dialog", { name: "差分の挿入前プレビュー", exact: true });
  const prepareDifference = async () => {
    await activate(comparison().getByRole("button", { name: "差分をレポートに挿入", exact: true }));
    await expect(insertionPreview()).toContainText("quote-report");
    await expect(insertionPreview()).toContainText(record.id);
    await expect(insertionPreview()).toContainText(comparisonRecord.id);
    await expect(insertionPreview()).toContainText("保存と確認は別操作");
    await expect(editor()).toHaveValue(quotedBody);
    assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeView);
  };
  await editor().evaluate(element => { element.focus(); element.setSelectionRange(0, 3); });
  await openComparison();
  await prepareDifference();
  for (const theme of ["light", "dark"]) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = "200%"; }, theme);
    await assertHorizontalFit();
    for (const code of await insertionPreview().locator('pre > code').all()) {
      assert.ok(await code.evaluate(element => element.scrollWidth <= element.clientWidth + 1), "Difference data must wrap inside the preview at 200 percent");
    }
  }
  await page.evaluate(() => document.documentElement.style.fontSize = "");
  await activate(insertionPreview().getByRole("button", { name: "差分挿入をキャンセル", exact: true }));
  await expect(comparison().getByRole("button", { name: "差分をレポートに挿入", exact: true })).toBeFocused();
  await prepareDifference();
  await insertionPreview().getByRole("button", { name: "差分挿入をキャンセル", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(insertionPreview().getByRole("button", { name: "閉じる", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(insertionPreview()).toHaveCount(0);
  await expect(comparison().getByRole("button", { name: "差分をレポートに挿入", exact: true })).toBeFocused();
  await prepareDifference();
  await activate(insertionPreview().getByRole("button", { name: "この差分を本文へ挿入", exact: true }));
  await expect(comparison()).toHaveCount(0); await expect(editor()).toBeFocused();
  const differenceBody = await editor().inputValue();
  assert.ok(differenceBody.length > quotedBody.length && differenceBody.endsWith(quotedBody), "Difference insertion at selected start preserves the complete original quote and selected text");
  assert.equal(differenceBody.split("calculator-memo-evidence-v1").length, quotedBody.split("calculator-memo-evidence-v1").length, "Difference must not create or replace quote metadata");
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeView);
  await expect(report().getByRole("button", { name: "直前の引用を取り消す", exact: true })).toBeDisabled();
  const sourceAudit = () => page.getByRole("dialog", { name: "比較差分の出典確認", exact: true });
  const sourceTrigger = () => report().getByRole("button", { name: "比較差分1の出典を確認", exact: true });
  await sourceTrigger().focus();
  await activate(sourceTrigger());
  await expect(sourceAudit()).toContainText(record.id);
  await expect(sourceAudit()).toContainText(comparisonRecord.id);
  await expect(sourceAudit()).toContainText(memo.id);
  await expect(sourceAudit()).toContainText("quote-result");
  const identityParagraph = sourceAudit().locator('p').filter({ hasText: /^差分ID：/ });
  await expect(identityParagraph).toHaveCount(1);
  const timestampParagraphs = sourceAudit().locator('p').filter({ hasText: /^(保存原本取得日時：|元引用日時：)/ });
  await expect(timestampParagraphs).toHaveCount(2);
  assertHistoricalSourceText(await sourceAudit().textContent(), await identityParagraph.textContent(), formula.id, await timestampParagraphs.allTextContents());
  for (const theme of ["light", "dark"]) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = "200%"; }, theme);
    await assertHorizontalFit();
  }
  await page.evaluate(() => document.documentElement.style.fontSize = "");
  for (const side of ["比較元", "比較先"]) {
    const trigger = sourceAudit().getByRole("button", { name: `${side}の保存記録を開く`, exact: true });
    await trigger.focus(); await activate(trigger);
    const detail = page.getByRole("dialog", { name: "出典の保存記録詳細", exact: true });
    await expect(detail).toContainText(side === "比較元" ? record.id : comparisonRecord.id);
    const expectedRecord = side === "比較元" ? record : comparisonRecord;
    const observedBlocks = await detail.locator('.evidence-block-values').evaluateAll(nodes => nodes.map(node => {
      const read = (root, label) => [...root.querySelectorAll('dt')].find(dt => dt.textContent === label)?.nextElementSibling?.textContent;
      return { position: read(node, '本文順'), execution: read(node, '実行順'), mode: read(node, '計算モード'),
        expression: read(node, '当時の入力式'), display: read(node, '当時の表示結果'), internal: read(node, '当時の内部結果'),
        inputs: [...node.querySelectorAll('li')].map(input => ({ source: read(input, '実使用元ID'), value: read(input, '実使用内部値'), position: read(input, '参照元の当時の本文順') })) };
    }));
    assert.deepEqual(observedBlocks, expectedHistoricalBlocks(expectedRecord), 'Both selected historical records must retain exact expressions, actual inputs, internal values and display values');
    await assertHorizontalFit();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
  await activate(sourceAudit().getByRole("button", { name: "引用時点の比較を再確認", exact: true }));
  await expect(page.getByRole("region", { name: "引用時点の比較差分", exact: true })).toContainText("変更 2 / 追加 1 / 削除 0");
  await page.keyboard.press("Escape");
  await activate(sourceAudit().getByRole("button", { name: "現在の出典同士を比較", exact: true }));
  await expect(page.getByRole("region", { name: "現在の出典の比較差分", exact: true })).toContainText("変更 2 / 追加 1 / 削除 0");
  await page.keyboard.press("Escape");
  await sourceAudit().getByRole("button", { name: "出典確認を閉じる", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(sourceAudit().getByRole("button", { name: "閉じる", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(sourceAudit()).toHaveCount(0); await expect(sourceTrigger()).toBeFocused();
  await expect(editor()).toHaveValue(differenceBody);
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeView);
  await passed(prefix + ": difference source audit distinguishes both saved records and historical/current comparisons with read-only detail navigation, keyboard focus and two-theme 200 percent layout");
  await activate(report().getByRole("button", { name: "レポートをプレビュー", exact: true }));
  const reportPreview = report().getByRole("region", { name: "関連レポートのプレビュー", exact: true });
  for (const theme of ["light", "dark"]) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = "200%"; }, theme);
    await assertHorizontalFit();
    for (const code of await reportPreview.locator('pre > code').all()) assert.ok(await code.evaluate(element => element.scrollWidth <= element.clientWidth + 1), "Inserted difference data and quote must wrap in ordinary report preview");
  }
  await page.evaluate(() => document.documentElement.style.fontSize = "");
  await activate(report().getByRole("button", { name: "Markdownを編集", exact: true }));
  await expect(editor()).toHaveValue(differenceBody);
  await activate(report().getByRole("button", { name: "直前の差分挿入を取り消す", exact: true }));
  await expect(editor()).toHaveValue(quotedBody);
  await editor().evaluate(element => { element.focus(); element.setSelectionRange(0, 3); });
  await openComparison(); await prepareDifference();
  await activate(insertionPreview().getByRole("button", { name: "この差分を本文へ挿入", exact: true }));
  const afterSecondInsert = await editor().inputValue();
  await editor().fill(afterSecondInsert + "\n利用者の後続編集");
  await expect(report().getByRole("button", { name: "直前の差分挿入を取り消す", exact: true })).toBeDisabled();
  await expect(editor()).toHaveValue(afterSecondInsert + "\n利用者の後続編集");
  await editor().fill(quotedBody);
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeView);
  await passed(prefix + ": diff preview cancel and Escape preserve storage, explicit cursor insertion preserves quote and selection, exact undo cannot erase later edits, both themes 200 percent fit and keyboard focus return");
  // P2: unknown reserved-prefix fences must not unlock the remainder of a tracked difference.
  const damagedDifference = afterSecondInsert.replace("```calculator-memo-difference-v1", "```calculator-memo-difference-preview\n{}\n```\n\n保護対象😀文章\n\n```calculator-memo-difference-v1");
  assert.notEqual(damagedDifference, afterSecondInsert);
  await editor().fill(damagedDifference);
  await expect(editor()).toHaveValue(damagedDifference);
  const protectedStart = damagedDifference.indexOf("保護対象😀文章") + "保護対象😀".length;
  const protectedEnd = protectedStart + 2;
  const readProtectedSelection = () => editor().evaluate(element => [element.selectionStart, element.selectionEnd]);
  const setProtectedSelection = async () => {
    await editor().evaluate((element, selection) => { element.focus(); element.setSelectionRange(selection.start, selection.end); }, { start: protectedStart, end: protectedEnd });
    assert.deepEqual(await readProtectedSelection(), [protectedStart, protectedEnd], "Protected-range selection must be established before opening an insertion dialog");
  };
  const assertProtectedDraft = async () => {
    await expect(editor()).toHaveValue(damagedDifference);
    assert.deepEqual(await editor().evaluate(element => [element.selectionStart, element.selectionEnd]), [protectedStart, protectedEnd]);
    assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeView);
    assert.deepEqual((await storage()).formulaReports.entries[0].evidence.confirmations, []);
    await expect(report().getByRole("button", { name: "直前の差分挿入を取り消す", exact: true })).toBeDisabled();
    await expect(report().getByRole("button", { name: "直前の引用を取り消す", exact: true })).toBeDisabled();
    await expect(report().getByRole("region", { name: "比較差分の出典", exact: true })).not.toContainText("引用時の差分本文と追跡情報が一致しています");
  };
  await setProtectedSelection();
  const quoteTrigger = report().getByRole("button", { name: "計算根拠を引用", exact: true });
  await activate(quoteTrigger);
  assert.deepEqual(await readProtectedSelection(), [protectedStart, protectedEnd], "Opening quote picker must preserve the protected textarea selection");
  await picker().getByLabel("引用する保存済み計算記録", { exact: true }).selectOption(JSON.stringify([memo.id, record.id]));
  await picker().getByLabel("引用するブロック", { exact: true }).selectOption("quote-result");
  await activate(picker().getByRole("button", { name: "引用の挿入前プレビュー", exact: true }));
  await activate(picker().getByRole("button", { name: "この引用を本文へ挿入", exact: true }));
  await expect(picker()).toHaveCount(0); await expect(quoteTrigger).toBeFocused();
  await expect(report().getByRole("alert").filter({ hasText: "比較差分" })).toBeVisible();
  await assertProtectedDraft();
  await setProtectedSelection(); await openComparison();
  await activate(comparison().getByRole("button", { name: "差分をレポートに挿入", exact: true }));
  await expect(insertionPreview()).toHaveCount(0);
  await expect(comparison().getByRole("alert").filter({ hasText: "比較差分" })).toBeVisible();
  for (const theme of ["light", "dark"]) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = "200%"; }, theme);
    await assertHorizontalFit();
  }
  await page.evaluate(() => document.documentElement.style.fontSize = "");
  await assertProtectedDraft();
  await activate(comparison().getByRole("button", { name: "比較表示を閉じる", exact: true }));
  await expect(comparisonTrigger()).toBeFocused();
  await assertProtectedDraft();
  await editor().fill(quotedBody);
  await passed(prefix + ": unknown intermediate difference fence rejects both insertion paths while preserving selection snapshots raw storage and confirmation history with focus return and two-theme 200 percent errors");
  await openComparison();
  await prepareDifference();
  const changed = await storage();
  changed.notes.find(item => item.id === memo.id).calculationEvidence.records[0].blocks[1].resultText = "changed saved display";
  // Synthetic notification ordering is controlled here; real second-tab save is covered by the adjacent refresh scenario.
  await page.evaluate(data => { const key = "calculation-memo:data"; const oldValue = localStorage.getItem(key); const newValue = JSON.stringify(data); localStorage.setItem(key, newValue); dispatchEvent(new StorageEvent("storage", { key, oldValue, newValue, storageArea: localStorage })); }, changed);
  await expect(insertionPreview()).toHaveCount(0);
  await expect(differences()).toHaveCount(0);
  await expect(target()).toBeDisabled();
  await expect(comparison().getByRole("alert").filter({ hasText: "根拠未照合" })).toBeVisible();
  await expect(comparison().getByRole("button", { name: "差分をレポートに挿入", exact: true })).toBeDisabled();
  await passed(prefix + ": diff preview is discarded on storage update and cannot insert until fresh target selection and generation");
  await activate(comparison().getByRole("button", { name: "比較表示を閉じる", exact: true }));
  await expect(tracking().getByRole("button", { name: "引用元の保存記録・ブロックを開く", exact: true })).toBeDisabled();
  await expect(report().getByRole("button", { name: "レポートを保存", exact: true })).toBeDisabled();
  await expect(editor()).toHaveValue(quotedBody);
  await activate(report().getByText("根拠となる保存済み計算記録", { exact: true }));
  await activate(report().getByRole("button", { name: "保存済み根拠を再取得", exact: true }));
  await expect(tracking().getByRole("button", { name: "引用元の保存記録・ブロックを開く", exact: true })).toBeEnabled();
  await expect(tracking().getByRole("status")).toContainText("変更");
  await expect(editor()).toHaveValue(quotedBody);
  assert.deepEqual(await storage(), changed);
  await openComparison();
  await expect(selectedDifference()).not.toContainText("changed saved display");
  await activate(comparison().getByRole("button", { name: "比較用の保存原本を再取得", exact: true }));
  await expect(target()).toHaveValue("");
  await expect(differences()).toHaveCount(0);
  await target().selectOption(targetKey);
  await expect(selectedDifference()).toContainText("-0");
  await activate(comparison().getByRole("button", { name: "比較表示を閉じる", exact: true }));
  assert.deepEqual(await storage(), changed);
  await passed(prefix + ": quote comparison hides stale results and requires explicit fresh selection while retaining the original embedded snapshot after source changes");
  const missing = structuredClone(changed); missing.notes = missing.notes.filter(item => item.id !== memo.id);
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), missing);
  await activate(report().getByRole("button", { name: "保存済み根拠を再取得", exact: true }));
  await expect(tracking().getByRole("button", { name: "引用元の保存記録・ブロックを開く", exact: true })).toBeDisabled();
  await expect(editor()).toHaveValue(quotedBody);
  assert.deepEqual(await storage(), missing);
  await passed(prefix + ": quote storage notification disables stale source and save; explicit refresh detects changed and missing sources without overwriting quoted Markdown or storage");
  await editor().fill(afterSecondInsert);
  await page.evaluate(raw => localStorage.setItem("calculation-memo:data", raw), beforeView);
  await activate(sourceTrigger());
  await activate(sourceAudit().getByRole("button", { name: "差分出典の保存原本を再取得", exact: true }));
  await activate(sourceAudit().getByRole("button", { name: "現在の出典同士を比較", exact: true }));
  const changedForAudit = JSON.parse(beforeView);
  changedForAudit.notes.find(item => item.id === memo.id).calculationEvidence.records[0].blocks[1].resultText = "source audit changed display";
  await page.evaluate(data => { const key = "calculation-memo:data"; const oldValue = localStorage.getItem(key); const newValue = JSON.stringify(data); localStorage.setItem(key, newValue); dispatchEvent(new StorageEvent("storage", { key, oldValue, newValue, storageArea: localStorage })); }, changedForAudit);
  await expect(page.getByRole("dialog", { name: "現在の出典の比較", exact: true })).toHaveCount(0);
  await expect(sourceAudit().getByRole("alert").filter({ hasText: "根拠未照合" })).toBeVisible();
  await expect(sourceAudit().getByRole("button", { name: "現在の出典同士を比較", exact: true })).toBeDisabled();
  await expect(editor()).toHaveValue(afterSecondInsert);
  await activate(sourceAudit().getByRole("button", { name: "差分出典の保存原本を再取得", exact: true }));
  await expect(page.getByRole("dialog", { name: "現在の出典の比較", exact: true })).toHaveCount(0);
  await expect(sourceAudit().getByRole("region", { name: "比較元の出典", exact: true })).toContainText("変更");
  await activate(sourceAudit().getByRole("button", { name: "引用時点の比較を再確認", exact: true }));
  await expect(page.getByRole("region", { name: "引用時点の比較差分", exact: true })).not.toContainText("source audit changed display");
  await page.keyboard.press("Escape");
  await activate(sourceAudit().getByRole("button", { name: "現在の出典同士を比較", exact: true }));
  await expect(page.getByRole("region", { name: "現在の出典の比較差分", exact: true })).toContainText("source audit changed display");
  await page.keyboard.press("Escape");
  assert.deepEqual(await storage(), changedForAudit);
  await expect(editor()).toHaveValue(afterSecondInsert);
  // Restore only the synthetic test source; the application never performs this write.
  await page.evaluate(raw => localStorage.setItem("calculation-memo:data", raw), beforeView);
  await activate(sourceAudit().getByRole("button", { name: "差分出典の保存原本を再取得", exact: true }));
  await page.keyboard.press("Escape");
  await expect(sourceTrigger()).toBeFocused();
  await expect(editor()).toHaveValue(afterSecondInsert);
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeView);
  await passed(prefix + ": source updates discard current comparison, explicit refresh separates changed current evidence from immutable insertion snapshots and leaves draft and raw history untouched");
  // Report-wide inventory uses its own explicit acquisition and the actual draft.
  const auditDialog = () => page.getByRole("dialog", { name: "レポート全体の根拠点検", exact: true });
  const auditList = () => auditDialog().getByRole("list", { name: "本文順の根拠一覧", exact: true });
  const auditEntry = () => report().getByRole("button", { name: "根拠点検", exact: true });
  const auditTitle = "点検 | ` <script>タイトル</script> " + "長い点検タイトル".repeat(9);
  await report().getByLabel("レポートタイトル", { exact: true }).fill(auditTitle);
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async text => { window.__auditMarkdownCopy = text; } } }));
  const copyAudit = async () => {
    await activate(auditDialog().getByRole("button", { name: "点検結果をコピー", exact: true }));
    await expect(auditDialog().getByRole("status").filter({ hasText: "点検結果をコピーしました" })).toBeVisible();
    return page.evaluate(() => window.__auditMarkdownCopy);
  };
  await activate(auditEntry());
  await expect(auditDialog()).toContainText("編集中の本文が対象");
  await expect(auditList()).toContainText("未照合");
  await expect(auditList().locator(":scope > li")).toHaveCount(2);
  const uncheckedAudit = await copyAudit();
  assert.ok(uncheckedAudit.includes("点検状態：未照合。"));
  assert.ok(uncheckedAudit.includes("認識できた出現数：2件。見直し対象：2件。"));
  assert.deepEqual([...uncheckedAudit.matchAll(/^### (\d+)\. (比較差分|固定引用)$/gm)].map(match => [match[1], match[2]]), [["1", "比較差分"], ["2", "固定引用"]], "Independent output preserves draft occurrence order rather than source-ID grouping");
  assert.ok(!uncheckedAudit.includes("保存記録と一致"), "Unchecked export must not promote embedded snapshots to a matched source");
  assert.ok(uncheckedAudit.includes(formula.id) && uncheckedAudit.includes(savedReport.id) && uncheckedAudit.includes(auditTitle), "Export identifies the actual draft including full unsafe-looking title");
  assert.ok(uncheckedAudit.includes(record.id) && uncheckedAudit.includes(comparisonRecord.id), "Both verified source IDs are exported in full");
  assert.ok(!uncheckedAudit.includes('"calculationEvidence"') && !uncheckedAudit.includes('"evaluator":"calculator-memo-v1"'), "Audit output is not a snapshot or full-document dump");
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeView);
  await expect(editor()).toHaveValue(afterSecondInsert);
  await passed(prefix + ": audit Markdown export identifies unsaved mixed evidence without implicit acquisition or storage writes and retains full source IDs and literal title");
  await activate(auditDialog().getByRole("button", { name: "保存記録と照合", exact: true }));
  await expect(auditDialog()).toContainText("出現 2件／見直し対象 0件");
  for (const theme of ["light", "dark"]) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = "200%"; }, theme);
    await assertHorizontalFit();
  }
  await page.evaluate(() => document.documentElement.style.fontSize = "");
  const auditDetailTrigger = () => auditDialog().getByRole("button", { name: "根拠1の詳細", exact: true });
  await auditDetailTrigger().focus(); await activate(auditDetailTrigger());
  await expect(sourceAudit()).toContainText(record.id);
  await page.keyboard.press("Escape"); await expect(auditDetailTrigger()).toBeFocused();
  await auditDialog().getByLabel("表示する状態").selectOption("review");
  await expect(auditList().locator(":scope > li")).toHaveCount(0);
  const checkedAudit = await copyAudit();
  assert.ok(checkedAudit.includes("認識できた出現数：2件。見直し対象：0件。"));
  assert.ok(checkedAudit.includes("点検状態：照合済み"));
  const auditAcquiredAt = checkedAudit.match(/^原本の観測取得日時（UTC、ISO 8601）：([^\n]+)$/m)?.[1];
  assert.ok(auditAcquiredAt && Number.isFinite(Date.parse(auditAcquiredAt)), "Checked output records the existing acquisition time separately from export time");
  assert.equal((checkedAudit.match(/保存記録と一致/g) || []).length, 3, "Export must retain all three source assessments while review filter displays no rows");
  const auditDownloadPromise = page.waitForEvent("download");
  await activate(auditDialog().getByRole("button", { name: "点検結果を.md出力", exact: true }));
  const auditDownload = await auditDownloadPromise;
  const downloadedAudit = await readFile(await auditDownload.path(), "utf8");
  assert.ok(auditDownload.suggestedFilename().endsWith(".md") && !/[<>:"/\\|?*]/.test(auditDownload.suggestedFilename()), "Audit download uses a safe filename");
  // Only the independent output timestamp may differ between two explicit exports.
  const normalizeAuditOutputTime = text => text.replace(/^出力日時（UTC、ISO 8601）：[^\n]+$/m, "出力日時（UTC、ISO 8601）：<export-time>");
  assert.equal(normalizeAuditOutputTime(downloadedAudit), normalizeAuditOutputTime(checkedAudit));
  await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new Error("synthetic audit clipboard refusal"); }; });
  await activate(auditDialog().getByRole("button", { name: "点検結果をコピー", exact: true }));
  await expect(auditDialog().getByRole("alert").filter({ hasText: "点検結果のコピーに失敗しました" })).toBeVisible();
  await expect(auditDialog().getByRole("status").filter({ hasText: "点検結果をコピーしました" })).toHaveCount(0);
  const manualAudit = auditDialog().getByLabel("点検結果Markdown全文（手動コピー用）", { exact: true });
  await expect(manualAudit).toHaveAttribute("readonly", "");
  assert.equal(normalizeAuditOutputTime(await manualAudit.inputValue()), normalizeAuditOutputTime(checkedAudit));
  await manualAudit.focus();
  assert.deepEqual(await manualAudit.evaluate(element => [element.selectionStart, element.selectionEnd]), [0, (await manualAudit.inputValue()).length], "Manual recovery selects the complete output, not a truncated preview");
  for (const theme of ["light", "dark"]) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = "200%"; }, theme);
    await assertHorizontalFit();
    assert.ok(await manualAudit.evaluate(element => element.scrollWidth <= element.clientWidth + 1), "Full Markdown manual-copy field wraps long IDs and titles");
  }
  await page.evaluate(() => { document.documentElement.style.fontSize = ""; navigator.clipboard.writeText = async text => { window.__auditMarkdownCopy = text; }; });
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeView);
  await expect(editor()).toHaveValue(afterSecondInsert);
  await passed(prefix + ": all-item audit copy and downloaded Markdown agree despite empty filter; copy refusal provides complete readonly recovery with both themes 200 percent and no persistence");
  await auditDialog().getByLabel("表示する状態").selectOption("all");
  await activate(auditDialog().getByRole("button", { name: "根拠2の本文へ移動", exact: true }));
  await expect(auditDialog()).toHaveCount(0); await expect(editor()).toBeFocused();
  const selection = await editor().evaluate(element => element.value.slice(element.selectionStart, element.selectionEnd));
  const quoteBegin = quotedBody.indexOf("```text");
  const quoteMetadata = quotedBody.indexOf("```calculator-memo-evidence-v1");
  const quoteEnd = quotedBody.indexOf("\n```", quoteMetadata) + 4;
  assert.equal(selection, quotedBody.slice(quoteBegin, quoteEnd), "Audit selects the exact citation, excluding surrounding prose");
  await expect(editor()).toHaveValue(afterSecondInsert);
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), beforeView);
  await passed(prefix + ": report-wide evidence audit explicitly checks one saved generation, lists mixed draft evidence in body order, filters per occurrence, navigates exact source ranges and preserves raw snapshots with both themes 200 percent and focus return");
  await activate(auditEntry()); await activate(auditDetailTrigger());
  const secondTab = await context.newPage();
  try {
    await secondTab.goto(base);
    await secondTab.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), changedForAudit);
    await expect(sourceAudit()).toHaveCount(0);
    await expect(auditList()).toContainText("未照合");
    await expect(auditList()).not.toContainText("保存記録と一致");
    const staleAudit = await copyAudit();
    assert.ok(staleAudit.includes("失効") && staleAudit.includes("未照合"), "Real other-tab update exports an explicit expired assessment");
    assert.ok(!staleAudit.includes(auditAcquiredAt), "Expired output must not reuse the prior acquisition time as a valid current observation");
    assert.ok(staleAudit.includes("認識できた出現数：2件。見直し対象：2件。"));
    assert.ok(!staleAudit.includes("保存記録と一致"), "No old matched state survives into an expired export");
    assert.ok(staleAudit.includes(record.id) && staleAudit.includes(comparisonRecord.id), "Expired source assessment still identifies the fixed references without substituting current values");
    assert.deepEqual(await storage(), changedForAudit);
    await expect(editor()).toHaveValue(afterSecondInsert);
    await activate(auditDialog().getByRole("button", { name: "保存記録と照合", exact: true }));
    await expect(auditList()).toContainText("保存記録の変更");
    await activate(auditDetailTrigger());
    await activate(sourceAudit().getByRole("button", { name: "引用時点の比較を再確認", exact: true }));
    await expect(page.getByRole("region", { name: "引用時点の比較差分", exact: true })).not.toContainText("source audit changed display");
    await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
    await activate(auditDialog().getByRole("button", { name: "根拠点検を閉じる", exact: true }));
    await expect(auditEntry()).toBeFocused();
    await expect(editor()).toHaveValue(afterSecondInsert); assert.deepEqual(await storage(), changedForAudit);
  } finally { await secondTab.close(); }
  await passed(prefix + ": real second-tab storage update invalidates report-wide audit results and details, explicit reacquisition detects change without replacing fixed snapshots or saving edited report and history");
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), original);
  await page.reload();
}

async function exerciseFormulaStatusFilters(prefix) {
  await stage(prefix + ": formula-evidence-status-filters");
  const original = await storage();
  const now = "2026-10-23T00:00:00.000Z";
  const formulas = ["confirmed", "missing", "changed", "unconfirmed", "unknown"].map(status => ({
    id: "status-" + status, title: status === "confirmed" || status === "missing" ? "Same status title" : "Status " + status,
    expression: status === "changed" ? "x * 3" : "x * 2", createdAt: now, updatedAt: now,
  }));
  const reports = formulas.filter(formula => formula.id !== "status-missing").map(formula => ({
    id: "report-" + formula.id, formulaId: formula.id, title: "Saved " + formula.id, body: "Saved body " + formula.id,
    createdAt: now, updatedAt: now, confirmedExpression: formula.id === "status-unconfirmed" ? null : "x * 2",
    ...(formula.id === "status-unknown" ? {} : { evidence: { version: 1, links: [], confirmations: formula.id === "status-unconfirmed" ? [] : [{
      id: "confirmation-" + formula.id, formulaId: formula.id, confirmedAt: now, definition: { version: 1, expression: "x * 2", variables: ["x"] },
      title: "Saved " + formula.id, body: "Saved body " + formula.id, links: [], evidenceSignature: "[]",
    }] } }),
  }));
  await page.evaluate(value => localStorage.setItem("calculation-memo:data", JSON.stringify(value)), {
    ...original, formulaLibrary: { version: 1, entries: formulas, selectedId: formulas[0].id }, formulaReports: { version: 1, entries: reports },
  });
  await page.reload();
  const raw = await page.evaluate(() => localStorage.getItem("calculation-memo:data"));
  await page.evaluate(() => {
    window.__statusWrites = 0; window.__statusSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (...args) { window.__statusWrites++; return window.__statusSetItem.apply(this, args); };
  });
  await activate(page.getByRole("button", { name: "登録式ライブラリ", exact: true }));
  const library = page.getByRole("dialog", { name: "登録式ライブラリ", exact: true });
  const rows = library.locator(".formula-library-list > li");
  const filter = library.getByRole("combobox", { name: "根拠状態で絞り込み", exact: true });
  const labels = ["確認済み", "根拠なし（レポート未登録）", "要再確認", "未確認", "状態判定不能"];
  await expect(rows).toHaveCount(5);
  for (let i = 0; i < labels.length; i++) await expect(rows.nth(i).getByText(labels[i], { exact: true })).toBeVisible();
  for (const [value, titles] of [
    ["confirmed", ["Same status title"]], ["changed", ["Status changed"]],
    ["unconfirmed", ["Same status title", "Status unconfirmed"]], ["unknown", ["Status unknown"]],
    ["all", formulas.map(formula => formula.title)],
  ]) {
    await activate(filter); await filter.selectOption(value);
    assert.deepEqual(await rows.getByRole("button").evaluateAll(buttons => buttons.map(button => button.getAttribute("aria-label"))), titles);
  }
  await activate(rows.getByRole("button", { name: "Same status title", exact: true }).nth(1));
  const detail = library.getByRole("region", { name: "保存済み登録式の詳細", exact: true });
  await expect(detail).toContainText("関連レポートは未登録");
  await expect(detail.locator(".formula-confirmation-timeline")).toHaveCount(0);
  await activate(rows.getByRole("button", { name: "Status unconfirmed", exact: true }));
  const emptyHistory = detail.locator(".formula-timeline");
  await emptyHistory.locator(":scope > summary").focus(); await page.keyboard.press("Enter");
  await expect(emptyHistory).toContainText("確認履歴はありません");
  await expect(emptyHistory.locator("[data-confirmation-id]")).toHaveCount(0);
  await activate(rows.getByRole("button", { name: "Same status title", exact: true }).first());
  await expect(detail).toContainText("Saved body status-confirmed");
  await expect(detail.getByTestId("formula-detail-assessment")).toHaveText("確認済み・式一致");
  for (const theme of ["light", "dark"]) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = "200%"; }, theme);
    await activate(filter); await filter.selectOption(theme === "light" ? "unknown" : "all");
    await assertHorizontalFit();
  }
  await page.evaluate(() => document.documentElement.style.fontSize = "");
  await activate(library.getByRole("button", { name: "保存済み一覧を再取得", exact: true }));
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), raw);
  assert.equal(await page.evaluate(() => window.__statusWrites), 0);
  await passed(prefix + ": saved evidence labels and every filter preserve entry order and exact storage, separate same-name IDs and fit both themes at 200 percent text");
  const expectedErrorStart = browserErrors.length;
  await page.evaluate(() => {
    window.__statusGetItem = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key) { if (key === "calculation-memo:data") throw new Error("Synthetic status acquisition failure"); return window.__statusGetItem.call(this, key); };
  });
  await activate(library.getByRole("button", { name: "保存済み一覧を再取得", exact: true }));
  await expect(rows.getByText("確認済み", { exact: true })).toHaveCount(0);
  await expect(rows.getByText("状態判定不能", { exact: true })).toHaveCount(5);
  await expect(detail).toContainText("判定不能：保存済み原本を安全に取得できません");
  await expect(detail.locator("[data-confirmation-id]")).toHaveCount(0);
  await expect.poll(() => browserErrors.length).toBe(expectedErrorStart + 1);
  const expectedReadError = browserErrors[expectedErrorStart];
  assert.equal(expectedReadError.type, "console");
  assert.match(expectedReadError.message, /^ローカル保存領域へアクセスできませんでした.*Synthetic status acquisition failure/s);
  metadata.expectedInjectedErrors = [...(metadata.expectedInjectedErrors || []), expectedReadError];
  browserErrors.splice(expectedErrorStart, 1); // Only the asserted injected read failure is expected.
  assert.equal(await page.evaluate(() => window.__statusGetItem.call(localStorage, "calculation-memo:data")), raw);
  assert.equal(await page.evaluate(() => window.__statusWrites), 0);
  await page.evaluate(() => { Storage.prototype.getItem = window.__statusGetItem; });
  await activate(library.getByRole("button", { name: "保存済み一覧を再取得", exact: true }));
  await expect(rows.first().getByText("確認済み", { exact: true })).toBeVisible();
  assert.equal(await page.evaluate(() => window.__statusWrites), 0);
  await passed(prefix + ": failed saved-source acquisition never certifies list entries or writes storage and explicit retry restores the saved assessment");
  await activate(library.getByRole("button", { name: "閉じる", exact: true }));
  await page.evaluate(value => { Storage.prototype.setItem = window.__statusSetItem; localStorage.setItem("calculation-memo:data", JSON.stringify(value)); }, original);
  await page.reload();
}

async function exerciseFormulaDetailRefresh(prefix) {
  await stage(prefix + ": formula-detail-refresh-and-cancel");
  const original = await storage();
  const now = "2026-10-23T00:00:00.000Z";
  const formula = { id: "refresh-formula", title: "Refresh fixture", expression: "x * 2", createdAt: now, updatedAt: now };
  const reportValue = { id: "refresh-report", formulaId: formula.id, title: "Refresh report", body: "保存済み本文", createdAt: now, updatedAt: now, confirmedExpression: formula.expression,
    evidence: { version: 1, links: [], confirmations: [{ id: "refresh-confirmation", formulaId: formula.id, confirmedAt: now, definition: { version: 1, expression: formula.expression, variables: ["x"] }, title: "Refresh report", body: "保存済み本文", links: [], evidenceSignature: "[]" }] } };
  await page.evaluate(value => localStorage.setItem("calculation-memo:data", JSON.stringify(value)), { ...original, formulaLibrary: { version: 1, entries: [formula], selectedId: formula.id }, formulaReports: { version: 1, entries: [reportValue] } });
  await page.reload();
  const library = () => page.getByRole("dialog", { name: "登録式ライブラリ", exact: true });
  const report = () => page.getByRole("dialog", { name: "登録式の関連レポート", exact: true });
  await activate(page.getByRole("button", { name: "登録式ライブラリ", exact: true }));
  await expect(library().getByTestId("formula-detail-assessment")).toHaveText("確認済み・式一致");
  const raw = await page.evaluate(() => localStorage.getItem("calculation-memo:data"));
  await activate(library().getByRole("button", { name: "登録式を編集", exact: true }));
  await library().getByLabel("登録する計算式", { exact: true }).fill("x * 999");
  await activate(library().getByRole("button", { name: "編集をキャンセル", exact: true }));
  await activate(library().getByRole("button", { name: "関連レポートを閲覧・編集", exact: true }));
  await activate(report().getByRole("button", { name: "Markdownを編集", exact: true }));
  await report().getByLabel("レポート本文（Markdown）", { exact: true }).fill("破棄する未保存本文");
  await activate(report().getByRole("button", { name: "レポートを閉じる", exact: true }));
  await activate(page.getByRole("dialog", { name: "未保存のレポート編集を破棄しますか？", exact: true }).getByRole("button", { name: "未保存の編集を破棄して閉じる", exact: true }));
  await expect(library().getByTestId("formula-detail-assessment")).toHaveText("確認済み・式一致");
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), raw);
  await expect(library().locator(".formula-library-list > li").first().getByText("確認済み", { exact: true })).toBeVisible();
  await passed(prefix + ": canceled formula and report edits preserve exact raw original confirmation and history on return to detail");
  const history = library().locator(".formula-timeline");
  await history.locator(":scope > summary").focus(); await page.keyboard.press("Enter");
  await history.locator("[data-confirmation-id] > details > summary").focus(); await page.keyboard.press("Enter");
  await expect(history).toContainText("式定義：一致");
  await expect(history).toContainText("レポート本文・タイトル：一致");
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), raw);
  const firstPage = page;
  const secondPage = await context.newPage(); secondPage.setDefaultTimeout(10000);
  secondPage.on("pageerror", error => browserErrors.push({ type: "second-tab-pageerror", message: error.message }));
  secondPage.on("console", message => { if (message.type() === "error") browserErrors.push({ type: "second-tab-console", message: message.text() }); });
  secondPage.on("response", response => { if (response.status() >= 400) browserErrors.push({ type: "second-tab-http", status: response.status(), url: response.url() }); });
  try {
    page = secondPage;
    await page.goto(base);
    await activate(page.getByRole("button", { name: "登録式ライブラリ", exact: true }));
    await activate(library().getByRole("button", { name: "登録式を編集", exact: true }));
    await library().getByLabel("登録する計算式", { exact: true }).fill("x * 3");
    await activate(library().getByRole("button", { name: "登録する", exact: true }));
    await expect(library().getByTestId("library-unsaved-changes")).toHaveCount(0);
    await activate(library().getByRole("button", { name: "関連レポートを閲覧・編集", exact: true }));
    await activate(report().getByRole("button", { name: "Markdownを編集", exact: true }));
    await report().getByLabel("レポート本文（Markdown）", { exact: true }).fill("別タブで保存した本文");
    await activate(report().getByRole("button", { name: "レポートを保存", exact: true }));
    await expect.poll(async () => (await storage()).formulaReports.entries[0].body).toBe("別タブで保存した本文");
    await activate(report().getByRole("button", { name: "レポートを閉じる", exact: true }));
    await expect(library().getByTestId("formula-detail-assessment")).toHaveText("未確認");
    page = firstPage;
    const detail = library().getByRole("region", { name: "保存済み登録式の詳細", exact: true });
    await expect(detail.getByTestId("formula-detail-assessment")).toHaveText("根拠未照合（原本更新後）");
    await expect(detail).toContainText("取得時点"); await expect(detail).toContainText("x * 2");
    await expect(detail).not.toContainText("別タブで保存した本文");
    await expect(history).toContainText("現在の内容との対応：根拠未照合");
    await expect(history).not.toContainText("式定義：一致");
    await expect(history).not.toContainText("レポート本文・タイトル：一致");
    const changed = await page.evaluate(() => localStorage.getItem("calculation-memo:data"));
    const row = library().locator(".formula-library-list > li").first();
    await expect(row.getByText("根拠未照合", { exact: true })).toBeVisible();
    await expect(row.getByText("確認済み", { exact: true })).toHaveCount(0);
    await activate(library().getByRole("button", { name: "保存済み一覧を再取得", exact: true }));
    await expect(row.getByText("未確認", { exact: true })).toBeVisible();
    await expect(detail).toContainText("別タブで保存した本文");
    await activate(detail.getByRole("button", { name: "保存済み詳細を再取得", exact: true }));
    await expect(detail.getByTestId("formula-detail-assessment")).toHaveText("未確認");
    await expect(detail).toContainText("x * 3"); await expect(detail).toContainText("別タブで保存した本文");
    await expect(history).toContainText("式定義：相違あり");
    await expect(history).toContainText("レポート本文・タイトル：相違あり");
    await expect(history.locator("[data-confirmation-id]")).toHaveCount(1);
    await expect(library().getByRole("button", { name: "登録式を編集", exact: true })).toBeDisabled();
    assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), changed);
    await assertHorizontalFit();
    await passed(prefix + ": real second-tab formula and report saves invalidate first-tab snapshot and explicit refresh preserves original without lifting app conflict protection");
    await activate(library().getByRole("button", { name: "閉じる", exact: true }));
  } finally { page = firstPage; await secondPage.close(); }
  await page.evaluate(value => localStorage.setItem("calculation-memo:data", JSON.stringify(value)), original);
  await page.reload();
}

async function exerciseFormulaTimeline(prefix) {
  await stage(prefix + ": formula-confirmation-timeline");
  const original = await storage();
  const now = "2026-10-23T00:00:00.000Z";
  const formula = { id: "timeline-formula", title: "Timeline fixture", expression: "x * 2", createdAt: now, updatedAt: now };
  const confirmation = (id, confirmedAt, expression, body) => ({
    id, formulaId: formula.id, confirmedAt, definition: { version: 1, expression, variables: ["x"] },
    title: "Timeline report", body, links: [], evidenceSignature: "[]",
  });
  const timelineRemarks = '確認した条件 😀\n**Markdownではない** <script>window.timelineRemarksExecuted=true</script>\n' + "長い識別子".repeat(70);
  // Saved order intentionally differs from clock order. Equal clocks must retain saved order.
  const confirmations = [
    confirmation("timeline-both", "2026-10-23T02:00:00.000Z", "x * 3", "過去の本文"),
    confirmation("timeline-expression", now, "x * 3", "保存済み本文"),
    { ...confirmation("timeline-report", now, "x * 2", "過去の本文"), remarks: "" },
    { ...confirmation("timeline-current", "2026-10-23T01:00:00.000Z", "x * 2", "保存済み本文"), remarks: timelineRemarks },
  ];
  const reportValue = { id: "timeline-report-id", formulaId: formula.id, title: "Timeline report", body: "保存済み本文", createdAt: now, updatedAt: now,
    confirmedExpression: formula.expression, evidence: { version: 1, links: [], confirmations } };
  await page.evaluate(value => localStorage.setItem("calculation-memo:data", JSON.stringify(value)), {
    ...original, formulaLibrary: { version: 1, entries: [formula], selectedId: formula.id }, formulaReports: { version: 1, entries: [reportValue] },
  });
  await page.reload();
  const raw = await page.evaluate(() => localStorage.getItem("calculation-memo:data"));
  await activate(page.getByRole("button", { name: "登録式ライブラリ", exact: true }));
  const library = page.getByRole("dialog", { name: "登録式ライブラリ", exact: true });
  const timeline = library.locator(".formula-timeline");
  await expect(timeline).toHaveAttribute("aria-label", "根拠・確認履歴タイムライン");
  const heading = timeline.locator(":scope > summary");
  await heading.focus(); await page.keyboard.press("Enter");
  await expect(timeline).toHaveAttribute("open", "");
  const entries = timeline.locator(".formula-confirmation-timeline > li");
  assert.deepEqual(await entries.evaluateAll(elements => elements.map(element => element.dataset.confirmationId)),
    ["timeline-expression", "timeline-report", "timeline-current", "timeline-both"]);
  await expect(timeline).toContainText("同一日時は保存配列順");
  await expect(timeline).toContainText("確認日時は変更日時ではありません");
  await expect(timeline).toContainText("変更日時・変更理由・確認間の変更経過は記録なし");
  await expect(timeline).toContainText("比較対象の原本取得日時");
  for (let index = 0; index < 4; index++) {
    const summary = entries.nth(index).locator(":scope > details > summary");
    await summary.focus(); await page.keyboard.press("Enter");
    await expect(summary).toBeFocused();
  }
  await expect(entries.nth(0).getByRole("region", { name: "確認時の備考", exact: true })).toContainText("備考の記録なし");
  await expect(entries.nth(1).getByRole("region", { name: "確認時の備考", exact: true })).toContainText("備考は入力されていません");
  const timelineRemarkText = entries.nth(2).getByRole("region", { name: "確認時の備考", exact: true }).locator("p").nth(1);
  assert.equal(await timelineRemarkText.textContent(), timelineRemarks);
  await expect(timelineRemarkText).toHaveCSS("white-space", "pre-wrap");
  assert.equal(await timelineRemarkText.locator("script,strong").count(), 0);
  assert.equal(await page.evaluate(() => window.timelineRemarksExecuted), undefined);
  await expect(entries.nth(2)).toContainText("最後の確認記録");
  await expect(entries.nth(2)).toContainText("保存配列位置：4");
  await expect(entries.nth(3)).toContainText("過去の確認記録");
  await expect(entries.nth(3)).toContainText("保存配列位置：1");
  await passed(prefix + ": timeline preserves stable tied-clock order and saved identity without inventing change dates or treating maximum clock as latest confirmation");
  for (const [index, expression, report] of [[0, "相違あり", "一致"], [1, "一致", "相違あり"], [2, "一致", "一致"], [3, "相違あり", "相違あり"]]) {
    await expect(entries.nth(index)).toContainText("式定義：" + expression);
    await expect(entries.nth(index)).toContainText("レポート本文・タイトル：" + report);
    await expect(entries.nth(index)).toContainText("根拠参照：一致");
    await expect(entries.nth(index)).toContainText("当時の判定結果そのものは記録なし");
  }
  await expect(library.getByTestId("formula-detail-assessment")).toHaveText("確認済み・式一致");
  await expect(entries.nth(2)).toContainText("この履歴を現在の確認へ昇格しません");
  await passed(prefix + ": historical expression-only report-only and combined differences remain separate from the latest saved confirmation and mathematical correctness");
  for (const theme of ["light", "dark"]) {
    await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = "200%"; }, theme);
    await assertHorizontalFit();
  }
  await page.evaluate(() => document.documentElement.style.fontSize = "");
  assert.equal(await page.evaluate(() => localStorage.getItem("calculation-memo:data")), raw);
  await passed(prefix + ": expanded read-only timeline fits both themes at 200 percent text and keyboard expansion preserves exact saved JSON");
  await activate(library.getByRole("button", { name: "閉じる", exact: true }));
  await page.evaluate(value => localStorage.setItem("calculation-memo:data", JSON.stringify(value)), original);
  await page.reload();
}

async function exerciseIdentification(prefix) {
  await stage(prefix + ": identification-modes-and-native-input");
  const shell = page.locator("main.app-shell");
  const settings = page.getByRole("combobox", { name: "識別表示", exact: true });
  const open = () => activate(page.getByRole("button", { name: "登録式ライブラリ", exact: true }));
  const dialog = () => page.getByRole("dialog", { name: "登録式ライブラリ", exact: true });
  await expect(shell).toHaveAttribute("data-identification", "auto");
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem("calculation-memo:data")));
  assert.equal(before.settings.identificationMode, undefined);
  await open();
  const labelPosition = () => dialog().locator(".identity-label").first().evaluate((el) => getComputedStyle(el).position);
  assert.equal(await labelPosition(), currentScenario.width <= 720 ? "absolute" : "static");
  await page.setViewportSize({width: currentScenario.width <= 720 ? 1000 : 375, height: currentScenario.height});
  assert.equal(await labelPosition(), currentScenario.width <= 720 ? "static" : "absolute");
  await page.setViewportSize({width: currentScenario.width, height: currentScenario.height});
  await activate(dialog().getByRole("button", { name: "登録式を編集", exact: true }));
  const input = dialog().getByLabel("登録する計算式", {exact:true});
  await input.fill("price * quantity + 12 + pi");
  await expect(dialog().locator(".variable-identification")).toContainText("price、quantity");
  await input.press("Home"); await input.press("ArrowRight");
  assert.equal(await input.evaluate((el) => el.selectionStart), 1);
  await input.fill("price +");
  await expect(dialog().locator(".variable-identification")).toContainText("識別保留");
  await expect(dialog().locator(".variable-identification .identity-variable")).toHaveCount(0);
  await input.fill("unregistered + 2");
  await expect(dialog().locator(".variable-identification")).toContainText("unregistered");
  // It is a syntactic variable, never a registered-formula call.
  await expect(dialog().locator(".variable-identification .identity-registered")).toHaveCount(0);
  await activate(dialog().getByRole("button", { name: "編集をキャンセル", exact: true }));
  await activate(dialog().getByRole("button", { name: "閉じる", exact: true }));
  for (const mode of ["labels", "color", "none"]) {
    await activate(settings); await settings.selectOption(mode);
    await expect.poll(async () => (await storage()).settings.identificationMode).toBe(mode);
    await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
    await expect(shell).toHaveAttribute("data-identification", mode);
    await page.setViewportSize({width: currentScenario.width <= 720 ? 1000 : 375, height: currentScenario.height});
    await expect(shell).toHaveAttribute("data-identification", mode);
    await page.setViewportSize({width: currentScenario.width, height: currentScenario.height});
    await page.reload(); await expect(shell).toHaveAttribute("data-identification", mode);
    const variableColor = await page.locator(".calculation-variable").first().evaluate((el) => getComputedStyle(el).backgroundColor);
    assert.equal(variableColor === "rgba(0, 0, 0, 0)", mode === "none");
    for (const theme of ["light", "dark"]) {
      await page.getByRole("combobox", {name:"テーマ",exact:true}).selectOption(theme);
      await expect.poll(async () => (await storage()).settings.theme).toBe(theme);
      await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
      await open();
      assert.equal(await labelPosition(), mode === "labels" ? "static" : "absolute");
      const color = await dialog().locator(".identity-registered").first().evaluate((el) => getComputedStyle(el).backgroundColor);
      assert.equal(color === "rgba(0, 0, 0, 0)", mode === "none");
      await assertHorizontalFit();
      await screenshot(prefix + "-identification-" + mode + "-" + theme);
      await activate(dialog().getByRole("button", {name:"閉じる",exact:true}));
    }
  }
  const expressionBefore = await page.locator(".lcd-expression").textContent();
  const resultBefore = await page.locator(".lcd-result").textContent();
  const info = page.getByRole("button", {name:"識別表示の説明",exact:true});
  await activate(info);
  const help = page.getByRole("dialog", {name:"変数・登録式の識別表示",exact:true});
  await expect(help).toContainText("登録名を式に書いても呼び出せません");
  await page.keyboard.type("123"); await page.keyboard.press("Backspace");
  assert.equal(await page.locator(".lcd-expression").textContent(), expressionBefore);
  assert.equal(await page.locator(".lcd-result").textContent(), resultBefore);
  await page.keyboard.press("Escape"); await expect(help).toHaveCount(0); await expect(info).toBeFocused();
  await activate(info); await page.keyboard.press("Enter"); await expect(help).toHaveCount(0);
  assert.equal(await page.locator(".lcd-result").textContent(), resultBefore);
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem("calculation-memo:data")));
  assert.deepEqual(after.formulaLibrary,before.formulaLibrary); assert.deepEqual(after.notes,before.notes); assert.deepEqual(after.history,before.history);
  await passed(prefix + ": three display modes, responsive default/manual persistence, light/dark, safe input, syntax identification and help keyboard isolation");
}

async function assertHeaderFit(label) {
  const geometry = await page.evaluate(() => {
    const rect = (element) => {
      const { x, y, width, height, top, right, bottom, left } = element.getBoundingClientRect();
      return { x, y, width, height, top, right, bottom, left };
    };
    const header = document.querySelector(".topbar");
    const guide = document.querySelector(".header-actions > button");
    const range = document.createRange(); range.selectNodeContents(guide);
    return {
      viewport: innerWidth, header: rect(header), documentWidth: document.documentElement.scrollWidth,
      guideLines: [...range.getClientRects()].map((item) => ({ top: item.top, bottom: item.bottom, left: item.left, right: item.right })),
      controls: [".wordmark", ".header-actions > button", ".theme-select"].map((selector) => {
        const element = document.querySelector(selector), bounds = rect(element);
        const target = document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
        return { selector, ...bounds, hit: element === target || element.contains(target) };
      }),
      select: rect(document.querySelector(".theme-select select")),
    };
  });
  assert.ok(Math.abs(geometry.header.top) <= 1, label + ": sticky header stays at viewport top");
  assert.ok(geometry.documentWidth <= geometry.viewport + 1, label + ": no document overflow");
  for (const control of geometry.controls) {
    assert.ok(control.left >= 0 && control.right <= geometry.viewport + 1 && control.top >= geometry.header.top && control.bottom <= geometry.header.bottom + 1,
      label + ": header contains " + JSON.stringify(control));
    assert.ok(control.hit, label + ": control center is not covered: " + control.selector);
    if (control.selector !== ".wordmark") assert.ok(control.height >= 44, label + ": header actions have 44px touch height");
  }
  assert.ok(geometry.select.height >= 44, label + ": native theme select has 44px touch height");
  for (let i = 0; i < geometry.controls.length; i += 1) {
    for (const other of geometry.controls.slice(i + 1)) {
      const control = geometry.controls[i];
      assert.ok(control.right <= other.left || other.right <= control.left || control.bottom <= other.top || other.bottom <= control.top,
        label + ": header controls must not overlap");
    }
  }
  assert.equal(geometry.guideLines.length, 1, label + ": 数式ガイド remains a single line");
  const line = geometry.guideLines[0], guide = geometry.controls[1];
  assert.ok(line.top >= guide.top && line.bottom <= guide.bottom && line.left >= guide.left && line.right <= guide.right,
    label + ": guide text is fully contained");
  activeScenarioRecord.headerGeometry ||= [];
  activeScenarioRecord.headerGeometry.push({ label, ...geometry });
}
async function exerciseHeader(prefix) {
  await stage(prefix + ": responsive-header-guide-theme-scroll");
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await assertHeaderFit("initial");
  await screenshot(prefix + "-header");
  const guideButton = page.locator(".header-actions > button");
  await activate(guideButton);
  const guide = page.getByRole("dialog", { name: "KaTeX 数式ガイド", exact: true });
  await expect(guide).toBeVisible();
  await expect(guide.getByRole("heading", { name: "数式ブロック", exact: true })).toBeVisible();
  await screenshot(prefix + "-guide");
  await guide.getByRole("textbox").fill("分数");
  await expect(guide.getByRole("heading", { name: "分数", exact: true })).toBeVisible();
  await activate(guide.getByRole("button", { name: "よく使う公式", exact: true }));
  await expect(guide.locator(".guide-card")).not.toHaveCount(0);
  const content = guide.locator(".modal-content");
  await content.evaluate((element) => { element.scrollTop = element.scrollHeight; });
  await expect(guide.getByRole("button", { name: "閉じる", exact: true })).toBeInViewport();
  await activate(guide.getByRole("button", { name: "閉じる", exact: true }));
  await expect(guide).toHaveCount(0);
  const theme = page.getByRole("combobox", { name: "テーマ", exact: true });
  await activate(theme);
  await theme.selectOption("dark");
  await expect.poll(async () => (await storage()).settings.theme).toBe("dark");
  await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
  await page.keyboard.press("Escape"); // dismiss a native select popup where present
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect.poll(storage).toMatchObject({ settings: { theme: "dark" } });
  await page.reload();
  await expect(theme).toHaveValue("dark");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await assertHeaderFit("dark-theme");
  await theme.selectOption("system");
  await expect.poll(async () => (await storage()).settings.theme).toBe("system");
  await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
  await expect.poll(storage).toMatchObject({ settings: { theme: "system" } });
  await theme.selectOption("light");
  await expect.poll(async () => (await storage()).settings.theme).toBe("light");
  await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await assertHeaderFit("page-scrolled");
  await activate(guideButton);
  await expect(guide).toBeVisible();
  await activate(guide.getByRole("button", { name: "閉じる", exact: true }));
  await assertHeaderFit("closed-after-scroll");
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  if (currentScenario.id === "chromium-desktop-1365px" || currentScenario.id === "webkit-mobile-375px") {
    for (const width of [320, 360, 414, 540, 720, 721]) {
      await page.setViewportSize({ width, height: currentScenario.height });
      await assertHeaderFit("width-" + width);
    }
    await page.setViewportSize({ width: currentScenario.width, height: currentScenario.height });
    await exerciseStickyOffset(prefix);
  }
  await passed(prefix + ": header text/targets contained, guide open/category/scroll/close, theme change, sticky reopen");
}
function assertCalculatorScrollLayout(before, scrolled, notesProbe) {
  assert.equal(scrolled.scrollY, 250, "Stress fixture must actually scroll");
  if (scrolled.width <= 1080) {
    assert.equal(scrolled.position, "static", "Two-column layout must not stick the calculator over the next notes row");
    assert.ok(Math.abs(scrolled.calculatorTop + scrolled.scrollY - before.calculatorTop) <= 1, "Natural-flow calculator must keep its document position while scrolling");
    assert.ok(scrolled.notesTop >= scrolled.calculatorBottom - 1, "Notes row must remain below the calculator without overlap");
    assert.equal(notesProbe.hit, true, "Notes create button center must not be covered by the calculator or header");
    assert.equal(notesProbe.enabled, true, "Notes create button must remain enabled");
    assert.equal(notesProbe.inViewport, true, "Notes create button must be reachable after scrolling");
  } else {
    assert.equal(scrolled.position, "sticky", "Three-column desktop retains sticky calculator positioning");
    assert.ok(Math.abs(scrolled.gap - 28) <= 1, "Desktop sticky gap must track both header growth and shrink");
  }
}
async function exerciseStickyOffset(prefix) {
  // Text-size stress on the real app, not a claim about native browser text zoom.
  // Give the sticky element enough parent scroll range without changing app data.
  const fixture = await page.addStyleTag({ content: ".workspace { min-height: 2000px; }" });
  activeScenarioRecord.stickyGeometry = [];
  try {
    for (const width of [721, 800, 1365]) {
      await page.setViewportSize({ width, height: 667 });
      for (const scale of [2, 1]) {
        await page.locator(".topbar").evaluate((header, factor) => {
          const elements = [...header.querySelectorAll("*")];
          // Capture all original sizes before setting any parent styles.
          const sizes = elements.map((element) => {
            element.style.removeProperty("font-size");
            return element;
          }).map((element) => parseFloat(getComputedStyle(element).fontSize) * factor);
          elements.forEach((element, index) => { element.style.fontSize = sizes[index] + "px"; });
        }, scale);
        const measure = () => page.evaluate(() => {
          const header = document.querySelector(".topbar").getBoundingClientRect();
          const element = document.querySelector(".calculator-column");
          const calculator = element.getBoundingClientRect();
          const notes = document.querySelector("#notes-panel").getBoundingClientRect();
          return { width: innerWidth, scrollY, position: getComputedStyle(element).position,
            headerBottom: header.bottom, calculatorTop: calculator.top, calculatorBottom: calculator.bottom,
            notesTop: notes.top, gap: calculator.top - header.bottom };
        });
        await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
        const beforeScroll = await measure();
        await page.evaluate(() => scrollTo({ top: 250, behavior: "instant" }));
        if (width > 1080) await expect.poll(async () => Math.abs((await measure()).gap - 28), { message: "Desktop sticky gap must track both header growth and shrink" }).toBeLessThanOrEqual(1);
        const geometry = await measure();
        // Keep the original screenshot/geometry checkpoint and scrolled view.
        if (width === 721) await screenshot(prefix + "-sticky-721px-text-" + scale * 100 + "pct", width, false);
        let notesProbe = null;
        if (width <= 1080) {
          const create = page.locator("#notes-panel").getByRole("button", { name: "＋ 新規作成", exact: true });
          await create.scrollIntoViewIfNeeded();
          await expect(create).toBeEnabled(); await expect(create).toBeInViewport();
          notesProbe = await create.evaluate(element => {
            const r = element.getBoundingClientRect(), target = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
            return { hit: element === target || element.contains(target), enabled: !element.disabled,
              inViewport: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth, scrollY };
          });
        }
        assertCalculatorScrollLayout(beforeScroll, geometry, notesProbe);
        activeScenarioRecord.stickyGeometry.push({ scale, ...geometry, notesProbe });
        await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
        assert.ok((await measure()).gap >= 27, "Calculator must also clear header before scrolling");
      }
    }
  } finally {
    await page.locator(".topbar *").evaluateAll((elements) => elements.forEach((element) => element.style.removeProperty("font-size")));
    await fixture.evaluate((element) => element.remove());
    await page.setViewportSize({ width: currentScenario.width, height: currentScenario.height });
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  }
  await passed(prefix + ": real-app 721/800px natural flow keeps notes reachable while 1365px sticky offset tracks header growth/shrink at 200/100% text sizes");
}
let stageStarted = performance.now();
async function stage(name) {
  const endMs = performance.now();
  metadata.timings.stages.push({ name: metadata.stage, scenario: selected.id, startMs: stageStarted, endMs, durationMs: endMs - stageStarted });
  stageStarted = endMs; metadata.stage = name;
  const observation = { stage: name, monotonicMs: endMs, ...runtimeResources() };
  (metadata.resourcesByStage ||= []).push(observation);
  const persistStarted = performance.now();
  await persist();
  observation.persistDurationMs = performance.now() - persistStarted;
}
async function passed(name) { metadata.checks.push(name); console.log("PASS:", name); await persist(); }
async function screenshot(name, expectedWidth = currentScenario.width, fullPage = true, overlayTop = false) {
  const checkpointStarted = performance.now();
  await assertHorizontalFit(expectedWidth);
  const geometryMs = performance.now() - checkpointStarted;
  const suffix = name.slice(currentScenario.id.length);
  const retained = /^(?:-header|-guide|-formula-library-controls|-basic-math-domain-error|-variables-dark-result-stress|-reference-dark-enlarged-picker|-default-id-unrelated-rollback|-diagnostics-independent-causes|-diagnostics-dark-enlarged|-graph-selected-card|-graph-error-detail|-graph-dark-enlarged-selection|-graph-limit-fallback|-graph-trial-comparison|-trial-success|-trial-failure|-trial-dark-enlarged-delta|-protected-dark-large-text|-normal-memos-after-repair|-comparison-material-preview|-comparison-source-detail|-audit-roundtrip-target)$/.test(suffix);
  metadata.screenshotCheckpoints.push({ name, horizontalFit: "passed", retained });
  if (!retained) { metadata.timings.screenshots.push({ name, captured: false, geometryMs, captureMs: 0, durationMs: performance.now() - checkpointStarted }); return; }
  // Test-only visual label, removed immediately after capture; not an app feature.
  await page.evaluate(({ identity, overlayTop }) => {
    const banner = document.createElement("div");
    banner.id = "gui-test-overlay";
    banner.textContent = "TEST OVERLAY | " + identity;
    banner.style.cssText = "position:fixed;bottom:0;left:0;right:0;z-index:99999;background:#101820;color:#fff;font:11px monospace;padding:8px;overflow-wrap:anywhere;pointer-events:none";
    if (overlayTop) { banner.style.bottom = "auto"; banner.style.top = "0"; }
    document.body.append(banner);
  }, { overlayTop, identity: currentScenario.id + " | capture " + expectedWidth + "px | " + metadata.branch + " | SHA " + metadata.sha + " | run " + metadata.run + "/" + metadata.attempt });
  let captureMs;
  const captureStarted = performance.now();
  try { await page.screenshot({ path: output + "/" + name + ".png", fullPage }); }
  finally { captureMs = performance.now() - captureStarted; await page.locator("#gui-test-overlay").evaluate((element) => element.remove()); const durationMs = performance.now() - checkpointStarted; metadata.timings.screenshots.push({ name, captured: true, geometryMs, captureMs, overlayAndRecordMs: durationMs - geometryMs - captureMs, durationMs }); }
}
const button = (name) => page.getByRole("button", { name, exact: true });
async function selectPanel(panel) {
  const tab = page.getByRole("tab", { name: panel === "notes" ? /^メモ/ : /^履歴/ });
  if (await tab.isVisible()) {
    await activate(tab);
    await expect(tab).toHaveAttribute("aria-selected", "true");
    // This helper performs an intentional persisted setting change. Complete it
    // before callers begin a no-write measurement; storage() itself stays immediate.
    await expect.poll(async () => (await storage()).settings.activePanel).toBe(panel);
    await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
  }
  await expect(page.locator("#" + panel + "-panel")).toBeVisible();
}
async function storage() { return page.evaluate(() => JSON.parse(localStorage.getItem("calculation-memo:data"))); }
// Used only after an intentional successful calculation, never by no-write assertions.
async function waitForStoredCalculation(previousId, expression, result) {
  await expect.poll(async () => {
    const latest = (await storage()).history[0];
    return { isNew: Boolean(latest?.id && latest.id !== previousId), expression: latest?.expression, result: latest?.result };
  }).toEqual({ isNew: true, expression, result });
}
// Run after the existing regressions so their fixed history/memo counts remain unchanged.
async function exerciseBasicMath(prefix) {
  const input = page.getByRole("textbox", { name: "計算式を入力", exact: true });
  const result = page.locator(".lcd-result");
  const dialog = page.getByRole("dialog");
  const near = (actual, expected, label) => assert.ok(
    typeof actual === "number" && Number.isFinite(actual) && Math.abs(actual - expected) <= 4 * Number.EPSILON * Math.max(1, Math.abs(expected)),
    `${label}: expected internal numeric value ${expected}, received ${actual}`,
  );
  async function calculate(expression, text, value) {
    const before = (await storage()).history;
    await input.fill(expression);
    await expect(button("単独計算メモを作成")).toBeDisabled();
    assert.deepEqual((await storage()).history, before, "Typing does not create history");
    await activate(button("計算する"));
    await expect(result).toHaveText(text);
    // Identical calculations within two seconds legitimately reuse the history
    // entry. Await any pending save without requiring a new record for that case.
    await expect.poll(async () => (await storage()).history[0]).toMatchObject({ expression, resultText: text });
    await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
    near((await storage()).history[0].result, value, expression);
    await expect(button("単独計算メモを作成")).toBeEnabled();
  }
  await stage(prefix + ": basic-math-expression-input-and-history");
  await activate(page.locator("details.expression-entry > summary"));
  await expect(input).toBeVisible();
  for (const [expression, text, value] of [
    ["2^3^2", "512", 512], ["-2^2", "-4", -4], ["(-2)^2", "4", 4],
    ["sqrt(2)", "1.414213562373", Math.sqrt(2)],
    ["2*pi", "6.28318530718", 2 * Math.PI],
    ["e", "2.718281828459", Math.E],
    ["sqrt(81)+abs(-7)+2^3+pi-pi+e-e", "24", 24],
  ]) await calculate(expression, text, value);
  await selectPanel("history");
  await expect(page.locator(".history-item").first()).toContainText("= 24");
  const historyBeforeRestore = (await storage()).history;
  await activate(page.locator(".history-item").first().getByRole("button", { name: "戻す", exact: true }));
  await expect(input).toHaveValue("sqrt(81)+abs(-7)+2^3+pi-pi+e-e");
  await expect(button("単独計算メモを作成")).toBeDisabled();
  assert.deepEqual((await storage()).history, historyBeforeRestore);
  await activate(button("計算する"));
  await expect(result).toHaveText("24");
  await screenshot(prefix + "-basic-math-history");
  // '^' outside the expression textbox must chain from the confirmed result.
  await activate(button("すべて消去"));
  await page.keyboard.type("2+1=");
  await expect(result).toHaveText("3");
  await page.keyboard.type("^");
  await expect(input).toHaveValue("3^");
  await expect(button("単独計算メモを作成")).toBeDisabled();
  await page.keyboard.type("2=");
  await expect(result).toHaveText("9");
  await expect.poll(async () => (await storage()).history[0]).toMatchObject({ expression: "3^2", result: 9 });
  await passed(prefix + ": power precedence, sqrt/abs/pi/e, full-precision history, editable restore and power continuation");

  await stage(prefix + ": basic-math-errors-and-recovery");
  for (const invalid of ["sin(0)", "sqrt(-1)", "sqrt(1,2)", "pi(2)", "2^53", "sqrt(100)%"]) {
    const before = await storage();
    await input.fill(invalid);
    await activate(button("計算する"));
    await expect(result).toHaveText("Error");
    await expect(button("単独計算メモを作成")).toBeDisabled();
    assert.deepEqual((await storage()).history, before.history);
    assert.deepEqual((await storage()).notes, before.notes);
    if (invalid === "sqrt(-1)") await screenshot(prefix + "-basic-math-domain-error");
    await calculate("sqrt(16)+abs(-2)", "6", 6);
  }
  await passed(prefix + ": disallowed function/arity/constant-call, negative sqrt, unsafe magnitude and unsupported math-percent mixing reject without stored side effects; corrected input recovers");

  await stage(prefix + ": basic-math-single-memo-edit");
  await calculate("sqrt(2)", "1.414213562373", Math.sqrt(2));
  await activate(button("単独計算メモを作成"));
  await dialog.getByLabel("タイトル", { exact: false }).fill("Synthetic math single");
  await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
  await selectPanel("notes");
  const single = page.locator(".note-card").filter({ hasText: "Synthetic math single" });
  await expect(single.locator(".note-formula strong")).toHaveText("= 1.414213562373");
  // Card rendering precedes the asynchronous Web Locks persistence boundary.
  // Await this explicit successful save, not every storage read: read-only tests
  // must still observe writes immediately rather than conceal them with polling.
  await expect.poll(async () => (await storage()).notes.find((note) => note.title === "Synthetic math single"))
    .toMatchObject({ expression: "sqrt(2)", resultText: "1.414213562373" });
  near((await storage()).notes.find((note) => note.title === "Synthetic math single").result, Math.sqrt(2), "saved sqrt memo");
  await activate(single.getByRole("button", { name: "編集", exact: true }));
  await dialog.getByLabel("計算式", { exact: true }).fill("2*pi");
  await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
  await expect(single.locator(".note-formula strong")).toHaveText("= 6.28318530718");
  await expect.poll(async () => (await storage()).notes.find((note) => note.title === "Synthetic math single")).toMatchObject({ expression: "2*pi", resultText: "6.28318530718" });
  near((await storage()).notes.find((note) => note.title === "Synthetic math single").result, 2 * Math.PI, "edited pi memo");

  await stage(prefix + ": basic-math-block-save-and-recalculate");
  await activate(page.locator("#notes-panel").getByRole("button", { name: "＋ 新規作成", exact: true }));
  await activate(dialog.getByRole("button").filter({ hasText: "BLOCKS / MARKDOWN" }));
  await dialog.getByLabel("タイトル", { exact: false }).fill("Synthetic math blocks");
  await activate(dialog.getByRole("button", { name: "＋ 旧変数計算", exact: true }));
  await dialog.getByLabel("計算式", { exact: true }).fill("sqrt(2)");
  await expect(dialog.locator(".calculation-live-result strong")).toContainText("= 1.414213562373");
  await screenshot(prefix + "-basic-math-block-editor");
  await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
  const block = page.locator(".note-card").filter({ hasText: "Synthetic math blocks" });
  await expect(block.locator(".calculation-block strong")).toHaveText("= 1.414213562373");
  near((await storage()).notes.find((note) => note.title === "Synthetic math blocks").blocks[0].result, Math.sqrt(2), "saved sqrt block");
  await activate(block.getByRole("button", { name: "編集", exact: true }));
  await dialog.getByLabel("計算式", { exact: true }).fill("abs(-3)^2+sqrt(16)");
  await expect(dialog.locator(".calculation-live-result strong")).toContainText("= 13");
  await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
  await expect(block.locator(".calculation-block strong")).toHaveText("= 13");
  await expect.poll(async () => (await storage()).notes.find((note) => note.title === "Synthetic math blocks").blocks[0]).toMatchObject({ expression: "abs(-3)^2+sqrt(16)", result: 13, resultText: "13", error: null });
  await passed(prefix + ": single memo retains internal precision and recalculates on edit; math block live preview/save/edit recalculates");

  await stage(prefix + ": basic-math-url-and-reload");
  const beforeUrl = await storage();
  const imported = "sqrt(81)+abs(-7)+2^3+pi-pi+e-e";
  await page.goto(base + "?expr=" + encodeURIComponent(imported));
  await activate(page.locator("details.expression-entry > summary"));
  await expect(input).toHaveValue(imported);
  await expect(button("単独計算メモを作成")).toBeDisabled();
  assert.deepEqual((await storage()).history, beforeUrl.history);
  assert.deepEqual((await storage()).notes, beforeUrl.notes);
  await activate(button("計算する"));
  await expect(result).toHaveText("24");
  await expect.poll(async () => (await storage()).history[0]).toMatchObject({ expression: imported, result: 24, resultText: "24" });
  const beforeReload = await storage();
  await page.reload();
  await activate(page.locator("details.expression-entry > summary"));
  await expect(input).toHaveValue(imported);
  await expect(button("単独計算メモを作成")).toBeDisabled();
  assert.deepEqual((await storage()).history, beforeReload.history);
  assert.deepEqual((await storage()).notes, beforeReload.notes);
  await selectPanel("notes");
  await expect(single.locator(".note-formula strong")).toHaveText("= 6.28318530718");
  await expect(block.locator(".calculation-block strong")).toHaveText("= 13");
  await screenshot(prefix + "-basic-math-persisted-memos");
  await selectPanel("history");
  await expect(page.locator(".history-item").first()).toContainText("= 24");
  await screenshot(prefix + "-basic-math-url-history");
  await passed(prefix + ": URL math remains editable until equals, and exact history/memo payloads plus rendered results survive reload");
}
// Issue #19: independent expected numbers, with all four inputs exercised at
// every public entry point. Legacy fixtures deliberately omit block mode/policy.
async function exerciseNestedPercent(prefix) {
  const original = await storage();
  const samples = [
    { expression: "((50+50))%", result: 1, resultText: "1" },
    { expression: "(50+(25+25))%", result: 1, resultText: "1" },
    { expression: "(5%+5%)%", result: 0.001, resultText: "0.001" },
    { expression: ".5%", result: 0.005, resultText: "0.005" },
  ];
  const input = page.getByRole("textbox", { name: "計算式を入力", exact: true });
  const dialog = page.getByRole("dialog");
  const result = page.locator(".lcd-result");
  const assertCalculated = async sample => {
    await activate(button("計算する"));
    await expect(result).toHaveText(sample.resultText);
    await expect.poll(async () => (await storage()).history[0]).toMatchObject(sample);
    await expect(button("単独計算メモを作成")).toBeEnabled();
  };

  await stage(prefix + ": nested-percent-calculator");
  await page.goto(base);
  await activate(page.locator("details.expression-entry > summary"));
  for (const sample of samples) {
    const before = await storage();
    await input.fill(sample.expression);
    await expect(button("単独計算メモを作成")).toBeDisabled();
    assert.deepEqual((await storage()).history, before.history, "Percent input alone must not create history");
    await assertCalculated(sample);
    assert.deepEqual((await storage()).notes, before.notes);
  }
  await passed(prefix + ": all four Issue #19 percent expressions calculate and store exact ordinary-calculator results");

  await stage(prefix + ": nested-percent-url");
  for (const sample of samples) {
    const before = await storage();
    await page.goto(base + "?expr=" + encodeURIComponent(sample.expression));
    await activate(page.locator("details.expression-entry > summary"));
    await expect(input).toHaveValue(sample.expression);
    await expect(button("単独計算メモを作成")).toBeDisabled();
    assert.deepEqual((await storage()).history, before.history, "Percent URL receipt must not evaluate or add history");
    assert.deepEqual((await storage()).notes, before.notes);
    await assertCalculated(sample);
  }
  await passed(prefix + ": all four percent URL inputs remain editable and unconfirmed until explicit calculation");

  await stage(prefix + ": nested-percent-legacy-single");
  const at = "2026-01-01T00:00:00.000Z";
  const singleFixture = {
    id: "legacy-percent-single", schemaVersion: 1, type: "calculation", title: "Synthetic legacy percent single",
    expression: "10%", displayExpression: "10%", result: 0.1, resultText: "0.1",
    latexExpression: null, unit: "", note: "Synthetic saved data only.", tags: [], relatedMemoName: "", displayMode: "plain",
    createdAt: at, updatedAt: at,
  };
  const blockFixture = {
    id: "legacy-percent-blocks", type: "plain-calculation", title: "Synthetic legacy percent blocks",
    content: "Synthetic saved data only.", createdAt: at, updatedAt: at,
    blocks: samples.map((_, index) => ({
      id: "legacy-percent-" + index, type: "calculation", expression: "10%", displayExpression: "10%",
      result: 0.1, resultText: "0.1", error: null, syntheticExtra: { retained: index },
    })),
  };
  const beforeFixtures = await storage();
  const seeded = { ...beforeFixtures, notes: [singleFixture, blockFixture, ...beforeFixtures.notes] };
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), seeded);
  await page.goto(base); await selectPanel("notes");
  assert.deepEqual((await storage()).notes, seeded.notes, "Loading saved percent notes must preserve their data without migration");
  assert.deepEqual((await storage()).history, seeded.history);
  const single = page.locator(".note-card").filter({ hasText: singleFixture.title });
  const block = page.locator(".note-card").filter({ hasText: blockFixture.title });
  const readSingle = async () => (await storage()).notes.find(note => note.id === singleFixture.id);
  const readBlock = async () => (await storage()).notes.find(note => note.id === blockFixture.id);
  await expect(single.locator(".note-formula strong")).toHaveText("= 0.1");
  await expect(block.locator(".calculation-block strong")).toHaveText(samples.map(() => "= 0.1"));
  for (const sample of samples) {
    await activate(single.getByRole("button", { name: "編集", exact: true }));
    await dialog.getByLabel("計算式", { exact: true }).fill(sample.expression);
    await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
    await expect(single.locator(".note-formula strong")).toHaveText("= " + sample.resultText);
    await expect.poll(readSingle).toMatchObject(sample);
  }
  const beforeSingleReload = await storage();
  await page.reload(); await selectPanel("notes");
  assert.deepEqual((await storage()).notes, beforeSingleReload.notes);
  assert.deepEqual((await storage()).history, seeded.history, "Memo recalculation must not create calculator history");
  await expect(single.locator(".note-formula strong")).toHaveText("= 0.005");
  await passed(prefix + ": saved legacy single memo loads unchanged, recalculates all four percent inputs on save and persists after reload");

  await stage(prefix + ": nested-percent-legacy-blocks");
  await activate(block.getByRole("button", { name: "編集", exact: true }));
  const cards = dialog.locator(".block-editor-card.calculation");
  await expect(cards).toHaveCount(samples.length);
  for (const [index, sample] of samples.entries()) {
    await cards.nth(index).getByLabel("計算式", { exact: true }).fill(sample.expression);
    await expect(cards.nth(index).locator(".calculation-live-result strong")).toHaveText("= " + sample.resultText);
  }
  assert.deepEqual(await readBlock(), blockFixture, "Legacy block live recalculation must remain an unsaved draft");
  await screenshot(prefix + "-nested-percent-block-editor", currentScenario.width, false);
  await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
  const assertBlocks = async () => {
    await expect(block.locator(".calculation-block strong")).toHaveText(samples.map(sample => "= " + sample.resultText));
    await expect.poll(async () => (await readBlock()).blocks).toMatchObject(samples.map((sample, index) => ({
      ...sample, id: "legacy-percent-" + index, error: null, syntheticExtra: { retained: index },
    })));
    assert.ok((await readBlock()).blocks.every(saved => saved.evaluationMode === undefined), "Legacy calculation modes must not be silently migrated");
  };
  await assertBlocks();
  const beforeBlockReload = await storage();
  await page.reload(); await selectPanel("notes");
  assert.deepEqual((await storage()).notes, beforeBlockReload.notes);
  assert.deepEqual((await storage()).history, seeded.history);
  await assertBlocks();
  await screenshot(prefix + "-nested-percent-persisted-memos");
  await passed(prefix + ": saved legacy blocks recalculate all four percent inputs, preserve opaque fields and mode, and retain exact results after reload");
  // Keep the pre-existing graph/trial/storage fixtures and their contracts isolated.
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), original);
  await page.goto(base); await selectPanel("notes");
}
async function exerciseFormulaExecution(prefix) {
  await stage(prefix + ": formula-execution-inputs-and-snapshots");
  // Synthetic fixture, after all existing regressions. Expected arithmetic uses
  // independent JavaScript arithmetic/Math, never the application's evaluator.
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("calculation-memo:data"));
    const at = "2026-01-01T00:00:00.000Z";
    data.formulaLibrary = { version: 1, selectedId: "exec-product", entries: [
      ["exec-product", "price", "price * quantity"],
      ["exec-division", "Synthetic division", "amount / divisor"],
      ["exec-root", "Synthetic root", "sqrt(value)"],
      ["exec-power", "Synthetic power", "base ^ exponent"],
      ["exec-constant", "Synthetic constant", "2^8 + abs(-15)"],
    ].map(([id, title, expression]) => ({id, title, expression, createdAt: at, updatedAt: at})) };
    data.formulaExecutions = [];
    data.settings.identificationMode = "labels";
    data.notes.push({id:"exec-scope", type:"plain-calculation", title:"Synthetic execution scope", content:"", createdAt:at, updatedAt:at, blocks:[
      {id:"exec-p",type:"calculation",expression:"price = 1200",evaluationMode:"note-variables",displayExpression:"price = 1200",result:1200,resultText:"1,200",error:null},
      {id:"exec-q",type:"calculation",expression:"quantity = 9",evaluationMode:"note-variables",displayExpression:"quantity = 9",result:9,resultText:"9",error:null},
    ]});
    localStorage.setItem("calculation-memo:data", JSON.stringify(data));
  });
  await page.reload();
  const library = () => page.getByRole("dialog", {name:"登録式ライブラリ",exact:true});
  const execution = () => page.getByRole("dialog", {name:"登録式の実行",exact:true});
  const result = () => execution().getByRole("region", {name:"確定した計算結果",exact:true});
  const input = (name) => execution().getByRole("textbox", {name:`変数 ${name} の値`,exact:true});
  const closeExecution = () => activate(execution().getByRole("button", {name:"閉じる",exact:true}));
  const run = () => activate(execution().getByRole("button", {name:"計算する",exact:true}));
  async function open(name) {
    if (!(await library().count())) await activate(page.getByRole("button", {name:"登録式ライブラリ",exact:true}));
    await activate(library().getByRole("button", {name,exact:true}));
    await activate(library().getByRole("button", {name:"登録式を実行",exact:true}));
  }
  await open("price");
  const definition = (await storage()).formulaLibrary.entries[0];
  await expect(execution().getByRole("textbox")).toHaveCount(2);
  await expect(input("price")).toHaveValue("");
  await run(); await expect(execution().getByRole("alert")).toContainText("未入力");
  await input("price").fill("12oops"); await input("quantity").fill("5");
  await run(); await expect(execution().getByRole("alert")).toContainText("数値を入力");
  await input("price").fill("");
  await execution().getByLabel("初期値の取得元ノート", {exact:true}).selectOption("exec-scope");
  await activate(execution().getByRole("button", {name:"ノートの変数を取り込む",exact:true}));
  await expect(input("price")).toHaveValue("1200"); await expect(input("quantity")).toHaveValue("5");
  await run(); await expect(result().locator("strong")).toHaveText("6,000");
  await expect(result()).toContainText("price * quantity");
  await input("quantity").fill("6"); await expect(result()).toHaveCount(0);
  await run(); await expect(result().locator("strong")).toHaveText("7,200");
  await activate(execution().getByRole("button", {name:"履歴に追加",exact:true}));
  await expect.poll(async () => (await storage()).history[0].result).toBe(1200 * 6);
  const snapshot = (await storage()).history[0];
  assert.deepEqual(snapshot.formulaExecution, {formulaId:"exec-product",title:"price",expression:"price * quantity",inputs:{price:"1200",quantity:"6"}});
  assert.deepEqual((await storage()).formulaLibrary.entries[0], definition);
  await activate(execution().getByRole("button", {name:"単独計算メモを作成",exact:true}));
  const memo = page.getByRole("dialog", {name:"単独計算メモを編集",exact:true});
  await expect(memo).toBeVisible();
  await activate(memo.getByRole("button", {name:"保存する",exact:true}));
  await expect.poll(async () => (await storage()).notes.some((note) => note.type === "calculation" && note.result === 7200 && note.note.includes("exec-product"))).toBe(true);
  await screenshot(prefix + "-execution-confirmed");
  await closeExecution(); await activate(library().getByRole("button", {name:"閉じる",exact:true}));
  await selectPanel("history");
  await activate(page.locator(".history-item").first().getByRole("button", {name:"戻す",exact:true}));
  await activate(page.locator(".calculator-shell").getByRole("button", {name:"計算する",exact:true})); await expect(page.locator(".lcd-result")).toHaveText("7,200");
  await passed(prefix + ": execution AST inputs, explicit note scope, snapshot invalidation, definition isolation and safe history/memo transfer");

  await stage(prefix + ": formula-execution-errors-and-reload");
  await open("Synthetic division");
  await input("amount").fill("12"); await input("divisor").fill("0");
  await run(); await expect(execution().getByRole("alert")).toContainText("0では割れません");
  await input("divisor").fill("3"); await run(); await expect(result().locator("strong")).toHaveText("4");
  await input("amount").fill("9007199254740992"); await run();
  await expect(execution().getByRole("alert")).toContainText("桁数");
  const executionInputs = async () => (await storage()).formulaExecutions.find(draft => draft.formulaId === "exec-division")?.inputs;
  await expect.poll(executionInputs).toEqual({ amount: "9007199254740992", divisor: "3" });
  const pendingNotice = execution().getByTestId("execution-unsaved-changes");
  await expect(pendingNotice).toHaveCount(0);
  const persistedBeforePendingDraft = await storage();
  // Synthetic delay controls only this test's authorized write boundary. It does
  // not claim to exercise a native browser dismissal dialog or OS persistence.
  await page.evaluate(() => {
    const locks = navigator.locks;
    if (!locks?.request) throw new Error("This GUI context requires the Web Locks API");
    const request = locks.request.bind(locks);
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    window.__guiHeldDraftWrites = 0;
    locks.request = (...args) => {
      window.__guiHeldDraftWrites += 1;
      return gate.then(() => request(...args));
    };
    window.__guiReleaseDraftWrites = () => { locks.request = request; release(); };
  });
  await input("amount").fill("-0");
  await expect.poll(() => page.evaluate(() => window.__guiHeldDraftWrites)).toBeGreaterThan(0);
  await input("amount").fill("-");
  await expect(pendingNotice).toBeVisible();
  assert.deepEqual(await storage(), persistedBeforePendingDraft, "Held draft writes must not alter persisted data");
  const dispatchLeave = () => page.evaluate(() => {
    const event = new Event("beforeunload", { cancelable: true });
    const allowed = window.dispatchEvent(event);
    return { allowed, prevented: event.defaultPrevented };
  });
  assert.deepEqual(await dispatchLeave(), { allowed: false, prevented: true }, "Pending draft requests a navigation warning");
  await page.evaluate(() => window.__guiReleaseDraftWrites());
  await expect.poll(executionInputs).toEqual({ amount: "-", divisor: "3" });
  await expect(pendingNotice).toHaveCount(0);
  assert.deepEqual(await dispatchLeave(), { allowed: true, prevented: false }, "Persisted latest draft clears navigation guard");
  await page.reload(); await open("Synthetic division");
  await expect(input("amount")).toHaveValue("-"); await expect(input("divisor")).toHaveValue("3");
  await expect(result()).toHaveCount(0); await expect(execution()).toContainText("未確定");
  await passed(prefix + ": delayed draft writes preserve storage, warn before leaving, persist latest input and restore after reload");
  await input("amount").fill("15"); await run(); await expect(result().locator("strong")).toHaveText("5");
  await closeExecution(); await open("Synthetic root"); await input("value").fill("-1");
  await run(); await expect(execution().getByRole("alert")).toBeVisible();
  await expect(result()).toHaveCount(0); await input("value").fill("144");
  await run(); await expect(result().locator("strong")).toHaveText(String(Math.sqrt(144)));
  await closeExecution(); await open("Synthetic power");
  await input("base").fill("10"); await input("exponent").fill("400"); await run();
  await expect(execution().getByRole("alert")).toBeVisible(); await expect(result()).toHaveCount(0);
  await input("base").fill("2"); await input("exponent").fill("8"); await run();
  await expect(result().locator("strong")).toHaveText(String(2 ** 8));
  await closeExecution(); await open("Synthetic constant");
  await expect(execution().getByRole("textbox")).toHaveCount(0); await run();
  await expect(result().locator("strong")).toHaveText(String(2 ** 8 + Math.abs(-15)));
  await closeExecution();
  await passed(prefix + ": missing/invalid/range/zero-division/non-real/non-finite errors recover; unfinished drafts restore without stale result");

  await stage(prefix + ": formula-execution-definition-lifecycle");
  await activate(library().getByRole("button", {name:"price",exact:true}));
  await activate(library().getByRole("button", {name:"登録式を編集",exact:true}));
  await library().getByLabel("登録名", {exact:true}).fill("Synthetic renamed execution");
  await library().getByLabel("登録する計算式", {exact:true}).fill("price * quantity + 1");
  await activate(library().getByRole("button", {name:"登録する",exact:true}));
  await open("Synthetic renamed execution");
  await expect(execution()).toContainText("保存時から式の定義が変わっています");
  await expect(result()).toHaveCount(0); await run(); await expect(result().locator("strong")).toHaveText("7,201");
  assert.deepEqual((await storage()).history.find((entry) => entry.id === snapshot.id), snapshot);
  await closeExecution();
  await activate(library().getByRole("button", {name:"登録式を削除",exact:true}));
  await activate(page.getByRole("dialog", {name:"登録式を削除しますか？",exact:true}).getByRole("button", {name:"削除する",exact:true}));
  await expect(library().getByRole("button", {name:"Synthetic renamed execution",exact:true})).toHaveCount(0);
  assert.deepEqual((await storage()).history.find((entry) => entry.id === snapshot.id), snapshot);
  await passed(prefix + ": renamed/changed definition requires fresh result and deletion leaves completed history immutable");

  await stage(prefix + ": formula-execution-help-and-layout");
  await activate(library().getByRole("button", {name:"閉じる",exact:true}));
  for (const theme of ["light", "dark"]) {
    await page.getByRole("combobox", {name:"テーマ",exact:true}).selectOption(theme);
    await expect.poll(async () => (await storage()).settings.theme).toBe(theme);
    await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
    await open("Synthetic division");
    await input("amount").fill("15"); await input("divisor").fill("3"); await run();
    await activate(execution().getByRole("button", {name:"登録式の実行の説明",exact:true}));
    const help = page.getByRole("dialog", {name:"登録式の実行について",exact:true});
    await expect(help).toBeVisible(); await page.keyboard.press("Escape"); await expect(help).toHaveCount(0);
    await expect(execution()).toBeVisible(); await expect(input("amount")).toHaveValue("15");
    await execution().locator(".execution-heading, .execution-heading *, .execution-inputs label, .execution-inputs label *, .execution-confirmed, .execution-confirmed *").evaluateAll((elements) => {
      const sizes = elements.map((element) => parseFloat(getComputedStyle(element).fontSize) * 2);
      elements.forEach((element, index) => { element.style.fontSize = sizes[index] + "px"; });
    });
    await assertHorizontalFit(); await input("amount").scrollIntoViewIfNeeded();
    await screenshot(prefix + "-execution-" + theme + "-inputs");
    await result().scrollIntoViewIfNeeded(); await assertHorizontalFit();
    await screenshot(prefix + "-execution-" + theme + "-result");
    const memoButton = execution().getByRole("button", {name:"単独計算メモを作成",exact:true});
    await memoButton.scrollIntoViewIfNeeded(); await expect(memoButton).toBeInViewport();
    await assertHorizontalFit();
    await screenshot(prefix + "-execution-" + theme + "-controls", currentScenario.width, true, true);
    const historyCount = (await storage()).history.length;
    await activate(execution().getByRole("button", {name:"履歴に追加",exact:true}));
    await expect.poll(async () => (await storage()).history.length).toBe(historyCount + 1);
    const expandedTransfer = (await storage()).history[0];
    assert.equal(expandedTransfer.result, 15 / 3);
    assert.equal(expandedTransfer.resultText, "5");
    assert.deepEqual(expandedTransfer.formulaExecution, {formulaId:"exec-division",title:"Synthetic division",expression:"amount / divisor",inputs:{amount:"15",divisor:"3"}});
    await closeExecution(); await activate(library().getByRole("button", {name:"閉じる",exact:true}));
  }
  await passed(prefix + ": execution help preserves input; light/dark expanded text and touch controls fit each existing viewport");
}

async function exerciseVariables(prefix) {
  await stage(prefix + ": note-scoped-variables-order-and-editing");
  await selectPanel("notes");
  const dialog = page.getByRole("dialog");
  const title = "Synthetic scoped variables";
  async function createNote(name) {
    await activate(page.locator("#notes-panel").getByRole("button", { name: "＋ 新規作成", exact: true }));
    await activate(dialog.getByRole("button").filter({ hasText: "BLOCKS / MARKDOWN" }));
    await dialog.getByLabel("タイトル", { exact: false }).fill(name);
  }
  async function add(expression, expected) {
    await activate(dialog.getByRole("button", { name: "＋ 旧変数計算", exact: true }));
    const card = dialog.locator(".block-editor-card.calculation").last();
    await card.getByLabel("計算式", { exact: true }).fill(expression);
    if (expected !== null) await expect(card.locator(".calculation-live-result strong")).toHaveText("= " + expected);
    else await expect(card.locator(".calculation-live-result.has-error")).toBeVisible();
    return card;
  }
  await createNote(title);
  for (const [expression, expected] of [
    ["price = 1200", "1,200"], ["quantity = 5", "5"], ["subtotal = price * quantity", "6,000"],
    ["tax = 0.10", "0.1"], ["total = subtotal * (1 + tax)", "6,600"],
    ["x = 10", "10"], ["y = x * 2", "20"], ["x = 20", "20"],
  ]) await add(expression, expected);
  const cards = dialog.locator(".block-editor-card.calculation");
  await expect(cards.nth(6).locator(".calculation-live-result strong")).toHaveText("= 20");
  // Moving a dependency below its consumer must immediately invalidate/recover the consumer.
  await activate(cards.nth(1).getByRole("button", { name: "計算ブロックを下へ移動", exact: true }));
  await expect(cards.nth(1).locator(".calculation-live-result.has-error")).toBeVisible();
  await expect(cards.nth(4).locator(".calculation-live-result.has-error")).toBeVisible();
  await activate(cards.nth(2).getByRole("button", { name: "計算ブロックを上へ移動", exact: true }));
  await expect(cards.nth(2).locator(".calculation-live-result strong")).toHaveText("= 6,000");
  await expect(cards.nth(4).locator(".calculation-live-result strong")).toHaveText("= 6,600");
  await cards.nth(0).getByLabel("計算式", { exact: true }).fill("price = 100");
  await expect(cards.nth(2).locator(".calculation-live-result strong")).toHaveText("= 500");
  await cards.nth(0).getByLabel("計算式", { exact: true }).fill("price = 1200");
  await expect(cards.nth(4).locator(".calculation-live-result strong")).toHaveText("= 6,600");
  const extra = await add("missing + 1", null);
  await extra.getByLabel("計算式", { exact: true }).fill("x = sqrt(-1)");
  await expect(extra.locator(".calculation-live-result.has-error")).toBeVisible();
  await add("x", "20");
  await activate(dialog.locator(".block-editor-card.calculation").last().getByRole("button", { name: "計算ブロックを削除", exact: true }));
  await extra.getByLabel("計算式", { exact: true }).fill("pi = 3");
  await expect(extra.locator(".calculation-live-result.has-error")).toBeVisible();
  await activate(extra.getByRole("button", { name: "計算ブロックを削除", exact: true }));
  // Plain prose is never executed as a definition.
  await activate(dialog.getByRole("button", { name: "＋ 文章", exact: true }));
  await dialog.getByLabel("Markdown文章").fill("price = 9999 (plain text only)");
  await add("price", "1,200");
  await screenshot(prefix + "-variables-editor-light");
  await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
  const saved = page.locator(".note-card").filter({ hasText: title });
  const readNote = async () => (await storage()).notes.find((note) => note.title === title);
  await expect.poll(async () => (await readNote())?.blocks.filter((block) => block.type === "calculation").map((block) => block.result)).toEqual([1200, 5, 6000, 0.1, 6000 * (1 + 0.1), 10, 20, 20, 1200]);
  await expect(saved.locator(".calculation-variable").first()).toContainText("変数 price");
  await expect(saved.locator(".calculation-expression").nth(2)).toContainText("price * quantity");
  await passed(prefix + ": ordered definitions, reassignment snapshots, upstream edits/reorder/removal, errors and prose isolation");

  await stage(prefix + ": variable-scope-persistence-and-responsive-roles");
  await createNote("Synthetic isolated variables");
  await add("price", null);
  await activate(dialog.locator(".block-editor-card.calculation").first().getByRole("button", { name: "計算ブロックを削除", exact: true }));
  await add("price = 2", "2");
  await add("price * 5", "10");
  await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
  // Explicit save completes asynchronously; baseline only the persisted second scope.
  await expect(dialog).toHaveCount(0);
  await expect.poll(async () => (await storage()).notes.find(note => note.title === "Synthetic isolated variables")?.blocks).toMatchObject([
    { expression: "price = 2", result: 2 }, { expression: "price * 5", result: 10 },
  ]);
  const before = (await storage()).notes;
  await page.reload();
  await selectPanel("notes");
  assert.deepEqual((await storage()).notes, before, "Both variable scopes persist without changes");
  await expect(saved.locator(".calculation-block strong").nth(4)).toHaveText("= 6,600");
  const isolated = page.locator(".note-card").filter({ hasText: "Synthetic isolated variables" });
  await expect(isolated.locator(".calculation-block strong").nth(1)).toHaveText("= 10");
  // Check actual application light/dark styling and 200% text-size stress in the editor.
  const theme = page.getByRole("combobox", { name: "テーマ", exact: true });
  for (const mode of ["dark", "light"]) {
    await theme.selectOption(mode);
    await expect.poll(async () => (await storage()).settings.theme).toBe(mode);
    await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
    await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
    await activate(saved.getByRole("button", { name: "編集", exact: true }));
    await expect(dialog.locator(".calculation-variable").first()).toContainText("変数 price");
    const colors = await dialog.evaluate((element) => [".calculation-variable", ".calculation-expression", ".calculation-live-result"].map((selector) => getComputedStyle(element.querySelector(selector)).backgroundColor));
    assert.equal(new Set(colors).size, 3, "Variable, expression and result have distinct role backgrounds");
    await add("long_variable_name_for_wrapping = total + sqrt(144)", "6,612");
    await dialog.locator(".calculation-variable, .calculation-variable *, .calculation-expression, .calculation-expression *, .calculation-live-result, .calculation-live-result *").evaluateAll((elements) => {
      const sizes = elements.map((element) => parseFloat(getComputedStyle(element).fontSize) * 2);
      elements.forEach((element, index) => { element.style.fontSize = sizes[index] + "px"; });
    });
    await assertHorizontalFit();
    for (const role of await dialog.locator(".calculation-variable, .calculation-expression, .calculation-live-result").all()) {
      const size = await role.evaluate((element) => ({ scroll: element.scrollWidth, client: element.clientWidth }));
      assert.ok(size.scroll <= size.client + 1, "Calculation roles must wrap rather than clip horizontally: " + JSON.stringify(size));
    }
    await dialog.locator(".block-editor-card.calculation").last().locator(".calculation-variable").scrollIntoViewIfNeeded();
    await screenshot(prefix + "-variables-" + mode + "-text-stress");
    await dialog.locator(".block-editor-card.calculation").last().locator(".calculation-live-result").scrollIntoViewIfNeeded();
    await screenshot(prefix + "-variables-" + mode + "-result-stress");
    await activate(dialog.getByRole("button", { name: "キャンセル", exact: true }));
  }
  assert.deepEqual((await storage()).notes, before, "Cancelled styling probes do not alter notes");
  await passed(prefix + ": independent note scopes, reload values, labeled light/dark roles and narrow text wrapping");
  await stage(prefix + ": legacy-block-opt-in-compatibility");
  // A synthetic pre-variable saved block intentionally has no evaluationMode field.
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("calculation-memo:data"));
    const note = data.notes.find((item) => item.title === "Synthetic isolated variables");
    note.blocks = [{ id: "legacy-variable-test", type: "calculation", expression: "2x3", displayExpression: "2×3", result: 6, resultText: "6", error: null }];
    localStorage.setItem("calculation-memo:data", JSON.stringify(data));
  });
  await page.reload();
  await selectPanel("notes");
  await expect(isolated.locator(".calculation-block strong")).toHaveText("= 6");
  await activate(isolated.getByRole("button", { name: "編集", exact: true }));
  await expect(dialog).toContainText("x/X は変数になり");
  await activate(dialog.getByRole("button", { name: "変数を使う", exact: true }));
  await expect(dialog.locator(".calculation-live-result.has-error")).toBeVisible();
  await dialog.getByLabel("計算式", { exact: true }).fill("2*3");
  await expect(dialog.locator(".calculation-live-result strong")).toHaveText("= 6");
  await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
  await expect.poll(async () => (await storage()).notes.find((note) => note.title === "Synthetic isolated variables").blocks[0]).toMatchObject({ expression: "2*3", result: 6, evaluationMode: "note-variables" });
  await passed(prefix + ": old x multiplication preserved until explicit mode opt-in; corrected expression and mode saved");
}

async function exerciseBlockExtraFields(prefix) {
  await stage(prefix + ": block-extra-field-preservation");
  const original = await storage();
  const extras = (id) => ({ proofRef: "proof-" + id, sourceId: "source-" + id, metadata: { tags: ["synthetic", { revision: 1 }], verified: false }, futureAnnotation: { text: "opaque data" } });
  const calc = (id, expression, mode) => ({ ...extras(id), id, type: "calculation", expression, displayExpression: expression, result: 0, resultText: "0", error: null, ...(mode ? { evaluationMode: mode } : {}) });
  const blocks = [{ id: "text-extra", type: "text", content: "Synthetic explanatory text", ...extras("text-extra") }, calc("legacy-extra", "2+3"), calc("define-extra", "x=4", "note-variables"), calc("use-extra", "x*2", "note-variables")];
  const note = { id: "extra-note", type: "plain-calculation", title: "Synthetic metadata memo", content: "fallback", createdAt: "2026-10-19T00:00:00Z", updatedAt: "2026-10-19T00:00:00Z", blocks };
  await page.evaluate((data) => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), { ...original, notes: [note] });
  await page.reload();
  await selectPanel("notes");
  const open = async () => {
    await activate(page.locator(".note-card").filter({ hasText: note.title }).getByRole("button", { name: "編集", exact: true }));
    return page.getByRole("dialog");
  };
  const save = async () => {
    await activate(page.getByRole("dialog").getByRole("button", { name: "保存する", exact: true }));
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect.poll(async () => (await storage()).notes[0].blocks.length).toBe(4);
  };
  const checkExtras = async () => {
    const saved = (await storage()).notes[0].blocks;
    for (const block of saved) for (const [key, value] of Object.entries(extras(block.id))) assert.deepEqual(block[key], value, "Opaque extra field survives: " + block.id + "." + key);
    assert.equal(Object.hasOwn(saved.find((block) => block.id === "legacy-extra"), "evaluationMode"), false);
    assert.equal(saved.find((block) => block.id === "use-extra").evaluationMode, "note-variables");
    return saved;
  };
  await open(); await save();
  let saved = await checkExtras();
  assert.deepEqual(saved.filter((block) => block.type === "calculation").map((block) => block.result), [5, 4, 8]);
  await page.reload(); await selectPanel("notes"); await checkExtras();
  await passed(prefix + ": legacy/variable calculation extras survive unchanged edit, recalculation, save and reload");
  let dialog = await open();
  await dialog.getByLabel("Markdown文章").fill("Changed explanatory text");
  await activate(dialog.getByRole("button", { name: "＋ 文章", exact: true }));
  await activate(dialog.locator(".block-editor-card").last().getByRole("button", { name: "文章ブロックを削除", exact: true }));
  const legacy = dialog.locator(".block-editor-card.calculation").filter({ hasText: "従来の計算モード" });
  await activate(legacy.getByRole("button", { name: "計算ブロックを下へ移動", exact: true }));
  await activate(legacy.getByRole("button", { name: "計算ブロックを上へ移動", exact: true }));
  await save(); saved = await checkExtras();
  assert.deepEqual(saved.map((block) => block.id), blocks.map((block) => block.id));
  assert.equal(saved[0].content, "Changed explanatory text");
  assert.equal(saved[3].result, 8);
  await passed(prefix + ": other-block edit, add/delete and move down/up preserve calculation extras and order");
  dialog = await open();
  await dialog.getByLabel("計算式", { exact: true }).nth(2).fill("x/0");
  await save(); saved = await checkExtras();
  assert.equal(saved[3].result, null); assert.equal(saved[3].resultText, ""); assert.ok(saved[3].error); assert.equal(saved[3].displayExpression, "x/0");
  await page.reload(); await selectPanel("notes"); await checkExtras();
  dialog = await open();
  await dialog.getByLabel("計算式", { exact: true }).nth(2).fill("x*3");
  await save(); saved = await checkExtras();
  assert.equal(saved[3].result, 12); assert.equal(saved[3].error, null); assert.equal(saved[3].resultText, "12");
  await page.reload(); await selectPanel("notes"); saved = await checkExtras(); assert.equal(saved[3].result, 12);
  await screenshot(prefix + "-block-extra-fields-restored");
  await passed(prefix + ": expression error/recovery refreshes engine fields while opaque extras survive JSON save/reload");
}

async function exerciseBlockReferences(prefix) {
  await stage(prefix + ": manual-block-references");
  const original = await storage();
  const block = (id, expression) => ({ id, type: "calculation", expression, displayExpression: expression, result: 0, resultText: "0", error: null, metadata: { proofRef: id } });
  const note = { id: "reference-note", type: "plain-calculation", title: "Synthetic reference memo", content: "fallback", createdAt: "2026-10-19T00:00:00Z", updatedAt: "2026-10-19T00:00:00Z", blocks: [block("target", ""), block("source", "sqrt(2)")] };
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), { ...original, notes: [note] });
  await page.reload(); await selectPanel("notes");
  const open = async () => { await activate(page.locator(".note-card").filter({hasText:note.title}).getByRole("button",{name:"編集",exact:true})); return page.getByRole("dialog"); };
  const save = async () => { await activate(page.getByRole("dialog").getByRole("button",{name:"保存する",exact:true})); await expect(page.getByRole("dialog")).toHaveCount(0); await expect.poll(async()=>(await storage()).notes[0].calculationPolicy?.mode).toBe("manual"); };
  const values = async()=>(await storage()).notes[0].blocks;
  let dialog = await open();
  await activate(dialog.locator(".block-editor-card").first().getByRole("button",{name:"参照モードに切替（メモを手動再計算にする）",exact:true}));
  const select = dialog.getByLabel("参照先を選んで式に挿入"); await activate(select); await select.selectOption("source");
  await expect(dialog.getByLabel("計算式",{exact:true}).first()).toHaveValue("@{1}");
  await dialog.getByLabel("計算式",{exact:true}).first().fill("@{1} * @{1}");
  await expect(dialog).toContainText("再計算待ち");
  await activate(dialog.getByRole("button",{name:"メモ全体を再計算",exact:true}));
  await expect(dialog.locator(".calculation-live-result").first()).toContainText("= 2");
  await save();
  let saved = await values(); assert.equal(saved[0].result,Math.sqrt(2)*Math.sqrt(2)); assert.equal(saved[0].resultText,"2"); assert.equal(saved[0].references.entries[0].blockId,"source");
  await passed(prefix+": GUI selects forward reference by ID and manual evaluation preserves raw precision");
  await page.reload(); await selectPanel("notes"); dialog = await open();
  await dialog.getByLabel("計算式",{exact:true}).nth(1).fill("sqrt(3)");
  await expect(dialog.locator(".calculation-live-result").first()).toContainText("旧結果");
  await save(); saved = await values(); assert.equal(saved[0].result,Math.sqrt(2)*Math.sqrt(2)); assert.equal(saved[1].result,Math.sqrt(2));
  await page.reload(); await selectPanel("notes"); await expect(page.locator(".note-card")).toContainText("再計算待ち");
  await passed(prefix+": edit/save/reload do not recalculate or mislabel old results");
  dialog=await open(); await activate(dialog.getByRole("button",{name:"メモ全体を再計算",exact:true}));
  await activate(dialog.locator(".block-editor-card").first().getByRole("button",{name:"計算ブロックを下へ移動",exact:true}));
  await activate(dialog.getByRole("button",{name:"メモ全体を再計算",exact:true})); await save();
  saved=await values(); assert.equal(saved[1].id,"target"); assert.equal(saved[1].result,Math.sqrt(3)*Math.sqrt(3)); assert.equal(saved[1].resultText,"3"); assert.deepEqual(saved[1].metadata,{proofRef:"target"});
  await passed(prefix+": backward reference after reorder keeps ID binding and opaque metadata");
  dialog=await open(); await dialog.getByLabel("計算式",{exact:true}).first().fill("1/0"); await activate(dialog.getByRole("button",{name:"メモ全体を再計算",exact:true}));
  await expect(dialog).toContainText("一括確定を停止"); await save(); saved=await values(); assert.equal(saved[0].result,Math.sqrt(3)); assert.equal(saved[1].result,Math.sqrt(3)*Math.sqrt(3));
  dialog=await open(); await dialog.getByLabel("計算式",{exact:true}).first().fill("4"); await activate(dialog.getByRole("button",{name:"メモ全体を再計算",exact:true})); await save(); saved=await values(); assert.equal(saved[1].result,16);
  await passed(prefix+": source error rolls back every result, then corrected input recovers");
  dialog=await open(); const target=dialog.locator(".block-editor-card").nth(1); const picker=target.getByLabel("参照先を選んで式に挿入"); await activate(picker); await picker.selectOption("target"); await dialog.getByLabel("計算式",{exact:true}).nth(1).fill("@{2}");
  await activate(dialog.getByRole("button",{name:"メモ全体を再計算",exact:true})); await expect(dialog).toContainText("自己参照");
  await dialog.getByLabel("計算式",{exact:true}).nth(1).fill("@{1}"); await activate(dialog.locator(".block-editor-card").first().getByRole("button",{name:"計算ブロックを削除",exact:true}));
  await activate(dialog.getByRole("button",{name:"メモ全体を再計算",exact:true})); await expect(dialog).toContainText("参照切れ"); await expect(dialog).toContainText("参照先削除済み");
  await screenshot(prefix+"-reference-missing"); await save();
  await passed(prefix+": self and deleted references remain explicit errors, without positional rebinding");
  for(const theme of ["light","dark"]) {
    await page.evaluate(theme=>{const d=JSON.parse(localStorage.getItem("calculation-memo:data"));d.settings.theme=theme;localStorage.setItem("calculation-memo:data",JSON.stringify(d));},theme);
    await page.reload(); await selectPanel("notes"); dialog=await open();
    await page.evaluate(()=>document.documentElement.style.fontSize="200%");
    await screenshot(prefix+"-reference-"+theme+"-enlarged");
    const themedPicker = dialog.getByLabel("参照先を選んで式に挿入");
    await expect(themedPicker).toHaveCSS("background-color", theme === "dark" ? "rgb(35, 38, 35)" : "rgb(251, 250, 246)");
    await expect(themedPicker).toHaveCSS("color", theme === "dark" ? "rgb(240, 239, 233)" : "rgb(32, 35, 31)");
    await expect(themedPicker).toHaveCSS("appearance", "none");
    await themedPicker.scrollIntoViewIfNeeded();
    // Computed colors do not expose WebKit's native light bezel. Inspect actual
    // rasterized pixels, without snapshots/platform-specific font expectations.
    const pickerPng = await themedPicker.screenshot();
    const painted = await page.evaluate(async ({ png, dark }) => {
      const image = new Image();
      image.src = "data:image/png;base64," + png;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width; canvas.height = image.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(image, 0, 0);
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const background = dark ? [35, 38, 35] : [251, 250, 246];
      const foreground = dark ? [240, 239, 233] : [32, 35, 31];
      let backgroundPixels = 0, backgroundSamples = 0, foregroundPixels = 0;
      const matches = (offset, rgb) => rgb.every((value, channel) => Math.abs(pixels[offset + channel] - value) <= 3);
      for (let i = 0; i < pixels.length; i += 4) {
        const x = (i / 4) % canvas.width, y = Math.floor(i / 4 / canvas.width);
        // Top padding, away from the border, text, and right-hand arrow.
        if (x > canvas.width * 0.15 && x < canvas.width * 0.75 && y > canvas.height * 0.06 && y < canvas.height * 0.12) {
          backgroundSamples++;
          if (matches(i, background)) backgroundPixels++;
        }
        if (matches(i, foreground)) foregroundPixels++;
      }
      return { background: backgroundPixels / backgroundSamples, foreground: foregroundPixels / (pixels.length / 4) };
    }, { png: pickerPng.toString("base64"), dark: theme === "dark" });
    assert.ok(painted.background > 0.9, `${prefix} ${theme}: painted select background missing: ${JSON.stringify(painted)}`);
    assert.ok(painted.foreground > 0.005, `${prefix} ${theme}: painted select text missing: ${JSON.stringify(painted)}`);
    activeScenarioRecord.referencePickerPixels ??= [];
    activeScenarioRecord.referencePickerPixels.push({ theme, ...painted });
    await screenshot(prefix+"-reference-"+theme+"-enlarged-picker");
    await dialog.locator(".calculation-live-result").last().scrollIntoViewIfNeeded();
    await screenshot(prefix+"-reference-"+theme+"-enlarged-result");
    assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+2),"Reference dialog must not overflow horizontally");
    await page.evaluate(()=>document.documentElement.style.fontSize=""); await activate(dialog.getByRole("button",{name:"キャンセル",exact:true}));
  }
  await passed(prefix+": reference controls and stale/error captions fit both enlarged themes");
  await page.evaluate(data=>localStorage.setItem("calculation-memo:data",JSON.stringify(data)),original); await page.reload(); await selectPanel("notes");
}

// The standard add action is ID-based; legacy regression above explicitly uses
// the compatibility action, retaining its original arithmetic expectations.
async function exerciseDefaultIdCalculations(prefix) {
  await stage(prefix + ": default-id-calculations");
  const original = await storage();
  await selectPanel("notes");
  await activate(page.locator("#notes-panel").getByRole("button", { name: "＋ 新規作成", exact: true }));
  let dialog = page.getByRole("dialog");
  await activate(dialog.getByRole("button").filter({ hasText: "BLOCKS / MARKDOWN" }));
  const title = "Synthetic default ID calculations";
  await dialog.getByLabel("タイトル", { exact: false }).fill(title);
  const cards = () => dialog.locator(".block-editor-card.calculation");
  const add = async (expression, legacy = false) => {
    await activate(dialog.getByRole("button", { name: legacy ? "＋ 旧変数計算" : "＋ 計算", exact: true }));
    const card = cards().last();
    await card.getByLabel("計算式", { exact: true }).fill(expression);
    return card;
  };
  const save = async () => {
    await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect.poll(async () => (await storage()).notes.find(n => n.title === title)?.calculationPolicy?.mode).toBe("manual");
  };
  const read = async () => (await storage()).notes.find(n => n.title === title);
  const open = async () => {
    await activate(page.locator(".note-card").filter({ hasText: title }).getByRole("button", { name: "編集", exact: true }));
    dialog = page.getByRole("dialog");
  };
  const recalculate = async () => activate(dialog.getByRole("button", { name: "メモ全体を再計算", exact: true }));
  await add("sqrt(2)");
  const target = await add("");
  // Selection uses the displayed label, never a typed/internal block ID.
  const picker = target.getByLabel("参照先を選んで式に挿入");
  await activate(picker); await picker.selectOption({ label: "ブロック 1: sqrt(2)" });
  await expect(target.getByLabel("計算式", { exact: true })).toHaveValue("@{1}");
  await target.getByLabel("計算式", { exact: true }).fill("@{1}*2");
  await expect(dialog).toContainText("再計算待ち");
  await assertHorizontalFit();
  await screenshot(prefix + "-default-id-editor", currentScenario.width, false);
  await save();
  let saved = (await read()).blocks;
  assert.deepEqual(saved.map(b => [b.evaluationMode, b.result, b.error, b.evaluationState.status]), [
    ["block-references", null, null, "stale"], ["block-references", null, null, "stale"],
  ]);
  const sourceId = saved[0].id, targetId = saved[1].id;
  assert.equal(saved[1].references.entries[0].blockId, sourceId);
  await page.reload(); await selectPanel("notes");
  assert.deepEqual((await read()).blocks, saved, "Saving and reloading new ID expressions must not evaluate them");
  await passed(prefix + ": standard add creates ID calculations; visible-label selection and save/reload never implicitly calculate");

  await open(); await recalculate(); await save();
  saved = (await read()).blocks;
  assert.equal(saved[0].result, Math.sqrt(2)); assert.equal(saved[1].result, Math.sqrt(2) * 2);
  assert.ok(saved.every(b => b.evaluationState.status === "current"));
  await open(); await cards().first().getByLabel("計算式", { exact: true }).fill("sqrt(3)"); await save();
  saved = (await read()).blocks;
  assert.equal(saved[0].result, Math.sqrt(2)); assert.equal(saved[1].result, Math.sqrt(2) * 2);
  await open(); await activate(cards().last().getByRole("button", { name: "計算ブロックを上へ移動", exact: true }));
  await recalculate(); await save();
  saved = (await read()).blocks;
  assert.equal(saved[0].id, targetId); assert.equal(saved[1].id, sourceId);
  assert.equal(saved[0].result, Math.sqrt(3) * 2); assert.equal(saved[1].result, Math.sqrt(3));
  assert.equal(saved[0].references.entries[0].blockId, sourceId);
  await passed(prefix + ": standard ID values retain raw precision and old results until manual recalculation after edit/reorder");

  await open(); await add("x=3", true); await add("x=x+1", true);
  const mixed = await add("");
  const mixedPicker = mixed.getByLabel("参照先を選んで式に挿入");
  await activate(mixedPicker); await mixedPicker.selectOption({ label: "ブロック 4: x=x+1" });
  await mixed.getByLabel("計算式", { exact: true }).fill("@{1}+1");
  await recalculate(); await save();
  saved = (await read()).blocks;
  assert.deepEqual(saved.slice(2).map(b => [b.evaluationMode, b.result]), [["note-variables", 3], ["note-variables", 4], ["block-references", 5]]);
  const confirmed = structuredClone(saved);
  await open(); await cards().nth(1).getByLabel("計算式", { exact: true }).fill("1/0"); await recalculate();
  await expect(cards().nth(1).locator(".block-attempt-diagnostic")).toContainText("今回の計算エラー");
  await expect(cards().nth(0).locator(".block-attempt-diagnostic")).toContainText("今回の依存エラー");
  for (const index of [2, 3, 4]) await expect(cards().nth(index).locator(".block-attempt-diagnostic")).toHaveCount(0);
  await cards().nth(1).locator(".block-attempt-diagnostic").scrollIntoViewIfNeeded();
  await screenshot(prefix + "-default-id-own-error", currentScenario.width, false);
  await dialog.getByText(/^一括確定を停止:/).scrollIntoViewIfNeeded();
  await screenshot(prefix + "-default-id-unrelated-rollback", currentScenario.width, false);
  await save();
  saved = (await read()).blocks;
  assert.deepEqual(saved.map(b => b.result), confirmed.map(b => b.result), "Any failed ID calculation must roll back all candidates");
  assert.ok(saved.every(b => b.evaluationState.status === "stale"));
  // A transaction rollback must not replace unrelated blocks' own error fields.
  assert.equal(saved[2].error, null); assert.equal(saved[3].error, null); assert.equal(saved[4].error, null);
  await open(); await expect(dialog.locator(".block-attempt-diagnostic")).toHaveCount(0);
  await cards().nth(1).getByLabel("計算式", { exact: true }).fill("sqrt(3)");
  await expect(dialog.locator(".block-attempt-diagnostic")).toHaveCount(0);
  await recalculate(); await expect(dialog.locator(".block-attempt-diagnostic")).toHaveCount(0); await save();
  assert.deepEqual((await read()).blocks.map(b => b.result), confirmed.map(b => b.result));
  await page.reload(); await selectPanel("notes");
  assert.deepEqual((await read()).blocks.map(b => b.result), confirmed.map(b => b.result));
  await passed(prefix + ": explicit legacy add preserves ordered reassignment within ID memo; ID failure rollback and corrected retry keep unrelated values/error fields");

  for (const theme of ["light", "dark"]) {
    await page.evaluate(theme => { const data = JSON.parse(localStorage.getItem("calculation-memo:data")); data.settings.theme = theme; localStorage.setItem("calculation-memo:data", JSON.stringify(data)); }, theme);
    await page.reload(); await selectPanel("notes"); await open();
    await page.evaluate(() => document.documentElement.style.fontSize = "200%");
    await dialog.getByRole("button", { name: "＋ 計算", exact: true }).scrollIntoViewIfNeeded();
    await expect(dialog.getByRole("button", { name: "＋ 旧変数計算", exact: true })).toBeVisible();
    await assertHorizontalFit(); await screenshot(prefix + "-default-id-" + theme + "-toolbar", currentScenario.width, false);
    await page.evaluate(() => document.documentElement.style.fontSize = "");
    await activate(dialog.getByRole("button", { name: "キャンセル", exact: true }));
  }
  await passed(prefix + ": standard/legacy add controls fit both themes with expanded text in each existing browser viewport");
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), original);
  await page.reload(); await selectPanel("notes");
}

// State/diagnostic display is derived from snapshots; this scenario separately
// asserts retained numerical results and the UI's claims about their validity.
async function exerciseCalculationDiagnostics(prefix) {
  await stage(prefix + ": calculation-state-diagnostics");
  const original = await storage();
  const title = "Synthetic state diagnostics";
  await selectPanel("notes");
  await activate(page.locator("#notes-panel").getByRole("button", { name: "＋ 新規作成", exact: true }));
  let dialog = page.getByRole("dialog");
  await activate(dialog.getByRole("button").filter({ hasText: "BLOCKS / MARKDOWN" }));
  await dialog.getByLabel("タイトル", { exact: false }).fill(title);
  const cards = () => dialog.locator(".block-editor-card.calculation");
  const expression = index => cards().nth(index).getByLabel("計算式", { exact: true });
  const state = index => cards().nth(index).locator(".block-status");
  const recalculate = async () => activate(dialog.getByRole("button", { name: "メモ全体を再計算", exact: true }));
  const add = async text => {
    await activate(dialog.getByRole("button", { name: "＋ 計算", exact: true }));
    await cards().last().getByLabel("計算式", { exact: true }).fill(text);
  };
  const reference = async (index, label, suffix) => {
    const picker = cards().nth(index).getByLabel("参照先を選んで式に挿入");
    await activate(picker); await picker.selectOption({ label });
    await expression(index).fill("@{1}" + suffix);
  };
  const save = async () => {
    await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect.poll(async () => (await storage()).notes.some(n => n.title === title)).toBe(true);
  };
  const open = async () => {
    await activate(page.locator(".note-card").filter({ hasText: title }).getByRole("button", { name: "編集", exact: true }));
    dialog = page.getByRole("dialog");
  };
  const read = async () => (await storage()).notes.find(n => n.title === title);
  const detailButton = index => cards().nth(index).getByRole("button", { name: `ブロック ${index + 1} の状態とエラー詳細`, exact: true });
  await add("3"); await add(""); await reference(1, "ブロック 1: 3", "*2");
  await add(""); await reference(2, "ブロック 2: @{1}*2", "+1"); await add("99");
  await recalculate(); await save();
  const confirmed = (await read()).blocks;
  assert.deepEqual(confirmed.map(b => b.result), [3, 6, 7, 99]);
  await open();
  await expression(0).fill("4");
  await expect(state(0)).toHaveAttribute("data-state-kind", "changed");
  await expect(state(1)).toHaveAttribute("data-state-kind", "affected");
  await expect(state(2)).toHaveAttribute("data-state-kind", "affected");
  await expect(state(3)).toHaveAttribute("data-state-kind", "normal");
  await expect(cards().nth(0).locator(".calculation-live-result")).toContainText("3");
  await expect(cards().nth(1).locator(".calculation-live-result")).toContainText("6");
  await expect(dialog.locator(".block-attempt-diagnostic")).toHaveCount(0);
  await activate(detailButton(0));
  await expect(detailButton(0)).toHaveAttribute("aria-expanded", "true");
  await expect(cards().nth(0).locator(".block-diagnostic-details")).toBeVisible();
  await assertHorizontalFit(); await screenshot(prefix + "-diagnostics-change-detail", currentScenario.width, false);
  await activate(detailButton(0));
  await expect(detailButton(0)).toHaveAttribute("aria-expanded", "false");
  await passed(prefix + ": direct edits and multistage dependents are distinct from unrelated blocks, retained old values and unexecuted numeric errors");

  // The parser can know this structure is invalid before execution, but must not
  // claim that an untried numeric calculation has already failed.
  await expression(0).fill("(");
  await expect(state(0)).toHaveAttribute("data-state-kind", "error");
  await expect(dialog.locator(".block-attempt-diagnostic")).toHaveCount(0);
  await activate(detailButton(0));
  await expect(cards().nth(0).locator(".block-diagnostic-details")).toContainText("未");
  await cards().nth(0).locator(".block-diagnostic-details h4").evaluate(element => element.scrollIntoView({ block: "center" }));
  await screenshot(prefix + "-diagnostics-structural-before", currentScenario.width, false);
  await activate(detailButton(0));
  await expression(0).fill("1/0");
  await expect(state(0)).toHaveAttribute("data-state-kind", "changed");
  await recalculate();
  await expect(state(0)).toHaveAttribute("data-state-kind", "error");
  await expect(state(1)).toHaveAttribute("data-state-kind", "blocked");
  await expect(state(2)).toHaveAttribute("data-state-kind", "blocked");
  await expect(state(3)).toHaveAttribute("data-state-kind", "normal");
  await expect(cards().nth(3).locator(".block-attempt-diagnostic")).toHaveCount(0);
  await expect(dialog.getByText(/^一括確定を停止:/)).toHaveCount(1);
  await activate(detailButton(1));
  await expect(cards().nth(1).locator(".block-diagnostic-details")).toBeVisible();
  await cards().nth(1).locator(".block-diagnostic-details h4").evaluate(element => element.scrollIntoView({ block: "center" }));
  await screenshot(prefix + "-diagnostics-blocked-detail", currentScenario.width, false);
  await activate(cards().nth(1).locator(".block-diagnostic-details").getByRole("button", { name: /^ブロック 1:.*へ移動$/ }).first());
  await expect(cards().nth(0)).toBeFocused();
  await activate(detailButton(1));
  await activate(dialog.getByText("依存関係をMermaidで取り出す", { exact: true }));
  const mermaid = dialog.getByLabel("Mermaid依存関係図", { exact: true });
  await expect(mermaid).toHaveAttribute("readonly", "");
  const graphText = await mermaid.inputValue();
  assert.ok(graphText.startsWith("flowchart TD\n"));
  assert.ok(graphText.includes("classDef") && graphText.includes("-->"));
  const rawBeforeExport = await read();
  await activate(dialog.getByRole("button", { name: "Mermaid文字列をコピー", exact: true }));
  assert.deepEqual(await read(), rawBeforeExport, "Export/copy must not commit or recalculate the draft");
  await mermaid.scrollIntoViewIfNeeded();
  await screenshot(prefix + "-diagnostics-mermaid", currentScenario.width, false);
  await activate(dialog.getByText("依存関係をMermaidで取り出す", { exact: true }));
  await passed(prefix + ": static syntax errors are distinguished from actual numeric failure and downstream blockage without unrelated error propagation");

  await save(); const failed = (await read()).blocks;
  assert.deepEqual(failed.map(b => [b.result, b.resultText, b.error]), confirmed.map(b => [b.result, b.resultText, b.error]));
  await page.reload(); await selectPanel("notes"); await open();
  await expect(dialog.locator(".block-attempt-diagnostic")).toHaveCount(0);
  await expect(state(0)).toHaveAttribute("data-state-kind", "unknown");
  await expect(state(3)).toHaveAttribute("data-state-kind", "unknown");
  await activate(detailButton(0));
  await expect(cards().nth(0).locator(".block-diagnostic-details")).toContainText("不明");
  await activate(detailButton(0));
  await expression(0).fill("4"); await recalculate();
  for (let index = 0; index < 4; index++) await expect(state(index)).toHaveAttribute("data-state-kind", "normal");
  await expect(dialog.getByText(/^一括確定を停止:/)).toHaveCount(0);
  await save(); assert.deepEqual((await read()).blocks.map(b => b.result), [4, 8, 9, 99]);
  await passed(prefix + ": failed recalculation preserves every saved result; reload reports missing change evidence, and successful correction clears pending state");

  await open();
  // Reordering only ID calculations does not change reference meaning or warn
  // an unrelated source. The previous/next graph comparison is exercised here.
  await activate(cards().nth(3).getByRole("button", { name: "計算ブロックを上へ移動", exact: true }));
  for (let index = 0; index < 4; index++) await expect(state(index)).toHaveAttribute("data-state-kind", "normal");
  await activate(cards().nth(2).getByRole("button", { name: "計算ブロックを下へ移動", exact: true }));
  // Independent structural causes must both remain visible, rather than being
  // folded into the transaction's first-error summary.
  await expression(0).fill("("); await expression(3).fill("@{127}");
  await expect(state(0)).toHaveAttribute("data-state-kind", "error");
  await expect(state(3)).toHaveAttribute("data-state-kind", "error");
  await activate(detailButton(3));
  await expect(cards().nth(3).locator(".block-diagnostic-details")).toContainText("参照先");
  await expect(dialog.locator(".block-attempt-diagnostic")).toHaveCount(0);
  await cards().nth(3).locator(".block-diagnostic-details h4").evaluate(element => element.scrollIntoView({ block: "center" }));
  await screenshot(prefix + "-diagnostics-independent-causes", currentScenario.width, false);
  await activate(dialog.getByRole("button", { name: "キャンセル", exact: true }));
  assert.deepEqual((await read()).blocks.map(b => b.result), [4, 8, 9, 99]);
  await passed(prefix + ": ID-only reorder does not invent impact; independent parser and missing-reference causes remain separately inspectable without committing edits");

  for (const theme of ["light", "dark"]) {
    await page.getByLabel("テーマ", { exact: true }).selectOption(theme);
    await expect.poll(async () => (await storage()).settings.theme).toBe(theme);
    await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
    await open(); await expression(0).fill("5");
    await activate(detailButton(0));
    await page.evaluate(() => document.documentElement.style.fontSize = "200%");
    await detailButton(0).scrollIntoViewIfNeeded();
    await expect(detailButton(0)).toBeInViewport();
    const size = await detailButton(0).boundingBox();
    assert.ok(size && size.height >= 44 && size.width >= 44, "State detail i control retains accessible touch size");
    await assertHorizontalFit();
    await screenshot(prefix + "-diagnostics-" + theme + "-enlarged", currentScenario.width, false);
    await page.evaluate(() => document.documentElement.style.fontSize = "");
    await activate(dialog.getByRole("button", { name: "キャンセル", exact: true }));
  }
  await passed(prefix + ": state labels and accessible detail controls fit both enlarged themes across each browser viewport");
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), original);
  await page.reload(); await selectPanel("notes");
}

async function exerciseDependencyGraphNavigation(prefix) {
  await stage(prefix + ": dependency-graph-navigation");
  const original = await storage();
  const ids = ["graph-source:one", "graph-source:two", "graph-middle", "graph-end", "graph-unrelated", "graph-legacy-source", "graph-legacy-use"];
  const calculation = (id, expression, references = []) => ({
    id, type: "calculation", expression, displayExpression: expression, result: null, resultText: "", error: null,
    evaluationMode: "block-references", references: { version: 1, entries: references.map((blockId, index) => ({ slot: index + 1, blockId })) },
  });
  const note = {
    id: "graph-navigation-note", type: "plain-calculation", title: "Synthetic graph navigation",
    content: "Synthetic graph navigation", createdAt: "2026-10-20T00:00:00Z", updatedAt: "2026-10-20T00:00:00Z",
    calculationPolicy: { version: 1, mode: "manual" },
    blocks: [
      calculation(ids[0], "3"), calculation(ids[1], "3"),
      calculation(ids[2], "@{1}*2", [ids[0]]), calculation(ids[3], "@{1}+1", [ids[2]]),
      calculation(ids[4], "99"),
      { ...calculation(ids[5], "x=2"), evaluationMode: "note-variables", references: undefined },
      { ...calculation(ids[6], "x*2"), evaluationMode: "note-variables", references: undefined },
      { id: "graph-text-only", type: "text", content: "Not a calculation node" },
    ],
  };
  const seed = async value => {
    await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), { ...original, notes: [value] });
    await page.reload(); await selectPanel("notes");
  };
  await seed(note);
  let dialog;
  const open = async title => {
    await activate(page.locator(".note-card").filter({ hasText: title || note.title }).getByRole("button", { name: "編集", exact: true }));
    dialog = page.getByRole("dialog");
  };
  const cards = () => dialog.locator(".block-editor-card.calculation");
  const card = id => dialog.locator(`.block-editor-card[data-block-id=${JSON.stringify(id)}]`);
  const panel = () => dialog.getByRole("region", { name: "依存関係図パネル", exact: true });
  const graphToggle = () => dialog.getByText("依存関係の図を開く", { exact: true });
  const nodes = () => panel().locator('svg g.node[role="button"]');
  const node = id => panel().locator(`svg g.node[role="button"][data-block-id=${JSON.stringify(id)}]`);
  const source = () => dialog.getByLabel("Mermaid依存関係図", { exact: true });
  const exportToggle = () => dialog.getByText("依存関係をMermaidで取り出す", { exact: true });
  const detailButton = (scope, number) => scope.getByRole("button", { name: `ブロック ${number} の状態とエラー詳細`, exact: true });
  const snapshot = async () => ({
    stored: await storage(),
    cards: await cards().evaluateAll(elements => elements.map(element => ({
      id: element.getAttribute("data-block-id"),
      expression: element.querySelector("input.code-input").value,
      result: element.querySelector(".calculation-live-result").textContent,
      state: element.querySelector(".block-status").getAttribute("data-state-kind"),
      diagnostics: [...element.querySelectorAll(".block-attempt-diagnostic")].map(item => item.textContent),
    }))),
  });
  const assertNodeIds = async expected => {
    await expect(nodes()).toHaveCount(expected.length);
    assert.deepEqual((await nodes().evaluateAll(elements => elements.map(element => element.getAttribute("data-block-id")))).sort(), [...expected].sort());
  };
  const assertLocated = async id => {
    await expect(card(id)).toBeFocused();
    await expect(card(id)).toHaveClass(/block-graph-selected/);
    await expect(card(id).getByLabel("計算式", { exact: true })).not.toBeFocused();
    await expect(dialog.locator(".block-graph-selected")).toHaveCount(1);
    let geometry;
    // Do not scroll in the test: the app's navigation must expose its destination
    // after the selected-details layout change, not merely focus an offscreen card.
    try {
      await expect.poll(async () => {
        geometry = await card(id).locator(".block-graph-location").evaluate(element => {
          const rect = value => {
            const { left, right, top, bottom, width, height } = value.getBoundingClientRect();
            return { left, right, top, bottom, width, height };
          };
          const target = rect(element), content = rect(element.closest(".modal-content"));
          const header = rect(element.closest('[role="dialog"]').querySelector(".modal-header"));
          const hit = document.elementFromPoint((target.left + target.right) / 2, (target.top + target.bottom) / 2);
          return {
            target, content, header,
            visible: target.left >= Math.max(0, content.left) - 1 && target.right <= Math.min(innerWidth, content.right) + 1
              && target.top >= Math.max(0, content.top, header.bottom) - 1 && target.bottom <= Math.min(innerHeight, content.bottom) + 1,
            hit: hit === element || element.contains(hit),
          };
        });
        return geometry.visible && geometry.hit;
      }, { message: "The selected card's navigation/edit controls must be visible and unobstructed inside the modal" }).toBe(true);
    } finally {
      activeScenarioRecord.graphSelectionGeometry ||= [];
      activeScenarioRecord.graphSelectionGeometry.push({ id, ...geometry });
    }
  };
  const selectNode = async id => {
    await activate(node(id));
    await assertLocated(id);
    await expect(panel().locator(".dependency-graph-selection")).toContainText(`ID: ${id}`);
  };
  const assertSourceAndSvg = async expectedIds => {
    const text = await source().inputValue();
    const encodedId = id => "block_" + Array.from({ length: id.length }, (_, index) => id.charCodeAt(index).toString(16).padStart(4, "0")).join("");
    for (const id of expectedIds) {
      const line = text.split("\n").find(value => value.startsWith(`  ${encodedId(id)}["`));
      assert.ok(line, "Source includes the exact ID-backed node: " + id);
      const encodedLabel = line.slice(line.indexOf('["') + 2, -2);
      const expected = encodedLabel.replace(/#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))).replace(/\s+/g, " ").trim();
      await expect.poll(async () => (await node(id).textContent()).replace(/\s+/g, " ").trim()).toBe(expected);
      const classLine = text.split("\n").find(value => value.startsWith(`  class ${encodedId(id)} `));
      assert.ok(classLine, "Source includes a state class for " + id);
      const stateClasses = classLine.slice(classLine.lastIndexOf(" ") + 1, -1).split(",");
      const svgClasses = (await node(id).getAttribute("class")).split(/\s+/);
      for (const stateClass of stateClasses) assert.ok(svgClasses.includes(stateClass), "SVG and source state agree for " + id);
    }
    assert.equal(await panel().locator("svg .flowchart-link").count(), text.split("\n").filter(line => / -->| -\.->/.test(line)).length, "SVG and Mermaid have the same dependency edge count");
    await expect(panel().locator("svg")).toContainText("ID参照");
    await expect(panel().locator("svg")).toContainText("旧変数候補");
    const dashedEdges = panel().locator("svg .flowchart-link.edge-pattern-dotted");
    assert.equal(await dashedEdges.count(), text.split("\n").filter(line => line.includes(" -.->")).length, "Every uncertain edge retains its dotted distinction");
    for (const dash of await dashedEdges.evaluateAll(elements => elements.map(element => getComputedStyle(element).strokeDasharray))) {
      assert.ok(dash.split(/[ ,]+/).some(value => parseFloat(value) > 0), "Uncertain edge is actually dashed after sanitization, not only class-named: " + dash);
    }
    // Mermaid also adds its default "solid" class to dotted paths; exclude the
    // more-specific patterns rather than mistaking a legacy edge for an ID edge.
    const solidEdges = panel().locator("svg .flowchart-link.edge-pattern-solid:not(.edge-pattern-dotted):not(.edge-pattern-dashed)");
    assert.equal(await solidEdges.count(), text.split("\n").filter(line => line.includes(" -->")).length);
    for (const dash of await solidEdges.evaluateAll(elements => elements.map(element => getComputedStyle(element).strokeDasharray))) {
      assert.ok(dash === "none" || dash.split(/[ ,]+/).every(value => parseFloat(value) === 0), "Definite ID edge remains visually solid: " + dash);
    }
    return text;
  };
  const copySource = async () => {
    // A test clipboard sink verifies exact payload, not OS/iOS clipboard access.
    await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {
      configurable: true, value: { writeText: async text => { window.__graphCopiedText = text; } },
    }));
    await activate(dialog.getByRole("button", { name: "Mermaid文字列をコピー", exact: true }));
    assert.equal(await page.evaluate(() => window.__graphCopiedText), await source().inputValue());
    await expect(dialog.getByText("Mermaid文字列をコピーしました。", { exact: true })).toBeVisible();
  };

  await open();
  await activate(dialog.getByRole("button", { name: "メモ全体を再計算", exact: true }));
  await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect.poll(async () => (await storage()).notes[0].blocks.filter(block => block.type === "calculation").map(block => block.result)).toEqual([3, 3, 6, 7, 99, 2, 4]);
  const storedBaseline = await storage();
  await open();
  await page.evaluate(() => {
    window.__graphStorageWrites = [];
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === localStorage) window.__graphStorageWrites.push(key);
      return originalSetItem.call(this, key, value);
    };
    window.__restoreGraphStorage = () => { Storage.prototype.setItem = originalSetItem; };
  });
  const beforeOpen = await snapshot();
  await activate(graphToggle()); await assertNodeIds(ids);
  assert.equal(await node(ids[0]).textContent(), await node(ids[1]).textContent(), "Duplicate expressions have the same visual label");
  await expect(node(ids[0])).toHaveAttribute("aria-label", `ブロック 1: 3（ID: ${ids[0]}）へ移動`);
  await expect(node(ids[1])).toHaveAttribute("aria-label", `ブロック 2: 3（ID: ${ids[1]}）へ移動`);
  await selectNode(ids[1]);
  await node(ids[0]).press("Enter"); await assertLocated(ids[0]);
  await node(ids[1]).press("Space"); await assertLocated(ids[1]);
  assert.deepEqual(await snapshot(), beforeOpen, "Open, same-label selection, Enter and Space cannot calculate or persist");
  await screenshot(prefix + "-graph-selected-card", currentScenario.width, false);
  await activate(card(ids[1]).getByRole("button", { name: "選択ブロックの計算式を編集", exact: true }));
  await expect(card(ids[1]).getByLabel("計算式", { exact: true })).toBeFocused();

  await card(ids[0]).getByLabel("計算式", { exact: true }).fill("4");
  await expect(card(ids[0]).locator(".block-status")).toHaveAttribute("data-state-kind", "changed");
  await expect(card(ids[2]).locator(".block-status")).toHaveAttribute("data-state-kind", "affected");
  await expect(card(ids[3]).locator(".block-status")).toHaveAttribute("data-state-kind", "affected");
  const beforeNavigation = await snapshot();
  await activate(panel().getByRole("button", { name: "図を拡大", exact: true }));
  await expect(panel().locator(".dependency-graph-tools").filter({ has: page.getByRole("button", { name: "図を拡大", exact: true }) })).toContainText("125%");
  await activate(panel().getByRole("button", { name: "図を縮小", exact: true }));
  await expect(panel().locator(".dependency-graph-tools").filter({ has: page.getByRole("button", { name: "図を拡大", exact: true }) })).toContainText("100%");
  await activate(graphToggle()); await expect(panel()).toHaveCount(0);
  await activate(graphToggle()); await assertNodeIds(ids);
  await selectNode(ids[3]); await activate(detailButton(panel(), 4));
  await expect(panel().locator(".block-diagnostic-details")).toContainText("変更の影響");
  await activate(exportToggle()); await expect(source()).toHaveAttribute("readonly", "");
  await assertSourceAndSvg(ids); await copySource();
  assert.deepEqual(await snapshot(), beforeNavigation, "Graph open/close, zoom, node/detail selection and export cannot calculate, change validity or save");
  assert.deepEqual(await page.evaluate(() => window.__graphStorageWrites), [], "Graph operations must not write even an unchanged storage payload");
  await activate(exportToggle());
  await passed(prefix + ": real SVG maps duplicate labels to raw IDs; mouse/touch and keyboard selection focus cards, explicit edit alone focuses input, and graph operations leave results/history/storage untouched");

  await card(ids[0]).getByLabel("計算式", { exact: true }).fill("1/0");
  await activate(dialog.getByRole("button", { name: "メモ全体を再計算", exact: true }));
  await expect(card(ids[0]).locator(".block-status")).toHaveAttribute("data-state-kind", "error");
  await expect(card(ids[3]).locator(".block-status")).toHaveAttribute("data-state-kind", "blocked");
  await expect(card(ids[4]).locator(".block-status")).toHaveAttribute("data-state-kind", "normal");
  const failedSnapshot = await snapshot();
  await selectNode(ids[3]);
  await expect(panel().locator(".block-status")).toHaveAttribute("data-state-kind", "blocked");
  if (await detailButton(panel(), 4).getAttribute("aria-expanded") !== "true") await activate(detailButton(panel(), 4));
  await activate(detailButton(card(ids[3]), 4));
  assert.equal(await panel().locator(".block-diagnostic-details").textContent(), await card(ids[3]).locator(".block-diagnostic-details").textContent(), "Graph selection reuses the complete existing card diagnosis");
  await activate(exportToggle()); await assertSourceAndSvg(ids); await copySource(); await activate(exportToggle());
  await panel().locator(".block-diagnostic-details h4").scrollIntoViewIfNeeded();
  await screenshot(prefix + "-graph-error-detail", currentScenario.width, false);
  await activate(panel().locator(".block-diagnostic-details").getByRole("button", { name: "ブロック 1: 1/0へ移動", exact: true }).first());
  await assertLocated(ids[0]);
  assert.deepEqual(await snapshot(), failedSnapshot, "Error detail/source navigation cannot retry calculations or change retained results");
  assert.deepEqual(await storage(), storedBaseline, "Failed draft and all graph actions remain unsaved");
  await activate(dialog.getByRole("button", { name: "キャンセル", exact: true }));

  await open(); await activate(graphToggle()); await assertNodeIds(ids); await selectNode(ids[1]);
  await activate(card(ids[1]).getByRole("button", { name: "計算ブロックを上へ移動", exact: true }));
  await expect(cards().first()).toHaveAttribute("data-block-id", ids[1]);
  await assertNodeIds(ids); await selectNode(ids[1]);
  await expect(node(ids[1])).toHaveAttribute("aria-label", `ブロック 1: 3（ID: ${ids[1]}）へ移動`);
  await expect(panel().locator(".dependency-graph-selection")).toContainText("選択中: ブロック 1");
  await activate(card(ids[1]).getByRole("button", { name: "計算ブロックを削除", exact: true }));
  await assertNodeIds(ids.filter(id => id !== ids[1]));
  await expect(panel().getByText("選択したブロックは削除されています。", { exact: true })).toBeVisible();
  await expect(panel().locator(".dependency-graph-selection")).toHaveCount(0);
  await expect(dialog.locator(".block-graph-selected")).toHaveCount(0);
  await activate(panel().getByRole("button", { name: "変更前後・試算", exact: true }));
  const deletedRow = panel().locator(`[data-comparison-block-id=${JSON.stringify(ids[1])}]`);
  await expect(deletedRow).toContainText("削除済みのため移動・編集できません。");
  await expect(deletedRow.getByRole("button")).toHaveCount(0);
  await activate(node(ids[1]));
  await expect(dialog.locator(".block-graph-selected")).toHaveCount(0);
  await expect(panel()).toContainText("対象ブロックは削除されています");
  await activate(panel().getByRole("button", { name: "現在の依存関係", exact: true }));
  await selectNode(ids[0]); await expect(card(ids[0]).getByLabel("計算式", { exact: true })).toHaveValue("3");
  await activate(dialog.getByRole("button", { name: "キャンセル", exact: true }));
  assert.deepEqual(await storage(), storedBaseline);
  assert.deepEqual(await page.evaluate(() => window.__graphStorageWrites), []);
  await page.evaluate(() => window.__restoreGraphStorage());
  await passed(prefix + ": raw-ID selection survives same-label reorder and selected-node deletion fails safely without selecting another block or saving the draft");

  for (const theme of ["light", "dark"]) {
    await page.getByLabel("テーマ", { exact: true }).selectOption(theme);
    await expect.poll(async () => (await storage()).settings.theme).toBe(theme);
    await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
    await open(); await page.evaluate(() => document.documentElement.style.fontSize = "200%");
    await activate(graphToggle()); await assertNodeIds(ids);
    await expect(panel().getByRole("button", { name: "図を拡大", exact: true })).toBeVisible();
    for (const name of ["図を縮小", "図を拡大"]) {
      const size = await panel().getByRole("button", { name, exact: true }).boundingBox();
      assert.ok(size && size.width >= 44 && size.height >= 44, "Graph zoom retains 44px touch targets");
    }
    const scroll = panel().getByLabel("図のスクロール領域", { exact: true });
    await scroll.scrollIntoViewIfNeeded();
    const bounds = await scroll.boundingBox();
    assert.ok(bounds && bounds.width <= currentScenario.width && bounds.height <= currentScenario.height * .65 + 2, "Large diagram is bounded by its own scroll viewport");
    await scroll.evaluate(element => { element.scrollLeft = element.scrollWidth; element.scrollTop = element.scrollHeight; });
    await assertHorizontalFit();
    await scroll.evaluate(element => { element.scrollLeft = 0; element.scrollTop = 0; });
    await screenshot(prefix + "-graph-" + theme + "-enlarged", currentScenario.width, false);
    await selectNode(ids[2]);
    await screenshot(prefix + "-graph-" + theme + "-enlarged-selection", currentScenario.width, false);
    await activate(detailButton(panel(), 3));
    await expect(panel().locator(".block-diagnostic-details")).toBeVisible();
    await assertHorizontalFit();
    await page.evaluate(() => document.documentElement.style.fontSize = "");
    await activate(dialog.getByRole("button", { name: "キャンセル", exact: true }));
  }
  await passed(prefix + ": graph, bounded scrolling, labels, zoom and selected diagnostics fit both themes at 200% root text size in each configured viewport");

  await stage(prefix + ": dependency-graph-limit-fallback");
  // 24-node DAG has 276 definite edges: valid analysis, beyond the 256-edge
  // drawing budget. This is a deterministic fallback, not a network failure.
  const denseIds = Array.from({ length: 24 }, (_, index) => `dense-graph-${index}`);
  const dense = { ...note, id: "dense-graph-note", title: "Synthetic graph drawing limit",
    blocks: denseIds.map((id, index) => calculation(id, index ? Array.from({ length: index }, (_, slot) => `@{${slot + 1}}`).join("+") : "1", denseIds.slice(0, index))) };
  await seed(dense); await open(dense.title);
  const beforeFallback = await snapshot();
  await activate(graphToggle());
  await expect(panel()).toContainText("図の表示上限");
  await expect(panel().locator("svg")).toHaveCount(0);
  await activate(panel().getByText("ブロック一覧から選ぶ", { exact: true }));
  await expect(panel().locator(".dependency-graph-list button")).toHaveCount(24);
  await activate(panel().locator(".dependency-graph-list button").last());
  await assertLocated(denseIds[23]);
  await activate(exportToggle()); await expect(source()).toHaveAttribute("readonly", "");
  assert.equal((await source().inputValue()).split("\n").filter(line => line.includes(" -->")).length, 276);
  await copySource();
  await activate(panel().getByRole("button", { name: "変更前後・試算", exact: true }));
  await expect(panel()).toContainText("図の表示上限");
  await expect(panel().locator("svg")).toHaveCount(0);
  await expect(panel().locator("[data-comparison-block-id]")).toHaveCount(24);
  assert.deepEqual(await snapshot(), beforeFallback, "Drawing fallback/list/copy cannot evaluate or save an oversized graph");
  await panel().getByText(/図の表示上限/).scrollIntoViewIfNeeded();
  await assertHorizontalFit(); await screenshot(prefix + "-graph-limit-fallback", currentScenario.width, false);
  await activate(dialog.getByRole("button", { name: "キャンセル", exact: true }));
  await passed(prefix + ": graph drawing limit retains accessible block-list navigation and exact Mermaid copy without numerical or persistence side effects");
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), original);
  await page.reload(); await selectPanel("notes");
}

async function exerciseCalculationTrials(prefix) {
  await stage(prefix + ": calculation-trial-preview");
  const original = await storage();
  const calculation = (id, expression, references = []) => ({
    id, type: "calculation", expression, displayExpression: expression, result: null, resultText: "", error: null,
    evaluationMode: "block-references", references: { version: 1, entries: references.map((blockId, index) => ({ slot: index + 1, blockId })) },
    syntheticExtra: { preserved: [id, 42] },
  });
  const note = {
    id: "trial-preview-note", type: "plain-calculation", title: "Synthetic trial preview", content: "Synthetic trial preview",
    createdAt: "2026-10-20T00:00:00Z", updatedAt: "2026-10-20T00:00:00Z", calculationPolicy: { version: 1, mode: "manual" },
    blocks: [calculation("a", "100"), calculation("b", "@{1}+50", ["a"]), calculation("c", "@{1}*2", ["b"]),
      calculation("u", "99"), calculation("tiny", "sqrt(2)"),
      { ...calculation("legacy", "x=2"), evaluationMode: "note-variables", references: undefined }, calculation("same", "@{1}*0", ["a"])],
  };
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), { ...original, notes: [note] });
  await page.reload(); await selectPanel("notes");
  let dialog;
  const open = async () => {
    await activate(page.locator(".note-card").filter({ hasText: note.title }).getByRole("button", { name: "編集", exact: true }));
    dialog = page.getByRole("dialog");
  };
  const card = id => dialog.locator(`.block-editor-card[data-block-id=${JSON.stringify(id)}]`);
  const input = id => card(id).getByLabel("計算式", { exact: true });
  const panel = () => dialog.getByRole("region", { name: "試算・差分プレビュー", exact: true });
  const row = id => panel().locator(`[data-trial-block-id=${JSON.stringify(id)}]`);
  const graph = () => dialog.getByRole("region", { name: "依存関係図パネル", exact: true });
  const graphNode = id => graph().locator(`svg g.node[data-block-id=${JSON.stringify(id)}]`);
  const comparisonRow = id => graph().locator(`[data-comparison-block-id=${JSON.stringify(id)}]`);
  const openComparison = async () => {
    await activate(dialog.getByText("依存関係の図を開く", { exact: true }));
    await expect(dialog.locator(".dependency-graph-panel")).toHaveAttribute("open", "");
    // Initial Mermaid insertion can move the touch target. Even an empty current
    // graph has an SVG; wait for that render before switching to the comparison.
    await expect(graph().locator(".dependency-graph-svg > svg")).toHaveCount(1);
    await expect(graph()).not.toContainText("図を準備しています…");
    const comparisonButton = graph().getByRole("button", { name: "変更前後・試算", exact: true });
    await activate(comparisonButton);
    await expect(comparisonButton).toHaveAttribute("aria-pressed", "true");
    await expect(graphNode("a")).toBeVisible();
  };
  const trial = async () => {
    await activate(dialog.getByRole("button", { name: "試算する", exact: true }));
    await expect(panel()).toContainText("試算は未反映です");
  };
  const apply = () => panel().getByRole("button", { name: "結果を反映", exact: true });
  const save = async () => {
    await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
    await expect(page.getByRole("dialog")).toHaveCount(0);
  };
  const read = async () => (await storage()).notes.find(value => value.id === note.id);
  const visibleResults = () => dialog.locator(".block-editor-card.calculation .calculation-live-result").allTextContents();
  await open();
  await activate(dialog.getByRole("button", { name: "メモ全体を再計算", exact: true }));
  await save();
  await expect.poll(async () => (await read()).blocks.map(block => block.result)).toEqual([100, 150, 300, 99, Math.sqrt(2), 2, 0]);
  const confirmed = await read();
  await open(); await input("a").fill("120"); await input("tiny").fill("sqrt(2)+0.00000000000001");
  const held = await visibleResults();
  const storedBefore = await storage();
  await page.evaluate(() => {
    const originalSet = Storage.prototype.setItem;
    window.__trialOriginalSetItem = originalSet;
    window.__trialStorageWrites = 0;
    Storage.prototype.setItem = function(key, value) { if (key === "calculation-memo:data") window.__trialStorageWrites++; return originalSet.call(this, key, value); };
  });
  await trial();
  assert.deepEqual(await visibleResults(), held, "Trial must not change retained draft results");
  assert.deepEqual(await storage(), storedBefore, "Trial must not modify persistent data");
  assert.equal(await page.evaluate(() => window.__trialStorageWrites), 0, "Trial must not even invoke the data save write");
  await expect(row("a")).toContainText("+20"); await expect(row("b")).toContainText("+20"); await expect(row("c")).toContainText("+40");
  await expect(row("u")).toContainText("0（内部値が同じ）");
  await expect(row("same")).toContainText("0（内部値が同じ）");
  await expect(row("same").locator(".block-status")).toHaveAttribute("data-state-kind", "affected");
  await expect(row("a").locator(".block-status")).toHaveAttribute("data-state-kind", "changed");
  await expect(row("b").locator(".block-status")).toHaveAttribute("data-state-kind", "affected");
  await expect(row("c").locator(".block-status")).toHaveAttribute("data-state-kind", "affected");
  await expect(row("u").locator(".block-status")).toHaveAttribute("data-state-kind", "normal");
  const tinyDelta = (Math.sqrt(2) + 0.00000000000001) - Math.sqrt(2);
  assert.ok(tinyDelta > 0);
  await expect(row("tiny")).toContainText("+" + String(tinyDelta));
  await expect(row("tiny")).toContainText(String(Math.sqrt(2) + 0.00000000000001));
  await expect(apply()).toBeEnabled();
  await row("a").scrollIntoViewIfNeeded();
  await screenshot(prefix + "-trial-success", currentScenario.width, false);
  await passed(prefix + ": trial preserves held results and makes zero storage writes; internal-value deltas and direct/affected/unrelated states stay distinct");

  await openComparison();
  for (const id of ["a", "b", "c"]) await expect(comparisonRow(id)).toContainText("数値変化あり");
  await expect(comparisonRow("same")).toContainText("数値変化なし");
  await expect(comparisonRow("same")).toContainText("変更の影響対象");
  await expect(comparisonRow("u")).toContainText("依存関係上の影響なし");
  await expect(comparisonRow("b")).toContainText("170");
  await expect(comparisonRow("c")).toContainText("340");
  await expect(graph().locator("[data-comparison-trial]")).toHaveAttribute("data-comparison-trial", "valid");
  await activate(graph().getByText("比較図をMermaidで取り出す", { exact: true }));
  const comparisonSource = graph().getByLabel("Mermaid変更比較図", { exact: true });
  await expect(comparisonSource).toHaveAttribute("readonly", "");
  await page.evaluate(() => { window.__comparisonCopied = ""; Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async text => { window.__comparisonCopied = text; } } }); });
  await activate(graph().getByRole("button", { name: "Mermaid文字列をコピー", exact: true }));
  assert.equal(await page.evaluate(() => window.__comparisonCopied), await comparisonSource.inputValue());
  const encodedId = id => "block_" + Array.from({ length: id.length }, (_, index) => id.charCodeAt(index).toString(16).padStart(4, "0")).join("");
  for (const id of ["a", "b", "c", "u", "same"]) {
    const line = (await comparisonSource.inputValue()).split("\n").find(value => value.startsWith(`  ${encodedId(id)}["`));
    assert.ok(line, "Comparison export preserves the stable ID " + id);
    const label = line.slice(line.indexOf('["') + 2, -2).replace(/#(\d+);/g, (_, code) => String.fromCodePoint(Number(code))).replace(/\s+/g, " ").trim();
    await expect.poll(async () => (await graphNode(id).textContent()).replace(/\s+/g, " ").trim()).toBe(label);
  }
  await activate(graphNode("c"));
  await expect(card("c")).toBeFocused();
  await expect(card("c")).toHaveClass(/block-graph-selected/);
  await expect(input("c")).not.toBeFocused();
  assert.deepEqual(await visibleResults(), held, "Comparison selection cannot apply the trial");
  assert.deepEqual(await storage(), storedBefore);
  assert.equal(await page.evaluate(() => window.__trialStorageWrites), 0);
  await graph().locator(".dependency-graph-scroll").scrollIntoViewIfNeeded();
  await screenshot(prefix + "-graph-trial-comparison", currentScenario.width, false);
  await passed(prefix + ": graph trial comparison distinguishes direct/indirect influence, unchanged dependent value and unrelated block without applying or saving");

  await activate(row("b").getByRole("button", { name: "ブロック 2 の状態とエラー詳細", exact: true }));
  await expect(row("b").locator(".block-diagnostic-details")).toContainText("未反映");
  await activate(row("b").locator(".block-diagnostic-details").getByRole("button", { name: /^ブロック 1:.*へ移動$/ }).first());
  await expect(card("a")).toBeFocused();
  await expect(card("a")).toHaveClass(/block-graph-selected/);
  await input("a").fill("121");
  await expect(panel()).toContainText("失効"); await expect(apply()).toBeDisabled();
  await expect(graph().locator("[data-comparison-trial]")).toHaveAttribute("data-comparison-trial", "none");
  await expect(comparisonRow("a")).not.toContainText("数値変化あり");
  await expect(comparisonRow("same")).not.toContainText("数値変化なし");
  // Editing edges compares the same stable IDs against the original baseline.
  await input("b").fill("50");
  const picker = card("u").getByLabel("参照先を選んで式に挿入");
  await activate(picker); await picker.selectOption("a");
  await input("u").fill("@{1}");
  await expect(graph()).toContainText("＋追加 1件、−削除 1件。");
  await expect(graphNode("a")).toHaveCount(1);
  await expect(graphNode("b")).toHaveCount(1);
  const edgeSource = await comparisonSource.inputValue();
  assert.ok(edgeSource.includes(`  ${encodedId("a")} ==>`), "Added dependency uses a heavy arrow, not color alone");
  assert.ok(edgeSource.split("\n").some(line => line.startsWith(`  ${encodedId("a")} -.->`) && line.endsWith(encodedId("b"))), "Removed dependency retains its old endpoints and a dashed arrow");
  await expect(graph().locator("svg")).toContainText("＋追加");
  await expect(graph().locator("svg")).toContainText("−削除");
  await expect(graph().locator("svg .flowchart-link.edge-thickness-thick")).toHaveCSS("stroke-width", "4px");
  assert.equal(await graph().locator("svg .flowchart-link").count(), edgeSource.split("\n").filter(line => / -->| -\.->| ==>/.test(line)).length, "Comparison SVG and export have the same union edges");
  assert.deepEqual(await visibleResults(), held);
  assert.deepEqual(await storage(), storedBefore);
  await input("b").fill("@{1}+50"); await input("u").fill("99");
  await input("a").fill("120"); await trial();
  await expect(comparisonRow("b")).toContainText("数値変化あり");
  await passed(prefix + ": graph edge addition/removal uses stable IDs and invalidated trial numbers disappear until an explicit new trial");
  await activate(card("u").getByRole("button", { name: "計算ブロックを上へ移動", exact: true }));
  await expect(apply()).toBeDisabled();
  await activate(card("u").getByRole("button", { name: "計算ブロックを下へ移動", exact: true })); await trial();
  await activate(dialog.getByRole("button", { name: "＋ 文章", exact: true }));
  await expect(apply()).toBeDisabled();
  await activate(dialog.locator(".block-editor-card.text").getByRole("button", { name: "文章ブロックを削除", exact: true }));
  await expect(apply()).toBeDisabled(); await trial();
  assert.deepEqual(await visibleResults(), held);
  assert.equal(await page.evaluate(() => window.__trialStorageWrites), 0);
  await activate(apply());
  await expect(panel()).toHaveCount(0);
  await expect(dialog.getByRole("button", { name: "試算する", exact: true })).toBeFocused();
  await expect(card("a").locator(".calculation-live-result")).toContainText("120");
  await expect(card("b").locator(".calculation-live-result")).toContainText("170");
  await expect(card("c").locator(".calculation-live-result")).toContainText("340");
  assert.deepEqual(await storage(), storedBefore, "Explicit result apply affects only the editor draft until Save");
  assert.equal(await page.evaluate(() => window.__trialStorageWrites), 0);
  await save();
  await expect.poll(async () => (await read()).blocks[0].result).toBe(120);
  const saved = await read();
  assert.deepEqual(saved.blocks.map(block => block.result), [120, 170, 340, 99, Math.sqrt(2) + 0.00000000000001, 2, 0]);
  assert.deepEqual(saved.blocks.map(block => block.syntheticExtra), confirmed.blocks.map(block => block.syntheticExtra));
  assert.ok(await page.evaluate(() => window.__trialStorageWrites) > 0, "The separate Save operation writes data");
  await page.evaluate(() => { Storage.prototype.setItem = window.__trialOriginalSetItem; delete window.__trialOriginalSetItem; });
  await page.reload(); await selectPanel("notes"); await open();
  await expect(panel()).toHaveCount(0);
  assert.deepEqual((await read()).blocks, saved.blocks);
  await passed(prefix + ": edit/reorder/add/delete invalidate trial; shared i navigation is safe; explicit apply and later save preserve precision/extras and reload discards trial state");

  // A failed legacy phase still runs its remaining scope statements, but prevents
  // all ID numeric attempts. A separate ID failure must not become a success.
  await input("legacy").fill("x=1/0"); const beforeFailure = await visibleResults();
  await trial(); await expect(apply()).toBeDisabled();
  await expect(row("legacy")).toContainText("試算失敗");
  for (const id of ["a", "b", "c", "u", "tiny", "same"]) await expect(row(id)).toContainText("数値評価は未試行");
  assert.deepEqual(await visibleResults(), beforeFailure); assert.deepEqual((await read()).blocks, saved.blocks);
  await input("legacy").fill("x=2"); await input("a").fill("1/0"); await trial();
  await expect(apply()).toBeDisabled(); await expect(row("a")).toContainText("試算失敗");
  await expect(row("b")).toContainText("数値評価は未試行"); await expect(row("c")).toContainText("数値評価は未試行");
  await openComparison();
  // Combined impact + failure classes must survive Mermaid rendering and SVG sanitization.
  await expect(graphNode("a")).toHaveClass(/(?:^|\s)changed(?:\s|$)/);
  await expect(graphNode("a")).toHaveClass(/(?:^|\s)error(?:\s|$)/);
  await expect(graphNode("b")).toHaveClass(/(?:^|\s)affected(?:\s|$)/);
  await expect(graphNode("b")).toHaveClass(/(?:^|\s)blocked(?:\s|$)/);
  for (const id of ["a", "b", "c", "same"]) await expect(comparisonRow(id)).toContainText("数値比較不可");
  assert.deepEqual(await visibleResults(), beforeFailure);
  await activate(row("a").getByRole("button", { name: "ブロック 1 の状態とエラー詳細", exact: true }));
  await expect(row("a").locator(".block-diagnostic-details")).toContainText("今回の試算で確認（未反映）");
  await row("a").locator(".block-diagnostic-details h4").evaluate(element => element.scrollIntoView({ block: "center" }));
  await screenshot(prefix + "-trial-failure", currentScenario.width, false);
  assert.deepEqual((await read()).blocks, saved.blocks);
  await activate(dialog.getByRole("button", { name: "キャンセル", exact: true }));
  await passed(prefix + ": legacy and ID numeric failure keep all existing values and distinguish failed versus unattempted work with shared trial diagnostics");

  for (const theme of ["light", "dark"]) {
    await page.getByLabel("テーマ", { exact: true }).selectOption(theme);
    await expect.poll(async () => (await storage()).settings.theme).toBe(theme);
    await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
    await open(); await input("a").fill("130"); await trial();
    await page.evaluate(() => document.documentElement.style.fontSize = "200%");
    await row("a").scrollIntoViewIfNeeded();
    await assertHorizontalFit();
    const geometry = await panel().evaluate(element => ({ width: element.clientWidth, scroll: element.scrollWidth, cards: [...element.querySelectorAll("[data-trial-block-id]")].map(card => ({ width: card.clientWidth, scroll: card.scrollWidth })) }));
    assert.ok(geometry.scroll <= geometry.width + 1, "Trial panel must not overflow horizontally");
    assert.ok(geometry.cards.every(card => card.scroll <= card.width + 1), "Trial comparison cards must wrap long values/text");
    await screenshot(prefix + "-trial-" + theme + "-enlarged", currentScenario.width, false);
    await row("a").getByText("数値差分", { exact: true }).evaluate(element => element.scrollIntoView({ block: "center" }));
    await screenshot(prefix + "-trial-" + theme + "-enlarged-delta", currentScenario.width, false);
    const info = row("a").getByRole("button", { name: "ブロック 1 の状態とエラー詳細", exact: true });
    await activate(info); await expect(info).toHaveAttribute("aria-expanded", "true");
    await info.focus(); await page.keyboard.press("Enter"); await expect(info).toHaveAttribute("aria-expanded", "false");
    await openComparison();
    await expect(comparisonRow("same")).toContainText("数値変化なし");
    await assertHorizontalFit();
    const graphGeometry = await graph().evaluate(element => ({ width: element.clientWidth, scroll: element.scrollWidth }));
    assert.ok(graphGeometry.scroll <= graphGeometry.width + 1, "Comparison controls and value descriptions wrap at 200% text");
    await page.evaluate(() => document.documentElement.style.fontSize = "");
    await activate(dialog.getByRole("button", { name: "キャンセル", exact: true }));
  }
  await passed(prefix + ": trial cards fit light/dark at 200% text with mobile touch and keyboard-accessible diagnostics");

  // P2 regression: graph availability follows both the draft and its comparison
  // baseline. Keep these small fixtures in the existing six-context trial stage.
  const seedDeletionCase = async blocks => {
    await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), { ...original, notes: [{ ...note, blocks }] });
    await page.reload(); await selectPanel("notes"); await open();
  };
  const oldBlocks = [
    { ...calculation("a", "100"), result: 100, resultText: "100" },
    { ...calculation("b", "@{1}+50", ["a"]), result: 150, resultText: "150" },
    { ...calculation("c", "@{1}*2", ["b"]), result: 300, resultText: "300" },
  ];
  const remove = id => activate(card(id).getByRole("button", { name: "計算ブロックを削除", exact: true }));
  await seedDeletionCase(oldBlocks);
  const partialStorage = await storage();
  await remove("b"); await openComparison();
  await expect(comparisonRow("b")).toContainText("削除済み（変更前）");
  await expect(comparisonRow("b").getByRole("button")).toHaveCount(0);
  await expect(graph()).toContainText("−削除 2件");
  for (const id of ["a", "c"]) {
    await activate(graphNode(id)); await expect(card(id)).toBeFocused();
    await expect(card(id)).toHaveClass(/block-graph-selected/);
  }
  assert.deepEqual(await dialog.locator(".calculation-live-result strong").allTextContents(), ["= 100", "= 300"]);
  assert.deepEqual(await storage(), partialStorage);
  await activate(dialog.getByRole("button", { name: "キャンセル", exact: true }));
  await passed(prefix + ": deleting the middle of A-B-C preserves historical edges and navigation to both surviving IDs");

  await seedDeletionCase(oldBlocks.slice(0, 2));
  const deletionStorage = await storage();
  await page.evaluate(() => {
    const originalSet = Storage.prototype.setItem;
    window.__deletionStorageWrites = 0;
    Storage.prototype.setItem = function(key, value) { if (key === "calculation-memo:data") window.__deletionStorageWrites++; return originalSet.call(this, key, value); };
  });
  await input("a").fill("200"); await trial();
  await expect(row("b")).toContainText("250");
  await remove("a"); await remove("b");
  await expect(dialog.locator(".block-editor-card.calculation")).toHaveCount(0);
  await expect(apply()).toBeDisabled();
  // This entry assertion is the red-before/green-after regression for the P2.
  await expect(dialog.getByText("依存関係の図を開く", { exact: true })).toBeVisible();
  await openComparison();
  await expect(graph().locator("svg g.node[data-block-id]")).toHaveCount(2);
  await expect(graph()).toContainText("−削除 1件");
  await activate(graph().getByText("比較図をMermaidで取り出す", { exact: true }));
  const removedSource = await graph().getByLabel("Mermaid変更比較図", { exact: true }).inputValue();
  assert.ok(removedSource.split("\n").some(line => line.startsWith(`  ${encodedId("a")} -.->`) && line.endsWith(encodedId("b"))), "Historical A-to-B arrow survives full deletion");
  await expect(graph().locator("svg .flowchart-link")).toHaveCount(1);
  for (const id of ["a", "b"]) {
    await expect(comparisonRow(id)).toContainText("削除済み（変更前）");
    await expect(comparisonRow(id).getByRole("button")).toHaveCount(0);
    await expect(graphNode(id)).toContainText("削除済み（変更前）");
    await activate(graphNode(id));
    await expect(dialog.locator(".block-graph-selected")).toHaveCount(0);
    await expect(graph().locator(".dependency-graph-selection")).toHaveCount(0);
    await expect(graph()).toContainText("対象ブロックは削除されています");
  }
  await activate(graph().getByRole("button", { name: "現在の依存関係", exact: true }));
  await expect(graph().locator("svg g.node[data-block-id]")).toHaveCount(0);
  await activate(graph().getByRole("button", { name: "変更前後・試算", exact: true }));
  await expect(graphNode("b")).toBeVisible();
  await expect(graph().locator("[data-comparison-trial]")).toHaveAttribute("data-comparison-trial", "none");
  await expect(graph()).not.toContainText("保持中の旧結果:");
  await expect(apply()).toBeDisabled();
  assert.equal(await page.evaluate(() => window.__deletionStorageWrites), 0);
  assert.deepEqual(await storage(), deletionStorage);
  await screenshot(prefix + "-graph-all-deleted", currentScenario.width, false);
  await passed(prefix + ": deleting all A-B calculations retains the historical graph without navigation, stale trial resurrection or data writes");

  await activate(dialog.getByRole("button", { name: "＋ 計算", exact: true }));
  const newCard = dialog.locator(".block-editor-card.calculation");
  const newId = await newCard.getAttribute("data-block-id");
  assert.ok(newId && !["a", "b"].includes(newId), "New calculation cannot reuse a deleted stable ID");
  await newCard.getByLabel("計算式", { exact: true }).fill("100");
  await expect(graph().locator("svg g.node[data-block-id]")).toHaveCount(3);
  await expect(comparisonRow(newId)).not.toContainText("削除済み（変更前）");
  await activate(graphNode(newId)); await expect(newCard).toBeFocused();
  await expect(newCard).toHaveClass(/block-graph-selected/);
  await expect(newCard.getByLabel("計算式", { exact: true })).not.toBeFocused();
  await expect(comparisonRow("a").getByRole("button")).toHaveCount(0);
  await expect(comparisonRow("b").getByRole("button")).toHaveCount(0);
  await expect(graph().locator("[data-comparison-trial]")).toHaveAttribute("data-comparison-trial", "none");
  await expect(apply()).toBeDisabled();
  await expect(newCard.locator(".calculation-live-result")).not.toContainText("= 100");
  assert.equal(await page.evaluate(() => window.__deletionStorageWrites), 0);
  assert.deepEqual(await storage(), deletionStorage);
  await activate(dialog.getByRole("button", { name: "キャンセル", exact: true }));
  await passed(prefix + ": a calculation added after full deletion has a new navigable ID and no automatically committed or revived trial result");

  await seedDeletionCase([{ id: "text-only", type: "text", content: "No calculations in either state" }]);
  await expect(dialog.getByText("依存関係の図を開く", { exact: true })).toHaveCount(0);
  await expect(graph()).toHaveCount(0);
  await activate(dialog.getByRole("button", { name: "キャンセル", exact: true }));
  await passed(prefix + ": a text-only baseline and draft do not expose an empty dependency graph");
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), original);
  await page.reload(); await selectPanel("notes");
}

// Saved-only report export: all fixtures are synthetic and all file bytes are read back.
async function exerciseMarkdownReports(prefix) {
  await stage(prefix + ": saved-markdown-report");
  const original = await storage();
  const at = "2026-10-21T00:00:00Z";
  const calc = (id, expression, result, resultText, entries = []) => ({
    id, type: "calculation", expression, displayExpression: expression, result, resultText, error: null,
    evaluationMode: "block-references", references: { version: 1, entries },
    evaluationState: { version: 1, status: "stale" }, opaque: { keep: [id, 42] },
  });
  const legacy = (id, expression, result) => ({
    ...calc(id, expression, result, String(result)), evaluationMode: "note-variables", references: undefined,
  });
  const note = { id: "report-note", type: "plain-calculation", title: "Synthetic / report", content: "not the block source",
    createdAt: at, updatedAt: at, calculationPolicy: { version: 1, mode: "manual" }, opaque: { retain: "source" }, blocks: [
      { id: "report-text", type: "text", content: "REPORT_FIRST\n\n**Recorded reasoning**" },
      calc("report-a", "100/3", 100 / 3, "33.3333333333"),
      { id: "report-formula", type: "formula", latex: "x^2 + y^2 = z^2" },
      calc("report-b", "@{1}*3", 100, "100", [{ slot: 1, blockId: "report-a" }]),
      calc("report-c", "@{1}+1", 101, "101", [{ slot: 1, blockId: "report-b" }, { slot: 2, blockId: "report-a" }]),
      legacy("report-x-first", "x=10", 10),
      legacy("report-x-second", "x=20", 20),
      legacy("report-x-reader", "x+1", 21),
      { id: "report-last", type: "text", content: "REPORT_LAST\n\n```text\n<literal> and ``` nested\n```" },
    ] };
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), { ...original, notes: [note] });
  await page.reload(); await selectPanel("notes");
  const card = page.locator(".note-card").filter({ hasText: note.title });
  const detail = () => page.getByRole("dialog", { name: note.title, exact: true });
  const report = () => page.getByRole("dialog", { name: "計算メモのレポート出力", exact: true });
  const source = () => report().getByRole("textbox", { name: "Markdownレポート全文", exact: true });
  const openDetail = () => activate(card.getByRole("button", { name: "詳細", exact: true }));
  const openReport = () => activate(detail().getByRole("button", { name: "レポート出力", exact: true }));
  const closeReport = () => activate(report().getByRole("button", { name: "閉じる", exact: true }).last());
  const closeDetail = () => activate(detail().getByRole("button", { name: "閉じる", exact: true }).last());
  const raw = () => page.evaluate(() => localStorage.getItem("calculation-memo:data"));
  await openDetail();
  const savedRaw = await raw();
  await page.evaluate(() => {
    window.__reportWrites = 0;
    window.__reportOriginalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (...args) { window.__reportWrites++; return window.__reportOriginalSetItem.apply(this, args); };
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async text => { window.__reportCopy = text; } } });
  });
  await openReport();
  await expect(source()).toHaveAttribute("readonly", "");
  const markdown = await source().inputValue();
  assert.ok(markdown.indexOf("REPORT_FIRST") < markdown.indexOf("100/3") && markdown.indexOf("100/3") < markdown.indexOf("x^2 + y^2") && markdown.indexOf("x^2 + y^2") < markdown.indexOf("@{1}*3") && markdown.indexOf("@{1}*3") < markdown.indexOf("REPORT_LAST"), "Original mixed block order");
  assert.ok(markdown.includes(String(100 / 3)) && markdown.includes("33.3333333333"), "Stored internal and display precision remain separate");
  assert.match(markdown, /古い可能性がある結果/); assert.match(markdown, /```mermaid/); assert.ok(markdown.includes("report\\-a"), "Stable block ID is escaped as literal metadata");
  assert.ok(!markdown.includes("not the block source"), "Blocks, not stale generated content, are authoritative");
  await activate(report().getByRole("button", { name: "Markdown全文をコピー", exact: true }));
  await expect(report().getByRole("status")).toContainText("コピーしました");
  assert.equal(await page.evaluate(() => window.__reportCopy), markdown);
  const downloaded = page.waitForEvent("download");
  await activate(report().getByRole("button", { name: ".mdをダウンロード", exact: true }));
  const download = await downloaded;
  assert.equal(download.suggestedFilename(), "Synthetic _ report.md");
  assert.deepEqual(await readFile(await download.path()), Buffer.from(markdown, "utf8"));
  await expect(report().getByRole("status")).toContainText("ダウンロードを要求");
  await screenshot(prefix + "-markdown-report-source", currentScenario.width, false);
  assert.equal(await raw(), savedRaw); assert.equal(await page.evaluate(() => window.__reportWrites), 0);
  await passed(prefix + ": saved report keeps mixed block order, stored precision, graph and exact copy/download bytes without storage writes");
  const blockSection = (text, position) => text.split("### ブロック " + position + "（")[1]?.split("### ブロック ")[0];
  const bEvidence = blockSection(markdown, 4), cEvidence = blockSection(markdown, 5), legacyEvidence = blockSection(markdown, 8);
  assert.ok(bEvidence && cEvidence && legacyEvidence, "Every consumer has its original body position");
  assert.ok(bEvidence.includes("参照元: ブロック 2 / ID: report\\-a"));
  assert.ok(bEvidence.includes("参照元の現在の保存内部数値: " + String(100 / 3)));
  assert.ok(bEvidence.includes("参照元の現在の保存表示値（丸め・整形済み）:") && bEvidence.includes("33.3333333333"));
  assert.ok(bEvidence.includes("参照元の結果状態 = 古い可能性"));
  assert.ok(cEvidence.includes("参照元: ブロック 4 / ID: report\\-b"));
  assert.ok(cEvidence.includes("式で未使用の保存参照対応"), "Unused slot is not represented as an actual dependency");
  assert.ok(!cEvidence.includes("参照元: ブロック 2 / ID: report\\-a"), "Only direct used sources receive provenance details");
  assert.ok(legacyEvidence.includes("report\\-x\\-first") && legacyEvidence.includes("report\\-x\\-second") && legacyEvidence.includes("不確定"), "Legacy reassignment retains both uncertain candidates");
  for (const section of [bEvidence, cEvidence, legacyEvidence]) assert.ok(section.includes("計算時の使用値は確認不能"));
  assert.ok(markdown.includes("計算履歴の証明ではありません"));
  assert.equal(await raw(), savedRaw); assert.equal(await page.evaluate(() => window.__reportWrites), 0);
  await passed(prefix + ": report provenance separates direct current saved sources, legacy reassignment candidates and unavailable historical inputs");

  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => { throw new Error("synthetic clipboard refusal"); };
    window.__reportOriginalCreateUrl = URL.createObjectURL;
    URL.createObjectURL = () => { throw new Error("synthetic download refusal"); };
  });
  await activate(report().getByRole("button", { name: "Markdown全文をコピー", exact: true }));
  await expect(report().getByRole("alert")).toContainText("コピーに失敗");
  await activate(report().getByRole("button", { name: ".mdをダウンロード", exact: true }));
  await expect(report().getByRole("alert")).toContainText("ダウンロードを開始できません");
  assert.equal(await source().inputValue(), markdown); assert.equal(await raw(), savedRaw);
  await page.evaluate(() => { URL.createObjectURL = window.__reportOriginalCreateUrl; });
  await closeReport();
  // Simulate a later valid persisted source while the detail view retains its old memory.
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("calculation-memo:data"));
    data.notes[0].blocks[0].content = "SAVED_SOURCE_CHANGED";
    // A changed source keeps its old result, rather than inventing a new calculation.
    data.notes[0].blocks[1].expression = "200/3";
    window.__reportOriginalSetItem.call(localStorage, "calculation-memo:data", JSON.stringify(data));
    window.__reportWrites = 0;
  });
  const changedRaw = await raw();
  await openReport(); await expect(source()).toHaveValue(/SAVED_SOURCE_CHANGED/);
  const changedMarkdown = await source().inputValue();
  assert.ok(!changedMarkdown.includes("REPORT_FIRST"));
  const changedEvidence = blockSection(changedMarkdown, 4);
  assert.ok(changedEvidence.includes("200/3") && changedEvidence.includes("参照元の現在の保存内部数値: " + String(100 / 3)));
  assert.ok(changedEvidence.includes("参照元の結果状態 = 古い可能性") && changedEvidence.includes("計算時の使用値は確認不能"));
  assert.ok(!changedMarkdown.includes("状態: 確定済み"), "A saved stale source cannot certify its consumers");
  await passed(prefix + ": changed persisted source formula retains old numeric evidence and cannot become a certified calculation input");
  assert.equal(await raw(), changedRaw); assert.equal(await page.evaluate(() => window.__reportWrites), 0);
  await closeReport(); await closeDetail();
  await page.evaluate(raw => { window.__reportOriginalSetItem.call(localStorage, "calculation-memo:data", raw); Storage.prototype.setItem = window.__reportOriginalSetItem; }, savedRaw);
  await passed(prefix + ": report copy/download failures remain visible and reopening reads persisted original rather than stale detail memory");

  await activate(card.getByRole("button", { name: "編集", exact: true }));
  const editor = page.getByRole("dialog", { name: "計算メモを編集", exact: true });
  await editor.locator('[data-block-id="report-a"]').getByRole("textbox", { name: "計算式", exact: true }).fill("777");
  await activate(editor.getByRole("button", { name: "試算する", exact: true }));
  await expect(editor.getByRole("region", { name: "試算・差分プレビュー", exact: true })).toContainText("試算は未反映");
  await expect(editor.getByRole("button", { name: "レポート出力", exact: true })).toHaveCount(0);
  assert.equal(await raw(), savedRaw);
  await activate(editor.getByRole("button", { name: "キャンセル", exact: true }));
  await openDetail(); await openReport();
  assert.equal(await source().inputValue(), markdown, "Cancelled draft and unreflected trial never enter report");
  assert.equal(await raw(), savedRaw);
  await closeReport(); await closeDetail();
  await passed(prefix + ": unreflected trial and cancelled editor draft never replace saved report or persisted data");

  for (const theme of ["light", "dark"]) {
    await page.getByRole("combobox", { name: "テーマ", exact: true }).selectOption(theme);
    await expect.poll(async () => (await storage()).settings.theme).toBe(theme);
    await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    const themeRaw = await raw();
    await openDetail(); await openReport();
    await report().locator(".markdown-report").evaluate(element => {
      const children = [element, ...element.querySelectorAll("*")];
      const sizes = children.map(child => parseFloat(getComputedStyle(child).fontSize) * 2);
      children.forEach((child, i) => { child.style.fontSize = sizes[i] + "px"; });
    });
    await report().getByRole("button", { name: ".mdをダウンロード", exact: true }).scrollIntoViewIfNeeded();
    await expect(report().getByRole("button", { name: ".mdをダウンロード", exact: true })).toBeInViewport();
    await screenshot(prefix + "-markdown-report-" + theme + "-200-percent", currentScenario.width, false);
    assert.equal(await raw(), themeRaw);
    await closeReport(); await closeDetail();
  }
  await passed(prefix + ": readonly report controls remain reachable in both themes at 200 percent text and all desktop/mobile widths");

  await openDetail();
  const protectedRaw = JSON.stringify({ ...original, notes: [{ ...note, blocks: [{ id: "future", type: "future-report", payload: "keep" }] }] }, null, 2);
  await page.evaluate(raw => localStorage.setItem("calculation-memo:data", raw), protectedRaw);
  await openReport();
  await expect(report().getByRole("alert")).toContainText("保存済み原本を安全に読み取れません");
  await expect(source()).toHaveCount(0);
  await expect(report().getByRole("button", { name: ".mdをダウンロード", exact: true })).toHaveCount(0);
  assert.equal(await raw(), protectedRaw);
  await closeReport(); await closeDetail();
  await passed(prefix + ": protected unknown source refuses report instead of exporting a lossy or in-memory fallback");
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), original);
  await page.reload(); await selectPanel("notes");
}

// Historical comparison fixtures are persisted records, never a claim of real UI confirmation.
async function exerciseSavedRecordComparison(prefix) {
  await stage(prefix + ": saved-record-comparison");
  const original = await storage();
  const at = "2026-10-22T00:00:00.000Z";
  const precisionId = "precision-" + "x".repeat(160);
  const recordsFor = (id, value, calculatedAt) => {
    const block = (blockId, position, expression, result, inputs = [], entries = []) => ({
      blockId, position, expression, evaluationMode: "block-references", references: { version: 1, entries },
      inputs, result: String(result), resultText: String(result), status: "success",
    });
    const input = (sourceBlockId, value) => ({ kind: "id", name: "ReferenceValue1", sourceBlockId, value: String(value) });
    return { id, calculatedAt, persistedAt: at, evaluator: "calculator-memo-v1", status: "confirmed", blocks: [
      block("A", 1, String(value), value),
      block("B", 2, "@{1}+@{2}-@{2}+50", value + 50, [input("A", value), { ...input("A", value), name: "ReferenceValue2" }], [{ slot: 1, blockId: "A" }, { slot: 2, blockId: "A" }]),
      block("C", 3, "@{1}*2", (value + 50) * 2, [input("B", value + 50)], [{ slot: 1, blockId: "B" }]),
      { ...block(precisionId, 4, value === 100 ? "12341/10000" : "12342/10000", value === 100 ? "1.2341" : "1.2342"), resultText: "1.23" },
      { ...block("signed-zero", 5, value === 100 ? "-0" : "0", value === 100 ? "-0" : "0"), resultText: "0" },
    ] };
  };
  const beforeRecord = recordsFor("record-before", 100, "2026-10-22T02:00:00.000Z");
  const afterRecord = recordsFor("record-after", 120, "2026-10-22T01:00:00.000Z");
  const sameRecord = { ...structuredClone(beforeRecord), id: "record-identical" };
  const retargetRecord = { ...structuredClone(afterRecord), id: "record-retarget" };
  Object.assign(retargetRecord.blocks[2], { expression: "@{1}*2", inputs: [{ kind: "id", name: "ReferenceValue1", sourceBlockId: "A", value: "120" }], references: { version: 1, entries: [{ slot: 1, blockId: "A" }] }, result: "240", resultText: "240" });
  const missingRecord = { ...structuredClone(afterRecord), id: "record-without-C", blocks: structuredClone(afterRecord.blocks.filter(block => block.blockId !== "C")) };
  const inconsistentRecord = { ...structuredClone(afterRecord), id: "record-inconsistent" };
  inconsistentRecord.blocks[2].inputs[0].value = "999"; // Shape-valid, but contradicts the recorded source result.

  const note = { id: "comparison-note", type: "plain-calculation", title: "Synthetic / comparison", content: "", createdAt: at, updatedAt: at,
    calculationPolicy: { version: 1, mode: "manual" }, blocks: [{ id: "present-only", type: "text", content: "CURRENT_ONLY_NOT_HISTORY" }],
    calculationEvidence: { version: 1, records: [missingRecord, inconsistentRecord, retargetRecord, sameRecord, beforeRecord, afterRecord] }, opaque: { retain: "unchanged" } };
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), { ...original, notes: [note] });
  await page.reload(); await selectPanel("notes");
  const card = page.locator(".note-card").filter({ hasText: note.title });
  const detail = () => page.getByRole("dialog", { name: note.title, exact: true });
  const dialog = () => page.getByRole("dialog", { name: "保存済み計算記録", exact: true });
  const source = () => dialog().getByRole("textbox", { name: "比較Markdown全文", exact: true });
  const before = () => dialog().getByRole("combobox", { name: "変更前の記録", exact: true });
  const after = () => dialog().getByRole("combobox", { name: "変更後の記録", exact: true });
  const openDetail = () => activate(card.getByRole("button", { name: "詳細", exact: true }));
  const open = () => activate(detail().getByRole("button", { name: "計算記録を開く", exact: true }));
  const close = () => activate(dialog().getByRole("button", { name: "閉じる", exact: true }).last());
  const closeDetail = () => activate(detail().getByRole("button", { name: "閉じる", exact: true }).last());
  const refresh = () => activate(dialog().getByRole("button", { name: "最新の保存内容を再取得", exact: true }));
  const raw = () => page.evaluate(() => localStorage.getItem("calculation-memo:data"));
  await openDetail();
  const savedRaw = await raw();
  await page.evaluate(() => {
    window.__comparisonWrites = 0;
    window.__comparisonOriginalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (...args) { window.__comparisonWrites++; return window.__comparisonOriginalSetItem.apply(this, args); };
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async text => { window.__comparisonCopy = text; } } });
  });
  await open();
  await expect(before()).toHaveValue(beforeRecord.id); await expect(after()).toHaveValue(afterRecord.id);
  await expect(dialog()).toContainText("保存要求時刻");
  await expect(dialog()).toContainText("保存完了時刻ではありません");
  await activate(dialog().locator(".evidence-help > summary"));
  await activate(dialog().locator(".evidence-record-list > summary"));
  await expect(dialog().locator(".evidence-record-list")).toContainText("追記 6");
  await activate(dialog().locator(".evidence-record-detail > summary"));
  await activate(dialog().locator(".evidence-record-detail > details").filter({ hasText: "ID：B" }).locator("summary"));
  await expect(dialog().locator(".evidence-record-detail")).toContainText("120");
  const chainRow = dialog().locator('.evidence-diff-row[data-block-id="B"]');
  await activate(chainRow.locator("summary"));
  await expect(chainRow).toContainText("実使用内部値");
  for (const value of ["100", "120", "150", "170"]) await expect(chainRow).toContainText(value);
  await expect(source()).toHaveAttribute("readonly", "");
  const markdown = await source().inputValue();
  assert.ok(markdown.includes("record\\-before") && markdown.includes("record\\-after"));
  for (const value of ["100", "120", "150", "170", "300", "340"]) assert.ok(markdown.includes(value));
  assert.ok(markdown.includes("実使用内部値") && markdown.includes("実際に使用した参照元"));
  assert.ok(!markdown.includes("CURRENT_ONLY_NOT_HISTORY"));
  assert.ok(markdown.includes("1.2341") && markdown.includes("1.2342") && markdown.includes("1.23"));
  const precisionRow = dialog().locator('.evidence-diff-row').filter({ has: page.locator('summary').filter({ hasText: precisionId }) });
  await activate(precisionRow.locator("summary"));
  await expect(precisionRow.locator("summary")).toContainText("内部結果");
  await expect(precisionRow.locator("summary")).not.toContainText("表示結果");
  await expect(dialog().locator('.evidence-diff-row[data-block-id="signed-zero"] > summary')).toContainText("内部結果");
  assert.equal(await raw(), savedRaw); assert.equal(await page.evaluate(() => window.__comparisonWrites), 0);
  await screenshot(prefix + "-saved-record-comparison", currentScenario.width, false);
  await passed(prefix + ": saved-record comparison defaults to append order despite reversed clocks and exposes historical chain inputs without current memo enrichment");

  const impact = () => dialog().getByRole("region", { name: "保存記録の変更影響分析", exact: true });
  const impactRow = id => impact().locator(`[data-impact-block-id="${id}"]`);
  await activate(dialog().getByText("変更影響分析", { exact: true }));
  await expect(impact()).toContainText("波及変更候補");
  await expect(impactRow("A")).toContainText("直接変更");
  await expect(impactRow("B")).toContainText("波及変更候補");
  await expect(impactRow("B")).toContainText("結果差分");
  await activate(impactRow("C").locator("summary").first());
  await expect(impactRow("C")).toContainText("変更前の経路");
  await expect(impactRow("C")).toContainText("変更後の経路");
  await expect(impactRow("C")).toContainText(/A\s*→\s*B\s*→\s*C/);
  assert.ok(markdown.includes("変更影響分析") && markdown.includes("波及変更候補"));
  assert.ok(/A\s*→\s*B\s*→\s*C/.test(markdown));
  assert.equal(await raw(), savedRaw); assert.equal(await page.evaluate(() => window.__comparisonWrites), 0);
  await screenshot(prefix + "-saved-record-impact", currentScenario.width, false);
  await passed(prefix + ": saved impact separates observed direct changes propagation candidates and result differences with historical multi-hop evidence");

  const graph = () => dialog().getByRole("region", { name: "保存記録の影響経路図", exact: true });
  const graphChoice = () => graph().getByRole("combobox", { name: "図で選択するブロック", exact: true });
  const rootChoice = () => graph().getByRole("combobox", { name: "代表経路の起点", exact: true });
  const selectedPath = () => graph().locator('[data-evidence-path]');
  const showGraph = async () => {
    const opener = dialog().getByText("変更影響を図でたどる", { exact: true });
    if (!(await opener.isVisible())) await activate(dialog().getByText("変更影響分析", { exact: true }));
    if (!(await graph().isVisible())) await activate(opener);
    await expect(graph()).toBeVisible();
  };
  const svgNode = id => graph().locator(`svg [data-block-id="${id}"]`);
  await showGraph();
  await expect(graph().locator('svg [data-block-id]')).toHaveCount(5);
  await activate(svgNode("C"));
  await expect(graphChoice()).toHaveValue("C");
  await expect(svgNode("C")).toHaveAttribute("aria-pressed", "true");
  await rootChoice().selectOption("A");
  await expect(selectedPath()).toContainText(/A\s*→\s*B\s*→\s*C/);
  for (const value of ["150", "170", "300", "340"]) await expect(graph()).toContainText(value);
  await activate(graph().getByRole("button", { name: "選択経路だけ表示", exact: true }));
  await expect(graph().locator('svg [data-block-id]')).toHaveCount(3);
  assert.equal(await source().inputValue(), markdown, "Graph filtering cannot filter the complete Markdown model");
  await rootChoice().selectOption("B");
  await expect(selectedPath()).toContainText(/B\s*→\s*C/);
  await expect(graph().locator('svg [data-block-id]')).toHaveCount(2);
  await expect(svgNode("A")).toHaveCount(0);
  await activate(graph().getByRole("button", { name: "変更前の図", exact: true }));
  await expect(graphChoice()).toHaveValue("C"); await expect(rootChoice()).toHaveValue("B");
  await expect(selectedPath()).toContainText(/B\s*→\s*C/);
  await activate(graph().getByRole("button", { name: "全体表示", exact: true }));
  await expect(graph().locator('svg [data-block-id]')).toHaveCount(5);
  await svgNode("B").focus(); await page.keyboard.press("Enter");
  await expect(graphChoice()).toHaveValue("B");
  await expect(svgNode("B")).toBeFocused();
  await expect(graph()).toContainText("ID参照 @{1}"); await expect(graph()).toContainText("ID参照 @{2}");
  await svgNode("C").focus(); await page.keyboard.press("Space");
  await expect(graphChoice()).toHaveValue("C");
  await expect(svgNode("C")).toBeFocused();
  assert.equal(await raw(), savedRaw); assert.equal(await page.evaluate(() => window.__comparisonWrites), 0);
  await expect(page.getByRole("dialog", { name: "計算メモを編集", exact: true })).toHaveCount(0);
  await rootChoice().selectOption("A");
  await expect(selectedPath()).toContainText(/A\s*→\s*B\s*→\s*C/);
  await screenshot(prefix + "-saved-impact-graph-path", currentScenario.width, false);
  await passed(prefix + ": saved impact graph selects historical nodes by touch and keyboard and shows distinct root paths without filtering Markdown or inventing an input cause");

  await after().selectOption(retargetRecord.id);
  await expect(impactRow("C")).toContainText("実使用参照元");
  const beforePath = () => impactRow("C").getByRole("heading", { name: "変更前の経路", exact: true }).locator("..");
  const afterPath = () => impactRow("C").getByRole("heading", { name: "変更後の経路", exact: true }).locator("..");
  await expect(beforePath()).toContainText(/A\s*→\s*B\s*→\s*C/);
  await expect(afterPath()).toContainText(/A\s*→\s*C/);
  await expect(afterPath()).not.toContainText(/A\s*→\s*B\s*→\s*C/);
  const retargetMarkdown = await source().inputValue();
  assert.ok(/A\s*→\s*B\s*→\s*C/.test(retargetMarkdown) && /A\s*→\s*C/.test(retargetMarkdown));
  await activate(impact().getByText("実使用依存関係の追加・削除", { exact: true }));
  await expect(impact().getByRole("heading", { name: "追加", exact: true }).locator("..")).toContainText(/A\s*→\s*C/);
  await expect(impact().getByRole("heading", { name: "削除", exact: true }).locator("..")).toContainText(/B\s*→\s*C/);
  assert.equal(await raw(), savedRaw);
  await passed(prefix + ": reference retargeting keeps before and after propagation paths separate and exposes added and removed dependencies");
  await showGraph();
  await expect(graphChoice()).toHaveValue(""); await expect(rootChoice()).toHaveValue("");
  await graphChoice().selectOption("C"); await rootChoice().selectOption("B");
  await expect(selectedPath()).toHaveCount(0);
  await expect(graph()).toContainText("完全な分析で到達関係が確認されていません");
  await activate(graph().getByRole("button", { name: "変更前の図", exact: true }));
  await expect(graphChoice()).toHaveValue("C"); await expect(rootChoice()).toHaveValue("B");
  await expect(selectedPath()).toContainText(/B\s*→\s*C/);
  await activate(graph().getByRole("button", { name: "変更後の図", exact: true }));
  await activate(graph().getByRole("button", { name: "選択経路だけ表示", exact: true }));
  await expect(selectedPath()).toHaveCount(0); await expect(graph().locator("svg")).toHaveCount(0);
  await rootChoice().selectOption("A");
  await expect(selectedPath()).toContainText(/A\s*→\s*C/);
  await expect(graph().locator('svg [data-block-id]')).toHaveCount(2);
  assert.equal(await source().inputValue(), retargetMarkdown);
  await passed(prefix + ": historical graph preserves selection across sides but never synthesizes a removed root path from the other record");

  await after().selectOption(inconsistentRecord.id);
  await expect(impactRow("C")).toContainText("判定不能");
  await expect(afterPath()).not.toContainText(/A\s*→\s*B\s*→\s*C/);
  assert.ok((await source().inputValue()).includes("判定不能"));
  await showGraph();
  await expect(graphChoice()).toHaveValue(""); await expect(rootChoice()).toHaveValue("");
  await graphChoice().selectOption("C"); await rootChoice().selectOption("A");
  await expect(selectedPath()).toHaveCount(0);
  await expect(graph()).toContainText("不整合または分析上限");
  await expect(graph()).toContainText("判定不能");
  await expect(graph().locator(".historical-path")).toHaveCount(0);
  assert.equal(await raw(), savedRaw); assert.equal(await page.evaluate(() => window.__comparisonWrites), 0);
  await after().selectOption(afterRecord.id);
  assert.equal(await source().inputValue(), markdown);
  await passed(prefix + ": inconsistent recorded used value is unknown rather than certified historical propagation and viewing leaves the original intact");

  await after().selectOption(missingRecord.id);
  await showGraph();
  await expect(graphChoice()).toHaveValue(""); await expect(rootChoice()).toHaveValue("");
  await graphChoice().selectOption("C"); await rootChoice().selectOption("A");
  await expect(graph()).toContainText("選択したブロックは変更後の記録に存在しません");
  await expect(svgNode("C")).toHaveCount(0); await expect(selectedPath()).toHaveCount(0);
  await activate(graph().getByRole("button", { name: "変更前の図", exact: true }));
  await expect(graphChoice()).toHaveValue("C"); await expect(rootChoice()).toHaveValue("A");
  await expect(selectedPath()).toContainText(/A\s*→\s*B\s*→\s*C/);
  await activate(graph().getByRole("button", { name: "変更後の図", exact: true }));
  await expect(graphChoice()).toHaveValue("C"); await expect(rootChoice()).toHaveValue("A");
  await expect(selectedPath()).toHaveCount(0);
  await screenshot(prefix + "-saved-impact-graph-absent", currentScenario.width, false);
  await after().selectOption(afterRecord.id); await showGraph();
  await graphChoice().selectOption("C"); await rootChoice().selectOption("A");
  assert.equal(await source().inputValue(), markdown); assert.equal(await raw(), savedRaw);
  await passed(prefix + ": inconsistent and absent historical nodes are explicitly unknown or absent rather than replaced and record changes clear old graph paths");

  await activate(dialog().getByRole("button", { name: "前後を入れ替える", exact: true }));
  await expect(before()).toHaveValue(afterRecord.id); await expect(after()).toHaveValue(beforeRecord.id);
  await showGraph();
  await expect(graphChoice()).toHaveValue(""); await expect(rootChoice()).toHaveValue("");
  await expect(selectedPath()).toHaveCount(0);
  assert.notEqual(await source().inputValue(), markdown);
  await before().selectOption(sameRecord.id); await after().selectOption(beforeRecord.id);
  await expect(source()).toHaveValue(/変更: 0 \/ 追加: 0 \/ 削除: 0 \/ 比較対象項目に変更なし: 5/);
  await activate(dialog().getByRole("checkbox", { name: "比較対象項目に変更なしのブロックも表示", exact: true }));
  const unchanged = dialog().locator('.evidence-diff-row[data-block-id="B"]');
  await activate(unchanged.locator("summary"));
  await expect(unchanged).toContainText("比較対象項目に変更なし");
  await before().selectOption(beforeRecord.id); await after().selectOption(afterRecord.id);
  assert.equal(await source().inputValue(), markdown);
  await passed(prefix + ": swapping records changes comparison direction while distinct IDs with identical recorded fields remain unchanged");

  await activate(dialog().getByRole("button", { name: "比較Markdown全文をコピー", exact: true }));
  await expect(dialog().getByRole("status").filter({ hasText: "コピーしました" })).toContainText("コピーしました");
  assert.equal(await page.evaluate(() => window.__comparisonCopy), markdown);
  const downloaded = page.waitForEvent("download");
  await activate(dialog().getByRole("button", { name: "比較.mdをダウンロード", exact: true }));
  const download = await downloaded;
  assert.ok(download.suggestedFilename().endsWith("-記録比較.md") && !download.suggestedFilename().includes("/"));
  assert.deepEqual(await readFile(await download.path()), Buffer.from(markdown, "utf8"));
  await expect(dialog().getByRole("status").filter({ hasText: "ダウンロードを要求" })).toContainText("ダウンロードを要求");
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => { throw new Error("synthetic comparison clipboard refusal"); };
    window.__comparisonOriginalCreateUrl = URL.createObjectURL;
    URL.createObjectURL = () => { throw new Error("synthetic comparison download refusal"); };
  });
  await activate(dialog().getByRole("button", { name: "比較Markdown全文をコピー", exact: true }));
  await expect(dialog().getByRole("alert")).toContainText("コピーに失敗");
  await activate(dialog().getByRole("button", { name: "比較.mdをダウンロード", exact: true }));
  await expect(dialog().getByRole("alert")).toContainText("ダウンロードを開始できません");
  await page.evaluate(() => { URL.createObjectURL = window.__comparisonOriginalCreateUrl; });
  assert.equal(await source().inputValue(), markdown); assert.equal(await raw(), savedRaw);
  assert.equal(await page.evaluate(() => window.__comparisonWrites), 0);
  await passed(prefix + ": comparison preview copy and downloaded bytes agree and export failures never mutate persisted records");

  await showGraph(); await graphChoice().selectOption("C"); await rootChoice().selectOption("A");
  await expect(selectedPath()).toContainText(/A\s*→\s*B\s*→\s*C/);
  // External persistence changes while the reader stays open. Do not mix acquisition times.
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("calculation-memo:data"));
    data.notes[0].calculationEvidence.records = [data.notes[0].calculationEvidence.records.find(record => record.id === "record-identical")];
    window.__comparisonOriginalSetItem.call(localStorage, "calculation-memo:data", JSON.stringify(data));
    window.dispatchEvent(new StorageEvent("storage", { key: "calculation-memo:data", newValue: JSON.stringify(data), storageArea: localStorage }));
    window.__comparisonWrites = 0;
  });
  const externalRaw = await raw();
  assert.equal(await source().inputValue(), markdown);
  await expect(graphChoice()).toHaveValue("C"); await expect(rootChoice()).toHaveValue("A");
  await expect(selectedPath()).toContainText(/A\s*→\s*B\s*→\s*C/);
  await refresh();
  await expect(source()).toHaveCount(0);
  await expect(dialog()).toContainText(/選択していた記録が再取得した原本にありません/);
  await expect(graph()).toHaveCount(0);
  assert.equal(await raw(), externalRaw); assert.equal(await page.evaluate(() => window.__comparisonWrites), 0);
  await passed(prefix + ": external saves cannot mix with frozen comparison and explicit refresh reports vanished selections without silently substituting records");
  await close(); await open();
  await expect(dialog()).toContainText(/比較には2件|比較には.*2.*件/);
  await expect(source()).toHaveCount(0);
  await activate(dialog().locator(".evidence-record-detail > summary"));
  await expect(dialog().getByRole("region", { name: "選択した記録の情報", exact: true })).toContainText(sameRecord.id);
  await close();
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("calculation-memo:data")); delete data.notes[0].calculationEvidence;
    window.__comparisonOriginalSetItem.call(localStorage, "calculation-memo:data", JSON.stringify(data)); window.__comparisonWrites = 0;
  });
  const emptyRaw = await raw(); await open();
  await expect(dialog()).toContainText(/保存済み計算記録は0件/); await expect(source()).toHaveCount(0);
  assert.equal(await raw(), emptyRaw); assert.equal(await page.evaluate(() => window.__comparisonWrites), 0);
  await close(); await closeDetail();
  await passed(prefix + ": one persisted record supports detail only and absent history is explained without inventing comparison evidence");

  // Restore the known fixture and reload, clearing test-only instrumentation.
  await page.evaluate(raw => window.__comparisonOriginalSetItem.call(localStorage, "calculation-memo:data", raw), savedRaw);
  await page.reload(); await selectPanel("notes");
  for (const theme of ["light", "dark"]) {
    await page.getByRole("combobox", { name: "テーマ", exact: true }).selectOption(theme);
    await expect.poll(async () => (await storage()).settings.theme).toBe(theme);
    await expect(page.getByTestId("unsaved-changes")).toHaveCount(0);
    const themeRaw = await raw();
    await openDetail(); await open();
    await activate(dialog().getByText("変更影響分析", { exact: true }));
    await activate(impactRow("C").locator("summary").first());
    await expect(impactRow("C")).toContainText(/A\s*→\s*B\s*→\s*C/);
    await showGraph(); await graphChoice().selectOption("C"); await rootChoice().selectOption("A");
    await activate(graph().getByRole("button", { name: "選択経路だけ表示", exact: true }));
    await expect(graph().locator('svg [data-block-id]')).toHaveCount(3);
    const originalRootFont = await page.evaluate(() => document.documentElement.style.fontSize);
    const graphSize = () => graph().locator("svg").evaluate(element => ({
      width: element.getBoundingClientRect().width,
      labelWidth: element.querySelector('[data-block-id="C"] text').getBoundingClientRect().width,
    }));
    const graphAt100 = await graphSize();
    await dialog().locator(".saved-evidence").evaluate(element => {
      // Existing HTML controls/details retain their explicit doubled-font check.
      // SVG geometry and labels scale together via root rem, including fresh SVGs.
      const children = [element, ...element.querySelectorAll("*")].filter(child => !child.closest("svg"));
      const sizes = children.map(child => parseFloat(getComputedStyle(child).fontSize) * 2);
      children.forEach((child, i) => { child.style.fontSize = sizes[i] + "px"; });
    });
    await page.evaluate(() => document.documentElement.style.fontSize = "200%");
    await activate(graph().getByRole("button", { name: "変更前の図", exact: true }));
    await expect(selectedPath()).toContainText(/A\s*→\s*B\s*→\s*C/);
    await activate(graph().getByRole("button", { name: "変更後の図", exact: true }));
    await expect(svgNode("C")).toHaveAttribute("aria-pressed", "true");
    await expect.poll(async () => (await graphSize()).width / graphAt100.width).toBeCloseTo(2, 1);
    await expect.poll(async () => (await graphSize()).labelWidth / graphAt100.labelWidth).toBeCloseTo(2, 1);
    await svgNode("B").focus(); await page.keyboard.press("Enter");
    await expect(graphChoice()).toHaveValue("B");
    await graphChoice().selectOption("C"); await rootChoice().selectOption("A");
    await expect(selectedPath()).toContainText(/A\s*→\s*B\s*→\s*C/);
    const button = dialog().getByRole("button", { name: "比較.mdをダウンロード", exact: true });
    await button.focus(); await expect(button).toBeFocused();
    await page.keyboard.press("Tab");
    assert.ok(await dialog().evaluate(element => element.contains(document.activeElement)), "Keyboard focus remains inside record dialog");
    await button.scrollIntoViewIfNeeded(); await expect(button).toBeInViewport();
    await screenshot(prefix + "-saved-record-comparison-" + theme + "-200-percent", currentScenario.width, false);
    assert.equal(await raw(), themeRaw);
    await page.evaluate(value => { document.documentElement.style.fontSize = value; }, originalRootFont);
    await close(); await expect(detail().getByRole("button", { name: "計算記録を開く", exact: true })).toBeFocused();
    await closeDetail();
  }
  await passed(prefix + ": record comparison stays horizontally contained with reachable controls focus restoration and both themes at 200 percent text");

  await openDetail();
  const protectedRaw = JSON.stringify({ ...original, notes: [{ ...note, calculationEvidence: { version: 99, records: [beforeRecord] } }] }, null, 2);
  await page.evaluate(raw => localStorage.setItem("calculation-memo:data", raw), protectedRaw);
  await open();
  await expect(dialog().getByRole("alert")).toContainText(/安全に読み取れません|比較不可/);
  await expect(source()).toHaveCount(0);
  assert.equal(await raw(), protectedRaw);
  await close(); await closeDetail();
  await passed(prefix + ": unsupported persisted record version refuses comparison and preserves the exact protected original");
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), original);
  await page.reload(); await selectPanel("notes");
}

// Real UI confirmation boundary: traces originate in evaluation, never injected fixtures.
async function exerciseCalculationEvidence(prefix) {
  await stage(prefix + ": calculation-evidence-snapshots");
  const original = await storage();
  const at = "2026-10-21T00:00:00Z";
  const legacy = (id, expression) => ({ id, type: "calculation", evaluationMode: "note-variables", expression,
    displayExpression: expression, result: null, resultText: "", error: null, evaluationState: { version: 1, status: "stale" } });
  const note = { id: "evidence-note", type: "plain-calculation", title: "Synthetic evidence", content: "", createdAt: at, updatedAt: at,
    calculationPolicy: { version: 1, mode: "manual" }, opaque: { keep: "unchanged" }, blocks: [
      legacy("x-first", "x=10"), legacy("x-early", "x+1"), legacy("x-second", "x=20"), legacy("x-late", "x+1"),
      { ...legacy("sum", "@{1}+@{2}"), evaluationMode: "block-references", references: { version: 1, entries: [{ slot: 1, blockId: "x-early" }, { slot: 2, blockId: "x-late" }] } },
    ] };
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), { ...original, notes: [note] });
  await page.reload(); await selectPanel("notes");
  const card = page.locator(".note-card").filter({ hasText: note.title });
  const editor = () => page.getByRole("dialog", { name: "計算メモを編集", exact: true });
  const openEditor = () => activate(card.getByRole("button", { name: "編集", exact: true }));
  const editFirst = value => editor().locator('[data-block-id="x-first"]').getByRole("textbox", { name: "計算式", exact: true }).fill(value);
  const save = async () => { await activate(editor().getByRole("button", { name: "保存する", exact: true })); await expect(editor()).toHaveCount(0); };
  const raw = () => page.evaluate(() => localStorage.getItem("calculation-memo:data"));
  const savedNote = async () => (await storage()).notes.find(item => item.id === note.id);
  const before = await raw();
  await openEditor(); await activate(editor().getByRole("button", { name: "試算する", exact: true }));
  await expect(editor().getByRole("region", { name: "試算・差分プレビュー", exact: true })).toContainText("試算は未反映");
  assert.equal(await raw(), before);
  await activate(editor().getByRole("button", { name: "キャンセル", exact: true }));
  assert.equal((await savedNote()).calculationEvidence, undefined);
  await passed(prefix + ": trial preview and cancelled draft create no persisted calculation evidence");

  await openEditor();
  await activate(editor().getByRole("button", { name: "メモ全体を再計算", exact: true }));
  await activate(editor().getByRole("button", { name: "メモ全体を再計算", exact: true }));
  await expect(editor()).toContainText("計算根拠の保存待ち: 2件");
  assert.equal(await raw(), before, "Successful calculations remain unsaved until explicit save");
  await screenshot(prefix + "-evidence-unsaved-confirmations", currentScenario.width, false);
  await save();
  const first = await savedNote();
  assert.equal(first.calculationEvidence.version, 1);
  assert.equal(first.calculationEvidence.records.length, 2);
  assert.notEqual(first.calculationEvidence.records[0].id, first.calculationEvidence.records[1].id);
  const oldRecords = JSON.stringify(first.calculationEvidence.records);
  const trace = first.calculationEvidence.records[0].blocks;
  assert.deepEqual(trace.find(block => block.blockId === "x-early").inputs, [{ kind: "variable", name: "x", sourceBlockId: "x-first", value: "10" }]);
  assert.deepEqual(trace.find(block => block.blockId === "x-late").inputs, [{ kind: "variable", name: "x", sourceBlockId: "x-second", value: "20" }]);
  assert.deepEqual(trace.find(block => block.blockId === "sum").inputs.map(input => [input.sourceBlockId, input.value]), [["x-early", "11"], ["x-late", "21"]]);
  assert.equal(trace.find(block => block.blockId === "sum").result, "32");
  assert.deepEqual(first.opaque, note.opaque);
  await passed(prefix + ": repeated successful calculations append distinct saved batches with actual reassignment and ID inputs");

  await openEditor(); await editFirst("x=99"); await save();
  const changed = await savedNote();
  assert.equal(JSON.stringify(changed.calculationEvidence.records), oldRecords, "Editing a source never rewrites historical used values");
  assert.equal(changed.blocks[0].expression, "x=99");
  assert.equal(changed.blocks[0].result, 10, "No automatic recalculation at manual save");
  await passed(prefix + ": a saved source edit retains old immutable evidence and old current result without inventing new inputs");

  await activate(card.getByRole("button", { name: "詳細", exact: true }));
  const detail = () => page.getByRole("dialog", { name: note.title, exact: true });
  await activate(detail().getByRole("button", { name: "レポート出力", exact: true }));
  const report = () => page.getByRole("dialog", { name: "計算メモのレポート出力", exact: true });
  const source = report().getByRole("textbox", { name: "Markdownレポート全文", exact: true });
  const reportRaw = await raw();
  const markdown = await source.inputValue();
  assert.ok(markdown.includes("## 確定根拠の履歴") && markdown.includes("x=99") && markdown.includes("x=10"));
  assert.ok(markdown.includes("実際に使用した内部数値: 10") && markdown.includes("古い可能性"));
  await activate(report().getByRole("button", { name: "保存記録を再現検証", exact: true }));
  await expect(report()).toContainText("2件の保存記録を再現できました");
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async text => { window.__evidenceCopy = text; } } }));
  await activate(report().getByRole("button", { name: "Markdown全文をコピー", exact: true }));
  await expect(report()).toContainText("Markdown全文をコピーしました");
  assert.equal(await page.evaluate(() => window.__evidenceCopy), markdown);
  const downloaded = page.waitForEvent("download");
  await activate(report().getByRole("button", { name: ".mdをダウンロード", exact: true }));
  const download = await downloaded;
  assert.deepEqual(await readFile(await download.path()), Buffer.from(markdown, "utf8"));
  await screenshot(prefix + "-evidence-historical-report", currentScenario.width, false);
  assert.equal(await raw(), reportRaw, "Report and explicit replay verification leave saved data unchanged");
  assert.equal(await source.inputValue(), markdown);
  await activate(report().getByRole("button", { name: "閉じる", exact: true }).last());
  await activate(detail().getByRole("button", { name: "閉じる", exact: true }).last());
  await passed(prefix + ": historical report replay copy and download preserve original bytes and distinguish current stale values");

  await openEditor(); await editFirst("x=1/0");
  await activate(editor().getByRole("button", { name: "メモ全体を再計算", exact: true }));
  await expect(editor()).toContainText("計算根拠の保存待ち: 0件");
  await save();
  const failed = await savedNote();
  assert.equal(JSON.stringify(failed.calculationEvidence.records), oldRecords);
  assert.equal(failed.blocks.find(block => block.id === "sum").result, 32, "Failed batch preserves prior committed result");
  await passed(prefix + ": failed recalculation and rollback append no evidence and preserve prior saved history");

  await openEditor(); await editFirst("x=99");
  await activate(editor().getByRole("button", { name: "試算する", exact: true }));
  await expect(editor().getByRole("region", { name: "試算・差分プレビュー", exact: true })).toContainText("試算は未反映");
  assert.equal((await savedNote()).calculationEvidence.records.length, 2);
  await activate(editor().getByRole("button", { name: "結果を反映", exact: true }));
  await expect(editor()).toContainText("計算根拠の保存待ち: 1件");
  assert.equal((await savedNote()).calculationEvidence.records.length, 2);
  await save();
  const applied = await savedNote();
  assert.equal(applied.calculationEvidence.records.length, 3);
  assert.equal(JSON.stringify(applied.calculationEvidence.records.slice(0, 2)), oldRecords);
  const latest = applied.calculationEvidence.records[2].blocks;
  assert.equal(latest.find(block => block.blockId === "x-early").inputs[0].value, "99");
  assert.equal(latest.find(block => block.blockId === "sum").result, "121");
  await passed(prefix + ": only successful explicit trial application followed by save appends its actual new execution evidence");
  await page.evaluate(data => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), original);
  await page.reload(); await selectPanel("notes");
}

async function exerciseStorageProtection(prefix) {
  await stage(prefix + ": nondestructive-storage-protection");
  const original = await storage();
  const good = { id: "safe", type: "plain-calculation", title: "Synthetic safe memo", content: "fallback", createdAt: "2026-10-19T00:00:00Z", updatedAt: "2026-10-19T00:00:00Z", blocks: [{ id: "t", type: "text", content: "Safe text" }] };
  const variants = [
    ["unknown", { ...good, id: "bad", blocks: [{ id: "future", type: "geometry", payload: { untouched: [1, 2, 3] } }] }],
    ["mixed", { ...good, id: "bad", blocks: [...good.blocks, { id: "future", type: "graph", points: [1, 2] }] }],
    ["duplicate", { ...good, id: "bad", blocks: [...good.blocks, ...good.blocks] }],
    ["malformed", { ...good, id: "bad", blocks: { source: "keep me" } }],
    ["mode", { ...good, id: "bad", blocks: [{ id: "c", type: "calculation", expression: "2+3", evaluationMode: "future" }] }],
    ["missing", { ...good, id: "bad", blocks: [{ id: "t", type: "text" }] }],
    ["multiple", { ...good, id: "bad", blocks: [{ id: "f", type: "geometry" }, { id: "t", type: "text" }, { id: "t", type: "text" }] }],
  ];
  const readRaw = () => page.evaluate(() => localStorage.getItem("calculation-memo:data"));
  for (const [name, bad] of variants) {
    const raw = JSON.stringify({ ...original, notes: [good, bad] }, null, 2);
    await page.evaluate((raw) => localStorage.setItem("calculation-memo:data", raw), raw);
    await page.reload();
    const banner = page.getByRole("alert");
    await expect(banner.getByRole("heading")).toHaveText("このメモは保護されています");
    await expect(page.locator("#calculator")).toHaveAttribute("inert", "");
    await expect(banner).toContainText("保存とメモの編集を停止");
    const expectedReason = name === "duplicate" ? "メモまたはブロックIDの重複" : name === "mode" ? "対応していない計算モード" : ["malformed", "missing"].includes(name) ? "保存データの構造異常" : "対応していないブロック形式";
    await expect(banner.locator(".protection-caption")).toHaveText(expectedReason);
    // Header setting changes and keyboard input used to reach save effects.
    await page.getByLabel("テーマ", { exact: true }).selectOption("dark");
    await page.keyboard.type("12+3");
    await page.keyboard.press("Enter");
    assert.equal(await readRaw(), raw, "Invalid sibling must protect entire original dataset");
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (text) => { window.__recoveryCopy = text; } } });
    });
    await activate(banner.getByRole("button", { name: "元データをコピー", exact: true }));
    assert.equal(await page.evaluate(() => window.__recoveryCopy), raw, "Recovery copy passes exact raw bytes (test clipboard sink, not OS clipboard)");
    const downloaded = page.waitForEvent("download");
    await activate(banner.getByRole("button", { name: "原本JSONをエクスポート", exact: true }));
    const download = await downloaded;
    assert.equal(download.suggestedFilename(), "calculator-memo-original.json");
    assert.deepEqual(await readFile(await download.path()), Buffer.from(raw, "utf8"), "Downloaded original JSON must match captured UTF-8 bytes");
    assert.equal(await readRaw(), raw, "Export cannot change storage");
    await activate(banner.getByRole("button", { name: "保存データを初期化", exact: true }));
    await expect(page.getByRole("dialog")).toContainText("この操作は取り消せません");
    await activate(page.getByRole("dialog").getByRole("button", { name: "キャンセル", exact: true }));
    assert.equal(await readRaw(), raw, "Cancel reset cannot overwrite");
    if (name === "mixed") {
      await activate(banner.locator("summary"));
      for (const theme of ["light", "dark"]) {
        await page.getByLabel("テーマ", { exact: true }).selectOption(theme);
        await screenshot(prefix + "-protected-" + theme);
        const stress = await page.addStyleTag({ content: ".storage-recovery h2 { font-size: 36px !important; } .storage-recovery p, .storage-recovery summary, .storage-recovery button { font-size: 24px !important; }" });
        await screenshot(prefix + "-protected-" + theme + "-large-text");
        await stress.evaluate((element) => element.remove());
      }
      assert.equal(await readRaw(), raw, "Theme and enlarged-text checks cannot persist unsafe data");
    }
    await page.reload();
    await expect(banner).toBeVisible();
    assert.equal(await readRaw(), raw, "Reload cannot normalize/drop original blocks");
    await passed(prefix + ": " + name + " blocks protected across header/keyboard/reset-cancel/copy/exact-file-export/reload");
  }
  // Synthetic repair, not an app import feature or partial editing of an unsafe dataset.
  await page.evaluate((data) => localStorage.setItem("calculation-memo:data", JSON.stringify(data)), { ...original, notes: [good, { ...good, id: "safe-2", title: "Synthetic second safe memo" }] });
  await page.reload();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.locator("#calculator")).not.toHaveAttribute("inert", "");
  await selectPanel("notes");
  const card = page.locator(".note-card").filter({ hasText: "Synthetic safe memo" });
  await activate(card.getByRole("button", { name: "編集", exact: true }));
  await page.getByRole("dialog").getByLabel(/^タイトル/).fill("Synthetic repaired memo");
  await activate(page.getByRole("dialog").getByRole("button", { name: "保存する", exact: true }));
  await expect.poll(async () => (await storage()).notes[0].title).toBe("Synthetic repaired memo");
  await page.reload();
  await selectPanel("notes");
  await expect(page.locator(".note-card").filter({ hasText: "Synthetic repaired memo" })).toBeVisible();
  await screenshot(prefix + "-normal-memos-after-repair");
  await passed(prefix + ": repaired normal dataset supports editing/saving/reload; sibling preserved");
  assert.equal((await storage()).notes[1].title, "Synthetic second safe memo");
  // Protect the save boundary if storage changes after a successful boot.
  const changedRaw = JSON.stringify({ ...original, notes: [good, variants[0][1]] }, null, 2);
  await page.evaluate((raw) => localStorage.setItem("calculation-memo:data", raw), changedRaw);
  const theme = page.getByLabel("テーマ", { exact: true });
  await theme.selectOption((await theme.inputValue()) === "dark" ? "light" : "dark");
  await expect(page.getByRole("alert")).toContainText("保存データを読み込めませんでした");
  assert.equal(await readRaw(), changedRaw);
  await expect(page.locator("#calculator")).toHaveAttribute("inert", "");
  await passed(prefix + ": post-ready storage corruption blocks autosave and enters protection");
  // Confirm the separate existing reset path against synthetic data only.
  const raw = JSON.stringify({ ...original, notes: [variants[0][1]] });
  await page.evaluate((raw) => localStorage.setItem("calculation-memo:data", raw), raw);
  await page.reload();
  await activate(page.getByRole("button", { name: "保存データを初期化", exact: true }));
  await activate(page.getByRole("dialog").getByRole("button", { name: "初期化する", exact: true }));
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect.poll(storage).toMatchObject({ notes: [], history: [] });
  await expect(page.locator("#calculator")).not.toHaveAttribute("inert", "");
  await passed(prefix + ": explicit confirmed reset alone clears protected synthetic data");
}

async function exercise(scenario) {
  assertOwnedServer();
  currentScenario = scenario;
  const { width, height, isMobile, hasTouch, deviceScaleFactor } = scenario;
  const prefix = scenario.id;
  const record = { ...scenario, browserVersion: browser.version(), startedAt: new Date().toISOString(), status: "running" };
  activeScenarioRecord = record;
  metadata.scenarios.push(record);
  await stage(prefix + ": browser-context");
  browserErrors = [];
  context = await browser.newContext({ viewport: { width, height }, isMobile, hasTouch, deviceScaleFactor, locale: "ja-JP", timezoneId: "Asia/Tokyo", colorScheme: "light", serviceWorkers: "block" });
  verifyBrowserSource = captureBrowserSource(context, { origin, directory: "dist-pages", condition: selected.id });
  await context.route("**/*", (route) => {
    if (new URL(route.request().url()).origin !== origin) {
      browserErrors.push({ type: "blocked-external-request", url: route.request().url() });
      return route.abort();
    }
    return route.continue();
  });
  await context.addInitScript(() => {
    window.__guiTouchStarts = 0;
    document.addEventListener("touchstart", () => { window.__guiTouchStarts += 1; }, { passive: true });
  });
  const traceStart = performance.now();
  await context.tracing.start({ screenshots: false, snapshots: true, sources: true });
  metadata.timings.trace.push({ operation: "start", durationMs: performance.now() - traceStart });
  page = await context.newPage();
  page.setDefaultTimeout(10000);
  page.on("pageerror", (error) => browserErrors.push({ type: "pageerror", message: error.message }));
  page.on("console", (message) => { if (message.type() === "error") browserErrors.push({ type: "console", message: message.text() }); });
  page.on("response", (response) => { if (response.status() >= 400) browserErrors.push({ type: "http", status: response.status(), url: response.url() }); });
  await stage(prefix + ": served-provenance");
  await page.goto(base);
  const served = await page.evaluate(async () => {
    const response = await fetch("./__gui_provenance.json", { cache: "no-store" });
    if (!response.ok) throw new Error("GUI provenance not served");
    return response.json();
  });
  assert.deepEqual(served, metadata.servedIdentity);
  await passed(prefix + ": browser fetched exact SHA/branch/run provenance from built output");
  await expect.poll(storage).toMatchObject({ notes: [], history: [] });
  await assertHorizontalFit();
  const backspace = button("1文字削除");
  const standardKey = page.locator(".key-grid .calc-key.number").first();
  const [backspaceBounds, standardKeyBounds] = await Promise.all([backspace.boundingBox(), standardKey.boundingBox()]);
  assert.ok(backspaceBounds && standardKeyBounds, "Backspace and standard calculator keys must be visible");
  await expect(backspace).toHaveText("⌫ 戻す");
  assert.ok(backspaceBounds.height >= standardKeyBounds.height, "Backspace must be at least as tall as a standard key");
  if (hasTouch) {
    assert.ok(backspaceBounds.width >= 44 && backspaceBounds.height >= 44, "Mobile Backspace must meet the minimum 44px touch target");
  }
  await passed(prefix + ": backspace label and rendered touch target match standard key height");
  record.environment = await page.evaluate(() => ({ userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints, coarsePointer: matchMedia("(pointer: coarse)").matches, innerWidth, devicePixelRatio }));
  assert.equal(record.environment.innerWidth, width, "Viewport meta must preserve CSS width");
  if (hasTouch) {
    // Linux Playwright WebKit 26 reports maxTouchPoints=0 even with touch
    // emulation enabled. Record it without spoofing; actual tap delivery is required.
    assert.ok(record.environment.coarsePointer, "Mobile context must expose a coarse pointer");
    await activate(button("1"));
    await expect(page.locator(".lcd-result")).toHaveText("1");
    record.touchStarts = await page.evaluate(() => window.__guiTouchStarts);
    assert.ok(record.touchStarts > 0, "Mobile activation must deliver real browser touch events");
    await passed(prefix + ": mobile viewport/coarse pointer and touch event delivery confirmed");
  }
  await exerciseHeader(prefix);
  await stage(prefix + ": arithmetic-history-error-recovery");
  const cases = [
    { keys: ["1", "2", "足す", "3", "4"], expression: "12 ＋ 34", result: "46" },
    { keys: ["9", "引く", "4"], expression: "9 − 4", result: "5" },
    { keys: ["7", "掛ける", "6"], expression: "7 × 6", result: "42" },
    { keys: ["8", "割る", "2"], expression: "8 ÷ 2", result: "4" },
  ];
  for (const [index, sample] of cases.entries()) {
    await activate(button("すべて消去"));
    for (const key of sample.keys) await activate(button(key));
    await activate(button("計算する"));
    await expect(page.locator(".lcd-result")).toHaveText(sample.result);
    await expect(page.locator(".lcd-expression")).toHaveText(sample.expression);
    await selectPanel("history");
    await expect(page.locator(".history-item")).toHaveCount(index + 1);
    await expect(page.locator(".history-item").first()).toContainText("= " + sample.result);
  }
  await activate(button("すべて消去"));
  for (const key of ["1", "割る", "0", "計算する"]) await activate(button(key));
  await expect(page.locator(".lcd-result")).toHaveText("Error");
  await expect(page.locator(".history-item")).toHaveCount(4);
  await expect(button("単独計算メモを作成")).toBeDisabled();
  await activate(button("すべて消去"));
  await expect(page.locator(".lcd-result")).toHaveText("0");
  const history = page.locator(".history-item").filter({ has: page.locator(".history-formula span", { hasText: "12 ＋ 34" }) });
  await activate(history.getByRole("button", { name: "戻す", exact: true }));
  await expect(page.locator(".lcd-expression")).toHaveText("12 ＋ 34");
  await expect(page.locator(".lcd-result")).toHaveText("34"); // Editing state, not recomputation.
  await expect(button("単独計算メモを作成")).toBeDisabled();
  await passed(prefix + ": all four arithmetic operations, four history entries, error recovery, editable history restore");
  await screenshot(prefix + "-arithmetic-history");
  await stage(prefix + ": single-memo-save-cancel-edit");
  await activate(history.getByRole("button", { name: "単独計算メモ", exact: true }));
  const dialog = page.getByRole("dialog");
  await assertHorizontalFit();
  await dialog.getByLabel("タイトル", { exact: false }).fill("Synthetic single memo");
  await dialog.getByLabel("前提・補足", { exact: false }).fill("Synthetic data only.");
  await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
  await selectPanel("notes");
  const single = page.locator(".note-card").filter({ hasText: "Synthetic single memo" });
  await expect(single).toBeVisible();
  await expect(single).toContainText("= 46");
  await activate(single.getByRole("button", { name: "編集", exact: true }));
  await dialog.getByLabel("タイトル", { exact: false }).fill("Discard this synthetic edit");
  await activate(dialog.getByRole("button", { name: "キャンセル", exact: true }));
  await expect(dialog).toHaveCount(0);
  await expect(single).toBeVisible();
  await expect(page.getByText("Discard this synthetic edit")).toHaveCount(0);
  await activate(single.getByRole("button", { name: "編集", exact: true }));
  await dialog.getByLabel("タイトル", { exact: false }).fill("Synthetic single memo edited");
  await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
  await expect(single).toContainText("Synthetic single memo edited");
  await passed(prefix + ": single memo saved, cancelled edit discarded, subsequent edit saved");
  await stage(prefix + ": block-memo-save");
  await activate(page.locator("#notes-panel").getByRole("button", { name: "＋ 新規作成", exact: true }));
  await activate(dialog.getByRole("button").filter({ hasText: "BLOCKS / MARKDOWN" }));
  await dialog.getByLabel("タイトル", { exact: false }).fill("Synthetic block memo");
  await activate(dialog.getByRole("button", { name: "＋ 文章", exact: true }));
  await dialog.getByLabel("Markdown文章").fill("Synthetic block text.");
  await activate(dialog.getByRole("button", { name: "＋ 旧変数計算", exact: true }));
  await assertHorizontalFit();
  await dialog.getByLabel("計算式", { exact: true }).fill("2*(5+3)");
  await expect(dialog.locator(".calculation-expression code")).toHaveText("2*(5+3)");
  await expect(dialog.locator(".calculation-live-result strong")).toHaveText("= 16");
  await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
  await expect(page.locator(".note-card")).toHaveCount(2);
  await assertSavedMemoContents();
  async function assertSavedMemoContents() {
    const block = page.locator(".note-card").filter({ hasText: "Synthetic block memo" });
    await expect(block).toBeVisible();
    await expect(block.locator(".text-block")).toHaveText("Synthetic block text.");
    await expect(block.locator(".calculation-block code")).toHaveText("2*(5+3)");
    await expect(block.locator(".calculation-block strong")).toHaveText("= 16");
    await expect(single).toContainText("Synthetic data only.");
    await expect.poll(storage).toMatchObject({ notes: [
      { type: "plain-calculation", title: "Synthetic block memo", blocks: [
        { type: "text", content: "Synthetic block text." },
        { type: "calculation", expression: "2*(5+3)", displayExpression: "2*(5+3)", evaluationMode: "note-variables", result: 16, resultText: "16", error: null },
      ] },
      { type: "calculation", title: "Synthetic single memo edited", expression: "12+34", result: 46, resultText: "46", note: "Synthetic data only." },
    ] });
  }
  await passed(prefix + ": block memo text and calculation saved");
  await stage(prefix + ": reload-persistence-visible-panels");
  await expect.poll(storage).toMatchObject({ notes: [{ title: "Synthetic block memo" }, { title: "Synthetic single memo edited" }] });
  const before = await storage();
  await page.reload();
  await selectPanel("notes");
  await expect(page.locator(".note-card")).toHaveCount(2);
  await expect(single).toBeVisible();
  await assertSavedMemoContents();
  const after = await storage();
  assert.deepEqual(after.notes, before.notes);
  assert.deepEqual(after.history, before.history);
  await screenshot(prefix + "-persisted-memos");
  await activate(single.getByRole("button", { name: "詳細", exact: true }));
  await expect(dialog).toContainText("= 46");
  await activate(dialog.getByRole("button", { name: "閉じる", exact: true }).last());
  await expect(dialog).toHaveCount(0);
  await selectPanel("history");
  await expect(page.locator(".history-item")).toHaveCount(4);
  await expect(page.locator(".history-item").first()).toBeVisible();
  await screenshot(prefix + "-persisted-history");
  await passed(prefix + ": both memos/history preserved across reload; panels and detail modal actively exercised");
  await stage(prefix + ": trailing-number-edit-regression");
  await activate(button("すべて消去"));
  for (const key of ["1", "2", "引く", "3", "4"]) await activate(button(key));
  await expect(page.locator(".lcd-result")).toHaveText("34");
  await activate(button("符号反転"));
  await expect(page.locator(".lcd-result")).toHaveText("-34");
  await activate(button("符号反転"));
  await expect(page.locator(".lcd-result")).toHaveText("34");
  await activate(button("現在の数値を消去"));
  await expect(page.locator(".lcd-expression")).toHaveText("12 −");
  for (const key of ["5", "計算する"]) await activate(button(key));
  await expect(page.locator(".lcd-result")).toHaveText("7");
  await expect.poll(async () => (await storage()).history[0]).toMatchObject({ expression: "12-5", result: 7 });
  // Existing post-equals numeric re-entry and chained calculation remain supported.
  for (const key of ["掛ける", "2", "計算する"]) await activate(button(key));
  await expect(page.locator(".lcd-result")).toHaveText("14");
  await activate(button("3"));
  await expect(page.locator(".lcd-expression")).toHaveText("3");
  await activate(button("すべて消去"));
  // Keyboard input shares the same trailing-number display and CE behavior.
  await page.keyboard.type("12-3.");
  await activate(button("符号反転"));
  await expect(page.locator(".lcd-result")).toHaveText("-3");
  await activate(button("現在の数値を消去"));
  await page.keyboard.type("0.5");
  const beforeDecimalCalculationId = (await storage()).history[0]?.id;
  await page.keyboard.press("Enter");
  await expect(page.locator(".lcd-result")).toHaveText("11.5");
  await screenshot(prefix + "-trailing-number-edit");
  // Settle the preceding explicit calculation before the URL no-write baseline.
  await waitForStoredCalculation(beforeDecimalCalculationId, "12-0.5", 11.5);
  // Memo-Nexus URL input is still editable and does not evaluate/store automatically.
  const beforeUrl = await storage();
  await page.goto(base + "?expr=" + encodeURIComponent("12--34"));
  await expect(page.locator(".lcd-result")).toHaveText("-34");
  assert.deepEqual((await storage()).history, beforeUrl.history);
  await expect(button("単独計算メモを作成")).toBeDisabled();
  await activate(button("符号反転"));
  await activate(button("計算する"));
  await expect(page.locator(".lcd-result")).toHaveText("-22");
  await expect.poll(async () => (await storage()).history[0]).toMatchObject({ expression: "12-34", result: -22 });
  await passed(prefix + ": binary subtraction preserved by sign/CE, decimal keyboard replacement, chained/re-entry and URL history checks");
  await stage(prefix + ": after-equals-state-transitions");
  async function confirmed15() {
    await activate(button("すべて消去"));
    await page.keyboard.type("12+3");
    const previousId = (await storage()).history[0]?.id;
    await activate(button("計算する"));
    await expect(page.locator(".lcd-result")).toHaveText("15");
    await waitForStoredCalculation(previousId, "12+3", 15);
    await expect(button("単独計算メモを作成")).toBeEnabled();
  }
  async function noteDisabled() {
    await expect(button("単独計算メモを作成")).toBeDisabled();
    await selectPanel("notes");
    await activate(page.locator("#notes-panel").getByRole("button", { name: "＋ 新規作成", exact: true }));
    await expect(page.getByRole("dialog").getByRole("button", { name: /SINGLE RESULT/ })).toBeDisabled();
    await page.keyboard.press("Escape");
  }
  for (const edit of ["1文字削除", "現在の数値を消去"]) {
    await confirmed15();
    const historyBeforeEdit = (await storage()).history;
    await activate(button(edit));
    await expect(page.locator(".lcd-expression")).toHaveText("12 ＋");
    await expect(page.locator(".lcd-result")).toHaveText("0");
    await noteDisabled();
    await activate(button("4"));
    assert.deepEqual((await storage()).history, historyBeforeEdit);
    await expect(page.locator(".lcd-expression")).toHaveText("12 ＋ 4");
    await activate(button("計算する"));
    await expect(page.locator(".lcd-result")).toHaveText("16");
    await expect.poll(async () => (await storage()).history[0]).toMatchObject({ expression: "12+4", result: 16 });
  }
  await confirmed15();
  await page.keyboard.press("Backspace");
  await page.keyboard.type("4");
  await page.keyboard.press("Enter");
  await expect(page.locator(".lcd-result")).toHaveText("16");
  await confirmed15();
  await activate(button("符号反転"));
  await expect(page.locator(".lcd-result")).toHaveText("-3");
  await noteDisabled();
  await activate(button("符号反転"));
  await noteDisabled();
  await activate(button("符号反転"));
  await activate(button("計算する"));
  await expect(page.locator(".lcd-result")).toHaveText("9");
  await activate(button("単独計算メモを作成"));
  await dialog.getByLabel("タイトル", { exact: false }).fill("Synthetic edited result");
  await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
  await expect.poll(async () => (await storage()).notes.find((note) => note.title === "Synthetic edited result")).toMatchObject({ expression: "12+-3", result: 9, resultText: "9" });
  await passed(prefix + ": BS/CE/sign/keyboard edits invalidate confirmation and both memo entrances; recalculated memo stores new result");
  await confirmed15();
  await page.keyboard.type("+2=");
  await expect(page.locator(".lcd-result")).toHaveText("17");
  await page.keyboard.type("=");
  await expect(page.locator(".lcd-result")).toHaveText("17");
  await activate(button("."));
  await expect(page.locator(".lcd-expression")).toHaveText("0.");
  await activate(button("5"));
  await activate(button("計算する"));
  await expect(page.locator(".lcd-result")).toHaveText("0.5");
  await activate(button("7"));
  await expect(page.locator(".lcd-expression")).toHaveText("7");
  await activate(button("計算する"));
  await activate(button("現在の数値を消去"));
  await expect(page.locator(".lcd-expression")).toHaveText("0");
  await expect(page.locator(".lcd-result")).toHaveText("0");
  await activate(button("足す"));
  await expect(page.locator(".lcd-expression")).toHaveText("0");
  await noteDisabled();
  for (const repair of ["現在の数値を消去", "1文字削除", "fresh-digit"]) {
    await activate(button("すべて消去"));
    await page.keyboard.type("8/0=");
    await expect(page.locator(".lcd-result")).toHaveText("Error");
    await noteDisabled();
    if (repair !== "fresh-digit") await activate(button(repair));
    await activate(button("2"));
    await activate(button("計算する"));
    await expect(page.locator(".lcd-result")).toHaveText(repair === "fresh-digit" ? "2" : "4");
  }
  await screenshot(prefix + "-after-equals-recovery");
  await passed(prefix + ": chained/repeated equals, decimal/digit re-entry, empty CE, and zero-division CE/BS/digit recovery");
  await stage(prefix + ": small-result-chain-and-imported-editing");
  const notesBeforeChains = (await storage()).notes;
  for (const negative of [false, true]) {
    await activate(button("すべて消去"));
    await page.keyboard.type((negative ? "-" : "") + "1/10000000=");
    await expect(page.locator(".lcd-result")).toHaveText(negative ? "-0.0000001" : "0.0000001");
    // Web Locks persistence is asynchronous: settle the intentional calculation
    // before proving that the following operator-only edit does not save history.
    await expect.poll(async () => (await storage()).history[0]).toMatchObject({
      expression: (negative ? "-" : "") + "1/10000000", result: negative ? -1e-7 : 1e-7,
    });
    const historyBeforeChain = (await storage()).history;
    await activate(button("掛ける"));
    await noteDisabled();
    await expect(page.locator(".lcd-expression")).not.toContainText("e");
    assert.deepEqual((await storage()).history, historyBeforeChain);
    await activate(button("2"));
    await activate(button("計算する"));
    await expect(page.locator(".lcd-result")).toHaveText(negative ? "-0.0000002" : "0.0000002");
    await expect.poll(async () => (await storage()).history[0]).toMatchObject({
      expression: (negative ? "-" : "") + "0.0000001*2", result: negative ? -2e-7 : 2e-7,
    });
  }
  // The generated decimal remains editable; sign and CE must not target an exponent.
  await activate(button("足す"));
  await activate(button("1文字削除"));
  await activate(button("符号反転"));
  await expect(page.locator(".lcd-result")).toHaveText("0.0000002");
  await noteDisabled();
  await activate(button("計算する"));
  await activate(button("単独計算メモを作成"));
  await dialog.getByLabel("タイトル", { exact: false }).fill("Synthetic tiny result");
  await activate(dialog.getByRole("button", { name: "保存する", exact: true }));
  await expect.poll(async () => (await storage()).notes[0]).toMatchObject({
    expression: "0.0000002", result: 2e-7, resultText: "0.0000002", title: "Synthetic tiny result",
  });
  assert.deepEqual((await storage()).notes.slice(1), notesBeforeChains);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await assertHeaderFit("small-result-chain-capture");
  await screenshot(prefix + "-small-result-chain");
  await activate(button("足す"));
  await activate(button("1文字削除"));
  await activate(button("現在の数値を消去"));
  await expect(page.locator(".lcd-expression")).toHaveText("0");
  await noteDisabled();
  const beforeImported = await storage();
  for (const [imported, edited] of [["12 * - 34 ", "12 * 2"], ["12 × − 34 ", "12 × 2"]]) {
    await page.goto(base + "?expr=" + encodeURIComponent(imported));
    await expect(page.locator(".lcd-result")).toHaveText("-34");
    assert.deepEqual((await storage()).history, beforeImported.history);
    await noteDisabled();
    await activate(button("計算する"));
    await expect(page.locator(".lcd-result")).toHaveText("-408");
    await activate(button("符号反転"));
    await expect(page.locator(".lcd-result")).toHaveText("34");
    await noteDisabled();
    await activate(button("現在の数値を消去"));
    await activate(button("2"));
    const beforeImportedCalculationId = (await storage()).history[0]?.id;
    await activate(button("計算する"));
    await expect(page.locator(".lcd-result")).toHaveText("24");
    await waitForStoredCalculation(beforeImportedCalculationId, edited, 24);
    // A new URL navigation must preserve all stored items, with no automatic history.
    beforeImported.history = (await storage()).history;
  }
  assert.deepEqual((await storage()).notes, beforeImported.notes);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await assertHeaderFit("imported-negative-edit-capture");
  await screenshot(prefix + "-imported-negative-edit");
  await passed(prefix + ": positive/negative tiny result chain, editable decimal, exact history/memo payload and imported whitespace/Unicode signs");
  await stage(prefix + ": parentheses-percent-and-error-boundaries");
  for (const sample of [
    { expression: "(2+3", correction: ")", result: "5", savedExpression: "(2+3)" },
    { expression: "12+", correction: "*2", result: "24", savedExpression: "12*2" },
  ]) {
    await activate(button("すべて消去"));
    const snapshot = await storage();
    await page.keyboard.type(sample.expression + "=");
    await expect(page.locator(".lcd-result")).toHaveText("Error");
    await noteDisabled();
    assert.deepEqual((await storage()).history, snapshot.history);
    const beforeCorrectionId = (await storage()).history[0]?.id;
    await page.keyboard.type(sample.correction + "=");
    await expect(page.locator(".lcd-result")).toHaveText(sample.result);
    await waitForStoredCalculation(beforeCorrectionId, sample.savedExpression, Number(sample.result));
  }
  await page.keyboard.type("(50+50)="); // Left parenthesis starts fresh after equals.
  await expect(page.locator(".lcd-result")).toHaveText("100");
  await page.keyboard.type("%"); // Postfix percent edits the original expression.
  await noteDisabled();
  await page.keyboard.type("=");
  await expect(page.locator(".lcd-result")).toHaveText("1");
  await activate(button("現在の数値を消去")); // Closed parentheses retain existing conservative editing contract.
  await noteDisabled();
  await page.keyboard.type("=");
  await expect(page.locator(".lcd-result")).toHaveText("1");
  const beforeFinalCalculationId = (await storage()).history[0]?.id;
  await page.keyboard.type("+2=");
  await expect(page.locator(".lcd-result")).toHaveText("3");
  await waitForStoredCalculation(beforeFinalCalculationId, "1+2", 3);
  const beforeFinalReload = await storage();
  await page.goto(base);
  await selectPanel("notes");
  await expect(page.locator(".note-card").filter({ hasText: "Synthetic tiny result" })).toContainText("0.0000002");
  assert.deepEqual((await storage()).history, beforeFinalReload.history);
  assert.deepEqual((await storage()).notes, beforeFinalReload.notes);
  await passed(prefix + ": failed expressions corrected without history side effects, fresh parentheses, postfix percent and final persistence");
  await exerciseBasicMath(prefix);
  await exerciseVariables(prefix);
  await exerciseFormulaLibrary(prefix);
  await exerciseFormulaReports(prefix);
  await exerciseFormulaQuotes(prefix);
  await stage(prefix + ": formula-audit-storage");
  await exerciseAuditStorage({ page, context, base, expect, passed, prefix, assertHorizontalFit });
  await stage(prefix + ": formula-audit-fixed-record");
  await exerciseAuditFixedRecord({ page, context, base, expect, passed, prefix, assertHorizontalFit, activate });
  await stage(prefix + ": formula-audit-record-comparison");
  await exerciseAuditRecordComparison({ page, context, base, expect, passed, prefix, assertHorizontalFit, activate });
  await stage(prefix + ": formula-audit-comparison-insertion");
  await exerciseAuditComparisonInsertion({ page, context, base, expect, passed, prefix, assertHorizontalFit, activate, screenshot });
  await stage(prefix + ": formula-audit-comparison-navigation");
  await exerciseAuditComparisonNavigation({ page, context, base, expect, passed, prefix, assertHorizontalFit, activate, screenshot });
  await stage(prefix + ": formula-audit-roundtrip-navigation");
  await exerciseAuditRoundtripNavigation({ page, context, base, expect, passed, prefix, assertHorizontalFit, activate, screenshot });
  await stage(prefix + ": formula-audit-item-navigation");
  await exerciseAuditItemNavigation({ page, base, expect, passed, prefix, assertHorizontalFit, activate });
  await stage(prefix + ": formula-audit-body-item-navigation");
  await exerciseAuditBodyItemNavigation({ page, context, base, expect, passed, prefix, assertHorizontalFit, activate });
  await exerciseFormulaStatusFilters(prefix);
  await exerciseFormulaDetailRefresh(prefix);
  await exerciseFormulaTimeline(prefix);
  await exerciseIdentification(prefix);
  await exerciseFormulaExecution(prefix);
  await exerciseBlockExtraFields(prefix);
  await exerciseBlockReferences(prefix);
  await exerciseDefaultIdCalculations(prefix);
  await exerciseCalculationDiagnostics(prefix);
  await exerciseDependencyGraphNavigation(prefix);
  await exerciseCalculationTrials(prefix);
  await exerciseNestedPercent(prefix);
  await exerciseMarkdownReports(prefix);
  await exerciseCalculationEvidence(prefix);
  await exerciseSavedRecordComparison(prefix);
  await exerciseStorageProtection(prefix);
  assert.deepEqual(browserErrors, [], "Browser errors, HTTP errors, or unexpected external requests");
  await passed(prefix + ": zero browser/runtime/network errors");
  validateScenarioCoverage(metadata, metadata.expectedSha, false);
  const traceStop = performance.now();
  await context.tracing.stop(); // Keep pre-failure history while running; do not compress/export successful traces.
  metadata.timings.trace.push({ operation: "stop-discard-success", durationMs: performance.now() - traceStop });
  record.status = "passed"; record.finishedAt = new Date().toISOString();
  await verifyBrowserSource();
  await context.close(); context = null; page = null;
}
try {
  metadata.sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  if (process.env.CI) assert.ok(metadata.expectedSha, "CI requires exact PR head SHA");
  if (metadata.expectedSha) assert.equal(metadata.sha, metadata.expectedSha, "Checkout must equal PR head");
  metadata.branch ||= execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { encoding: "utf8" }).trim();
  metadata.servedIdentity = { sha: metadata.sha, branch: metadata.branch, run: metadata.run, attempt: metadata.attempt };
  // Generated only into the already-built local test output, never public/ or application source.
  assert.deepEqual(JSON.parse(await readFile("dist-pages/__gui_provenance.json", "utf8")), metadata.servedIdentity, "Coordinator must prepare the exact served identity before workers launch");
  await stage("browser-tool-import");
  const playwright = await import("@playwright/test");
  expect = playwright.expect;
  metadata.playwright = JSON.parse(await readFile(new URL("./node_modules/@playwright/test/package.json", import.meta.url), "utf8")).version;
  await stage("preview-startup");
  log = createWriteStream(output + "/preview.log");
  server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--config", "vite.pages.config.ts", "--host", "127.0.0.1", "--port", String(port), "--strictPort"], { stdio: ["ignore", "pipe", "pipe"] });
  server.stdout.pipe(log); server.stderr.pipe(log);
  let startupOutput = "";
  server.stdout.on("data", (chunk) => {
    startupOutput = (startupOutput + chunk.toString()).slice(-4096);
    if (stripVTControlCharacters(startupOutput).includes(base)) serverReady = true;
  });
  server.on("error", (error) => { metadata.serverError = String(error); });
  await expect.poll(async () => {
    assert.equal(server.exitCode, null, "Preview exited before readiness; inspect preview.log");
    assert.equal(server.signalCode, null, "Preview terminated before readiness");
    assert.equal(metadata.serverError, undefined);
    if (!serverReady) return 0; // Only this child can supply the ready signal.
    try { const response = await fetch(base); metadata.previewProbe = { status: response.status }; return response.status; } catch (error) { metadata.previewProbe = { error: String(error), cause: String(error.cause || "") }; return 0; }
  }, { timeout: 30000 }).toBe(200);
  assertOwnedServer();
  await stage("browser-launch");
  for (const scenario of [selected]) {
    await stage(scenario.id + "-launch");
    browser = await playwright[scenario.engine].launch();
    await exercise(scenario);
    await browser.close(); browser = null;
  }
  assertOwnedServer();
  metadata.status = "passed"; metadata.stage = "complete";
} catch (error) {
  metadata.status = "failed";
  if (activeScenarioRecord?.status === "running") {
    activeScenarioRecord.status = "failed";
    activeScenarioRecord.finishedAt = new Date().toISOString();
    activeScenarioRecord.failureStage = metadata.stage;
  }
  metadata.failure = { message: String(error.message || error), stack: String(error.stack || error), stage: metadata.stage,
    classification: metadata.stage.includes(":") ? "test-or-application: requires diagnosis" : "environment-or-configuration: requires diagnosis" };
  metadata.errors = browserErrors;
  if (page) await page.screenshot({ path: output + "/failure.png", fullPage: true }).catch((cause) => { metadata.screenshotError = String(cause); });
  process.exitCode = 1;
  console.error(error);
} finally {
  if (context) {
    const traceStop = performance.now();
    await context.tracing.stop({ path: output + "/failure-trace.zip" }).catch((error) => { metadata.traceError = String(error); });
    metadata.timings.trace.push({ operation: "stop-export-failure", durationMs: performance.now() - traceStop });
  }
  if (browser) await browser.close().catch((error) => { metadata.closeError = String(error); });
  if (server && server.exitCode === null) {
    const exited = once(server, "exit"); server.kill("SIGTERM");
    await Promise.race([exited, new Promise((resolve) => { const timer = setTimeout(resolve, 3000); timer.unref(); })]);
    if (server.exitCode === null) server.kill("SIGKILL");
  }
  if (log) log.end();
  metadata.finishedAt = new Date().toISOString();
  metadata.resourcesAtEnd = runtimeResources();
  metadata.timings.stages.push({ name: metadata.stage, durationMs: performance.now() - stageStarted });
  await persist();
}
