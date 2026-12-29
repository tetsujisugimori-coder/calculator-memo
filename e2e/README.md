## PR #71 Backspace追加後の正式GUI契約（2026-12-29 JST・候補）

過去節の1128 checksは当時の契約。現候補は **1134 checks（既存1128＋各条件1件×6）、592 geometry、132 PNG、touch条件ごと1344操作、6条件**。既存の書込み安全検査・故障対照・正式GUIの失敗判定を変更しない。Backspaceの表示・寸法を各条件で検査し、touch時は44×44 CSS px以上を要求する。正式CIでの実測は未確定。

# Stage 3A 独立受入

`node e2e/run-selective-safety-gui.mjs` は既存正式GUIと別の8条件（Chromium/WebKit ×375/390 ×light/dark）を実行する。CSS200%に加えて対象textのcomputed font-sizeを実測して2倍にする対照、原文保持候補/直前再検証、STALEと明示再生成、長ID/数式/未知field、touch/Space/フォーカス復帰、44px/横幅/クリッピング、app set/remove/clear各0・全保存原文不変を検査する。実OS文字拡大の検査ではない。

実行ごと `gui-evidence/stage3a-<HEAD>-<UTC>-<UUID>/` を非recursive mkdirで新設し、provenance（SHA/tree/dirty/bundle/run/attempt）、結果、PNG3枚/条件・失敗traceを保存する。再実行で以前のdirectoryを使わない。job15分/GUI5分、成果物7日。欠測・signal・失敗は非0。`selective-safety-ci.node-test.mjs` は独立契約で、既存正式6/1128/592/132/3workers/30分を変更しない。PR #115の5/6欠測やUNKNOWN原因を局所成功で解決しない。実機Safari/VoiceOver/OS文字拡大/softkeyboardはNOT_TESTED。

# PR GUI regression

## Stage 3B-3: UNKNOWN後の正式GUI契約（2026-11-06 JST）

レポート確認保存への合成quota例外は、mutation開始後のためUNKNOWN/HOLDとする。失敗時とAPI回復後の明示1600ms観測窓の両方で、setItem試行が1回のまま、保存原文が完全一致し、タイトル・Markdown・備考・根拠IDのdraftを保持し、通常保存と確認保存を無効にしていることを検査する。同じruntimeでの再試行を期待せず、明示reload後に保存済みレポートをUIで開き、未保存の備考と根拠リンクを再入力した新しい明示操作で、従来のロック待機・確認履歴検査を続ける。製品HOLDの解除APIや保存fixtureの差替えは使わない。

**1128 checks・592 geometry・132 PNG・6条件は不変更。touch条件の実操作数は1337→1344（+7）**。増分はUNKNOWN後のMarkdown編集1、reload後のライブラリを開く1・レポートを開く1・Markdown編集1・根拠欄を開く1・selectをtapする1・根拠追加1。すべて既存activate経由のnative touchで記録し、この区間も厳密に7回を照合する。従来assert、画像地点、geometryを減らさない。旧1337のartifactを新契約で成功扱いしない負対照を追加した。過去節の1337は旧契約の記録であり、現在の判定は本節とci-contract.mjsに従う。

正式header stressの721/800pxは、次のgrid行にあるメモ操作へsticky電卓が重なる実レイアウト問題の修正に合わせ、computed position=static、scroll前後のdocument座標不変、メモ行の非重なり、スクロール後の新規作成ボタンの有効性・viewport内・中心hit-testを検査する。1365pxでは従来のstickyとheader下28±1pxを維持する。721/800/1365×200/100%の検査地点、既存screenshot/geometry数は減らさず、メモ操作のprobeは追加click/tapを発生させない。これは保存契約の緩和ではない。

原REDはHEAD715808cの正式6条件artifactに残し、改訂コードの正式成功は新HEADの原artifact再集約でのみ判定する。Node負対照はブラウザ成功の代用ではない。

## 選択復元計画（第2段階）の独立受入

`node e2e/run-selective-restore-plan-gui.mjs` は所有loopback previewとexact HEADの配信照合後、Chromium/WebKit ×375/390 ×light/dark・CSS200%の8条件を実行する。UNCHANGED事前検証PASS、ADDの構造PASS/原文保持BLOCKED、選択/別page/同タブ/読取失敗/ファイル変更の失効、keyboard Space・focus復帰、長ID・44px・横幅、current/recovery/other原文不変・app set/remove/clear=0を検査。2PNG/条件、失敗時trace、進捗JSONを保存する。独立workflow `selective-restore-plan.yml`（15分job/GUI5分）で既存正式6/1128/592/132/3workers/30分と別評価。実機Safari/VoiceOver/OS文字拡大/ソフトキーボードは未検証。自己検証であり独立レビューではない。

## PR #113 fixed quote overflow regression

`node e2e/quote-overflow.mjs . narrow --expect-fit --causal --negative-control` replays the exact synthetic storage, two quote UUIDs/timestamps and 1844-character inserted bodies from run 41192402203. The diagnostic fixes generation only in the test page; production UUIDs, clocks and storage formats remain unchanged. It records visible versus closed-details geometry/styles, all-character ranges and isolated temporary causal interventions. The repaired paragraph alone receives `line-break:anywhere`; restoring its old line breaking must expose overflow in the fixed non-touch 390px condition.

`node e2e/run-quote-overflow.mjs` adds eight independent native emulated-touch cases: Chromium/WebKit × 375/390 × light/dark at CSS200%. Each checks the unchanged strict horizontal-fit predicate and every inserted byte, two UUID calls, zero app localStorage set/remove/clear calls, and exact stored values. An owned loopback preview returns HEAD/tree/dirty and bundle digest identity. The independent `quote-overflow` job uses pinned dependencies and preserves its results, traces and PNGs in a separate artifact. It does not replace the formal six scenarios, 1128 checks, 592 geometry points, 132 PNGs, three workers, 30-minute job or successful-formal-trace suppression. Physical-device limitations remain unchanged. [Cause and local evidence](../docs/maintenance/pr113-quote-overflow-20261101/README.md).

## JSONバックアップの別枠GUI（2026-10-30 JST）

既存の1128検査群・592 geometry・132 PNG・touch各1337・6条件・3 workers・30分は変更しない。別段階 `backup-gui` で Chromium/WebKit の375・390pxとlight/darkの計8条件を、CSS 200%・touchで検査する。合成データの出力JSON原文と保存前後、日時付きfilename、44px操作、横はみ出し、別pageの変更による失効を確認する。別段階の結果は既存件数に加算せず、保存結果・ログをCI artifactsで確認する。ダウンロードイベントは端末の保存完了やiPhone実機Safariを意味しない。失敗時の表示・未保存状態との非干渉・同一ターンABAは別の単体／統合テストで扱う。

## 本文確認中の前後移動・追加受入条件（2026-10-28 JST）

追加契約は **1128検査群（既存1092＋本文側36）、geometry592箇所、代表PNG132枚、成功trace0**。既存6条件・3 workers・30分上限を維持。touch条件ごとのnative activationは **1337回（既存1306＋31）**。最終HEAD CIでの確認前に成功を意味しない。

`audit-body-item-navigation.mjs` は各条件6群を追加する。①同じ保存記録を参照する異なる引用出現を本文側で移動し、隣接する追跡不能な旧差分を飛ばさず、拒否時の現在位置/選択/強調を保持。②現在filterと本文順を再利用し、移動後の現在項目へ詳細・filter・focusを復帰。③keyboard/touch、両themeとCSS200%、端の非循環とfocus保持。④本文ABA後の失効と明示照合後選び直し。⑤別pageからの実storage更新で強調/位置失効・保持本文保護。⑥1件の両端無効、終了/再表示/0件の状態破棄。既存固定A/B資料の正式回帰は削減しない。

透過Storageラップで原本読取/保存の追加回数を確認し、fixture設置・独立writer以外の保存を禁止する。元bytes（snapshot/確認履歴を含む）と本文を比較し、ラップ・合成データはfinallyで復元。新保存領域やアプリ内テストフックは使用しない。新チェック地点は既存の厳密な横はみ出し検査のみ、画像数・既存geometryを減らさない。実機iPhone Safari/VoiceOver/OS文字拡大未検証、既存WebKit時間変動を解決済みとしない。

2026-10-28 18:43 JST


## 点検項目の前後移動・追加受入条件（2026-10-28 JST）

今回の追加契約は **1092検査群（従来1056＋前後移動36）、geometry592箇所、代表PNG132枚、成功時trace出力0**。既存の6条件・3 worker・30分上限は不変。touch条件は **1306回のnative activation（従来1270＋今回36）**。これは要求件数であり、最終HEADの正式CI成功を先取りするものではない。

`audit-item-navigation.mjs` は各条件に6群を追加する。①正常引用と追跡情報なし差分を本文順に飛ばさずたどり、端で循環せずfocusを保持。②選択後の連続本文往復とlight/dark CSS200%操作。③絞り込み時の出現保持・件数位置更新・対象外選択の明示解除。④native textareaでABA編集後の失効と明示再取得後の未選択。⑤1件時の両端無効と閉鎖・再表示。⑥0件時に位置や前後操作を捏造しない。異なる引用IDは同じ記録・式情報を参照する。Enter/Spaceのkeyboard検証は36回のdriver click/tap/selectとは別計数。

通常移動で原本取得が増えないことを確認するため、`Storage.prototype.getItem` を透過ラップして対象keyの読取数を数え、保存bytesは元getterで比較する。アプリの取得・解析・状態判定を代替しない。ラップと合成保存内容は `finally` で復元する。レイアウトは既存の厳密な横はみ出し検査を使い、過去のgeometry/画像を削減せず、新しい撮影地点は追加しない。

期待値・待機上限・workflow時間・ブラウザ条件・保存保護は緩和しない。実機iPhone Safari・VoiceOver・OS文字拡大は未検証で、CSS200%・Linux Playwright WebKitを代替証明にしない。最終実行の証拠と、新機能試験のRED/GREENは、既存不具合の再現・修正と区別して記録する。

2026-10-28 16:40 JST

## Current Issue #98 roundtrip acceptance (2026-10-27 JST)

The required contract is now **1056 groups (1014 prior groups retained + 42 roundtrip groups), 592 geometry checkpoints (580 retained + 12), 132 representative PNGs (126 retained + 6), and zero successful traces**. The same six Chromium/WebKit contexts, three workers and 30-minute job remain unchanged. Each touch context now requires 1270 native activations (1216 retained + 54). These are required acceptance counts, not a claim that the final-HEAD formal CI has already passed; exact-run results belong in the PR verification record.

`audit-roundtrip-navigation.mjs` adds seven groups per context: (1) repeated material/A/B roundtrips with original detail and focus restored, and both themes at CSS 200%; (2) independent quote occurrences with filter, list scroll and focus restored; (3) prefix/suffix edits revalidated before navigation; (4) deleted/duplicate targets refused without changing selection, held body or saved bytes; (5–6) separate-page storage update/deletion expires return authority while retaining the draft; (7) explicit roundtrip end and a later audit close clear temporary state. The existing scanners remain the candidate authority. Equal-looking prose with distinct valid IDs is tested separately from prohibited duplicate IDs.

The helper uses 54 real scenario-driver activations, including one native select activation before `selectOption`; mobile uses tap. Four additional keyboard key presses (Enter navigation, Enter return, Enter reopen, Escape close) are counted separately from the 54 native driver activations; keyboard focus restoration is asserted. Body edits use the native textarea input path. Storage writes are limited to synthetic fixture setup and an isolated same-origin writer page. No expected outcome, previous test, timeout, browser condition or failure check was weakened. Two layout checkpoints are added per context; the light-theme temporary-target image is retained and the dark checkpoint retains geometry only. CSS root font-size stress is not native OS text enlargement, and WebKit is not physical iPhone Safari or VoiceOver.


Current Issue #94 fixed comparison insertion acceptance: **972 groups (966 previous groups retained + 6 ambiguous-terminator regressions), 568 geometry checkpoints (562 retained + 6 preview checkpoints), 120 representative PNGs (114 retained + 6 preview images), and zero successful traces**, across the unchanged six conditions and three workers within the existing 30-minute job. Historical counts below describe their own revisions; completion evidence must identify the actual tested HEAD.

PR #95 P2 adds one group per condition after the eight insertion groups below: real editor input containing outer A / material start / early same-ID end / internal B / actual end. Both selection controls must retain eligible outer A and exclude B, the inventory must be incomplete with no inferred evidence, and held text and saved storage must remain unchanged. Two extra real activations make the helper total 71 and the mobile scenario total 1172. No existing check, geometry checkpoint, screenshot, wait threshold, browser condition or worker is removed or relaxed. LF/CRLF/CR and broader malformed-boundary cases remain separately covered by unit/StrictMode tests; this new native group does not claim OS text-size or physical-device coverage.

The new `audit-comparison-insertion.mjs` adds eight acceptance groups in each condition: (1) exact existing export bytes in the full insertion preview, direction/Unicode/long IDs, cancel focus and both-theme 200% layout; (2) selected prose retained, insertion and exact dedicated undo without persistence; (3) self-reference exclusion and refusal to delete duplicated material after editing; (4–5) real second-page saved-report update/deletion while CalculatorApp retains its draft, including the saved-body uncertainty after explicit source refresh; (6) acquisition/swap invalidation and reversed direction; (7) reason-bearing incomparable zero-item insertion, explicit save and real reload; (8) rejection inside an already protected comparison material. After the independent P2 review, a known-unsafe undo is not offered: the edited body and visible non-operation reason are asserted instead of tapping an ineligible control. All eight acceptance groups remain; this removes one invalid operation, not a verification. The original eight groups use 69 real button activations per condition; the additional boundary group raises the helper total to 71 (mobile scenario total 1172). The helper has a local exact activation-count assertion, and does not replace UI actions with DOM content writes. Direct storage writes are restricted to synthetic fixture setup and the independent writer page. Selection setup uses the textarea selection API, not a body rewrite. Additional live layout assertions reuse the existing strict predicate; the existing 562 named geometry checkpoints / 114 PNGs remain intact, with one newly retained insertion-preview screenshot and geometry checkpoint per condition (568 / 120 total). These show the new full-preview surface at 200% with a test-only identity overlay. Unit/integration tests carry the larger malformed-envelope, capacity, position-generation and stale-action matrix; these eight browser groups do not claim to exhaust it.

Every ordinary `pull_request` runs `.github/workflows/verify-pr-gui.yml`, including draft PRs and forks (subject to GitHub's normal approval policy). This workflow never deploys. It uses only `contents: read`, no repository secrets, no `pull_request_target`, and no persisted checkout credential. The production Pages workflow is separate and unchanged.

## Coverage and identity

The job checks out the exact PR head (not the synthetic merge commit), runs existing unit tests, lint, TypeScript, normal build, and Pages build. Pinned Playwright drives six fresh, synthetic-only contexts:

| Engine | CSS viewport | Mobile / touch | DPR | Activation |
| --- | --- | --- | --- | --- |
| Chromium | 1365×1000 | false / false | 1 | mouse click |
| Chromium | 390×1000 | false / false | 1 | mouse click |
| Chromium | 390×844 | true / true | 3 | locator.tap |
| Chromium | 375×667 | true / true | 2 | locator.tap |
| WebKit | 390×844 | true / true | 3 | locator.tap |
| WebKit | 375×667 | true / true | 2 | locator.tap |

These are explicitly configured browser contexts, not certified device models. Runtime user agent, viewport, DPR, touch capability, engine version and scenario timestamps are recorded. The mobile scenarios assert coarse-pointer/touch support and observe an actual `touchstart` delivered by the browser for every mobile activation. `navigator.maxTouchPoints` is recorded, not used as a cross-engine acceptance gate: the pinned Linux WebKit reports 0 despite enabled touch emulation. No browser property is spoofed. Every UI button/tab activation uses `locator.tap` in mobile contexts (no forced clicks). Existing keyboard regressions still run separately; `fill` and keyboard calls do not test the iOS software keyboard.

Each scenario actively exercises:

- Issue #5 Backspace acceptance: the visible `⌫ 戻す` button is at least as tall as a standard key in every context; touch contexts at 375px and 390px also require a 44×44px minimum target. Existing click/tap and keyboard deletion checks remain active. This adds one named acceptance check per context without adding a touch activation or screenshot.

- Optional confirmation remarks: 500 UTF-16 units (including Japanese, emoji, newlines and HTML/Markdown-looking text), visible 501-unit rejection without truncation, canceled-close and ordinary-save draft retention, injected quota UNKNOWN with unchanged raw storage and zero retry after API recovery, explicit reload and UI draft reconstruction, a new confirmation held at the Web Locks boundary with disabled input, and clearing only after successful explicit confirmation. Timeline checks distinguish absent legacy remarks from newly saved empty remarks, preserve exact plain text and line breaks, and retain the existing two-theme 200% layout/read-only checks. These extend existing checks without adding screenshots or changing successful-trace policy.

- Calculation evidence: preview/cancel cannot persist records; two explicit recalculations append two batches only after save; actual legacy/ID inputs, old records after source edits, failed rollback, explicit trial apply and save, report copy/download and read-only reproduction verification. Existing six engines/viewports and screenshot/trace budgets are unchanged.

- Header guide text stays on one line inside its button; wordmark/actions fit the header and viewport without overlap, with unobstructed hit-test centers
- Guide and actual native theme select have at least 44px touch height; the guide opens after activation, with search/category/scroll/close checks; the native select receives a real click/tap before programmatic option selection and theme state/persistence checks
- Sticky header controls remain reachable after page scrolling and guide reopen/close; Chromium desktop and WebKit 375 additionally probe 320/360/414/540/720/721px header geometry

- Addition, subtraction, multiplication, division, and four history entries
- Division-by-zero error display, no invalid history entry, clear/recovery
- History restore into editing state, with the existing last-number display (not automatic recalculation)
- Single-calculation memo save, cancelled edit, successful subsequent edit
- Block memo with text and a calculation block
- Saved block text, expression and result checked in rendered cards and storage, before and after reload
- Both memo types and history unchanged after reload
- Visible history/notes panels, narrow-screen tab switching, and detail modal open/close
- Trailing-number sign/CE edits preserving subtraction, decimal keyboard replacement, chained/re-entry calculation and URL input/history checks
- Basic math via the normal calculator expression textbox: right-associative `2^3^2`, `-2^2` versus `(-2)^2`, `sqrt`, `abs`, `pi`, `e`, and a combined expression
- Rounded LCD/result text and unrounded internal numeric history/memo values are checked separately (`sqrt(2)` and `2*pi` use independent `Math` expectations, tolerance 4 × machine epsilon × max(1, |expected|), tight enough to detect storage of rounded display text)
- Expression edits and history restores invalidate confirmed results; `^` keyboard input after equals continues from the result
- Disallowed function, wrong arity, constant-call syntax, negative square root, unsafe-magnitude and unsupported math/percent-mixing errors leave history/memos unchanged; corrected expression input recovers
- Math single-memo save/re-edit, block live preview/save/recalculation, URL expression receipt without automatic evaluation, and exact stored values plus rendered results after reload
- Unexpected console/page errors, HTTP errors, and non-loopback requests fail the test
- Document/body horizontal overflow at initial display, memo dialogs and screenshot checkpoints fails the test
- After-equals BS/CE/± edits, disabled memo entrances, recalculated memo payload, repeated/chained equals and zero-division recovery
- Small positive/negative result chaining without exponent syntax, exact history/memo values, editable chained operands, whitespace/Unicode-sign URL editing, parentheses error correction and simple postfix percent
- All four Issue #19 nested/leading-decimal percent expressions through ordinary calculation, URL import, saved single-memo editing and saved legacy-block recalculation, with exact stored values and reload persistence

The harness checks `git rev-parse HEAD` against the PR head SHA. Only after the Pages build, it generates `dist-pages/__gui_provenance.json` with exact SHA, branch, run and attempt; each browser fetches and compares it. No test marker is added to `public/` or application source. Screenshots have a clearly labeled test-only overlay that is immediately removed; provenance JSON and trace retain the unambiguous identity.

This is automated Chromium and Playwright WebKit, not interactive Cloud Browser access or physical iPhone Safari. Playwright WebKit on Linux is useful engine coverage, but it does not run the shipping Safari app or iOS. Real-device software keyboard, Safari bars, safe areas/notches, pinch/scroll gestures, OS background/foreground restoration, private browsing and long-term storage eviction remain unverified. It does not cover every responsive width, all calculator edge cases, all corrupted-storage formats, security, or full accessibility acceptance. Screenshots are evidence, not visual-diff assertions. This job tests the PR head in isolation; it does not prove the prospective merge commit works. PR authors can modify this test code and workflow; provenance is useful diagnostic evidence, not a tamper-proof security gate against malicious PRs.

## Reproduce locally

Use Node 22.13.0 and a clean checkout of the desired commit. Run from the repository root:

```sh
npm ci --ignore-scripts
npm test
npm run lint
npx --no-install tsc --noEmit
npm run build
npm run build:pages
npm ci --prefix e2e --ignore-scripts
node e2e/node_modules/playwright/cli.js install --with-deps chromium webkit
node e2e/smoke.mjs
```

On supported Linux CI, `install --with-deps` installs the browser's official OS dependencies. Local installation may require administrative permission; do not bypass a permission denial. Test output is in ignored `gui-evidence/`. Six workers use fixed isolated loopback ports `4280`–`4285`, each requiring a free port and terminating its own preview. At most three workers run concurrently on the same runner (explicit owner approval, 2026-10-26 JST; earlier two-worker history below is retained). It never reuses an existing server. Do not run with real user browser profiles or storage.

## Reproducibility

The application lockfile stays unchanged. GUI tooling has its own committed `e2e/package-lock.json`, installed with `npm ci`, pinning Playwright 1.56.1 and its browser revision. Workflow actions are pinned to reviewed commit SHAs, Node to 22.13.0, and the runner family to `ubuntu-24.04`. GitHub's runner image and system packages still receive upstream updates: actual image/version, Node and browser versions are recorded, so this is bounded reproducibility, not a bit-identical VM guarantee. Browser locale, timezone, color scheme, dimensions and fresh-storage conditions are explicit. There are no automatic whole-test retries or expected-value rewrites to turn failures green. Playwright assertions use bounded DOM auto-waiting, and explicit polling waits for storage and preview readiness.

## Find evidence and diagnose failures

Open the PR's **Checks → Checks and Chromium GUI → Summary** and follow the artifact link, or open the associated Actions run's artifacts. Seven-day artifacts contain:

- `ci-outcomes.json`: success/failure/skipped for install/check/build/browser stages, even if GUI never starts
- `provenance.json`: exact SHA and last observed GUI phase, passed checks, browser errors, failure stack and diagnostic category when the harness starts
- Representative screenshots for each engine/mobile/width scenario; every historical screenshot geometry checkpoint still runs. Failed contexts retain a pre-started DOM/action/network trace and failure screenshot when available; successful traces are not exported.
- Install, unit, lint, types, both build, browser-install, GUI and preview logs

Download the ZIP, inspect screenshots and provenance, and use `node e2e/node_modules/playwright/cli.js show-trace <trace.zip>` locally. No report or trace is published as a website. Artifacts inherit repository access; in this public repository any signed-in GitHub reader may download them. Keep all data synthetic. Do not put secrets, authentication state or user data in logs/screenshots/traces.

A failed stage is a fact; root cause is not inferred from an assertion alone. Distinguish environment/setup failures, bad test expectations/selectors, and application regressions using source, logs, screenshots and traces. Record the failed SHA/run before making an authorized test correction. Fix application behavior in a separate scoped change rather than weakening a correct assertion. Earlier temporary proof runs failed because their test expectations disagreed with existing restore/full-width-symbol behavior; the explicit expectations here document that existing contract.

The browser route guard covers routed browser HTTP requests; it is not a runner-wide network sandbox and does not constrain dependency installation or every browser transport. PR code still runs on GitHub’s isolated hosted runner.

A passing job is not a vulnerability audit. Existing dependency-advisory warnings need separate assessment. No merge, production deployment, branch protection, secret or permission setting is changed by this framework.

## Development history and PR checklist

Follow the repository [AGENTS.md](../AGENTS.md). Before opening a PR, decide whether [LOG.md](../LOG.md) needs an update (normally yes); if not, explain why in the PR body. Record the change, reason, validation result and exact SHA/run links, related issues/PR, and unresolved limitations. Link to artifacts and stage logs instead of copying them. Keep earlier findings and distinguish changed decisions and constrained alternatives. LOG.md is historical evidence, not the source of current agent rules. After the final documentation commit, verify that commit's check result in the PR; do not reuse a previous SHA's passing result.

## Mobile acceptance boundary

The existing check name `Checks and Chromium GUI` is retained to avoid silently changing a potential required-check identifier; its workflow now includes mandatory WebKit scenarios as well. A WebKit install/launch/assertion failure fails the same job. There is no optional-success fallback. The `scenarios` array in provenance records each started scenario and its completion; a failure stops that worker, while other independent workers continue without retries. The aggregate fails unless all six exact conditions, acceptance-check counts, all 490 screenshot geometry checkpoints (including all 448 historical checkpoints), and touch counts pass. Missing scenarios are never success.

Use the recorded exact PR SHA and the downloaded screenshots/traces for review. The next complementary acceptance step is physical iPhone Safari: repeat input/edit/error recovery and both memo saves, inspect the software keyboard and portrait/landscape scrolling, close/reopen Safari and confirm persistence using only synthetic data. No external device-hosting account or public preview service is required or created by this PR.

Official references: [Playwright emulation](https://playwright.dev/docs/emulation), [WebKit and Safari distinction](https://playwright.dev/docs/browsers#webkit). Version-specific behavior is constrained by the committed Playwright 1.56.1 lockfile; the online documentation may describe newer releases.

## Issue #16 responsive header boundary

The header wraps whole groups when their intrinsic width no longer fits, rather than squeezing Japanese action labels. Its height follows content. This is a general layout rule, not a 375px-only breakpoint. Geometry is recorded under each scenario’s `headerGeometry`; `*-header.png` and `*-guide.png` supplement the existing calculator/history/memo screenshots. Theme popup activation is a real click/tap; option selection uses Playwright selectOption, not a claimed native iOS picker gesture.

The real application additionally runs 721/800/1365px header text-size stress in Chromium and WebKit, at 200% and then 100% computed font sizes. It scrolls 250px and back, checking a 28px (±1px) gap between the sticky header and calculator after growth and shrink. A temporary 2000px workspace-height fixture supplies sufficient scroll range so the sticky parent's end does not confound the offset test; the fixture, font overrides and viewport are restored afterward. The 721px expanded/restored screenshots and `stickyGeometry` preserve this evidence. This is not a claim about native browser text zoom or iPhone Safari.

The first implementation left the calculator at a fixed 104px sticky offset, introducing overlap when the header grew. A matched baseline comparison exposed this regression; the header border-box height now updates a CSS custom property through a scoped ResizeObserver. Calculation/persistence state is unaffected, and the observer is disconnected on cleanup.

## Basic-math evidence

The new math checks run in every existing six-context scenario after the prior regressions, preserving their fixed entry-count assertions. Named `*-basic-math-history`, `*-basic-math-domain-error`, `*-basic-math-block-editor`, `*-basic-math-persisted-memos`, and `*-basic-math-url-history` screenshots complement each scenario's trace. Expression text is entered with `fill`; equals, restore, save, edit and tabs still use the shared mouse/touch activation helper. This does not verify a physical iOS keyboard.

The basic-math checks keep function/constant/power mixing with percent unsupported. Separate Issue #19 coverage below verifies nested postfix percent; the existing simple-percent regressions remain intact.

## Formula-library evidence

Each of the existing six contexts additionally exercises definition registration, invalid syntax rejection, edit cancellation, detail selection, editing, delete confirmation/cancellation/undo, reload persistence, and unchanged notes/history. The six contexts remain Chromium desktop 1365px, Chromium non-touch narrow 390px, Chromium touch 390px/375px, and WebKit touch 390px/375px; WebKit desktop and physical iPhone Safari are not covered.

`*-formula-library` and `*-formula-library-controls` capture the long-title/long-expression layout and the scrolled lower controls separately. `*-formula-library-{dark,light}-text-stress` uses the actual theme selector and temporary 200% computed font sizes in the detail section to check wrapping and reachable controls. This is layout stress, not native iOS text zoom. Numeric evaluation is deliberately absent: saved definitions may contain unbound variables or numerically invalid expressions, and the result label remains uncomputed.

## Identification-display evidence

Each existing context checks the unset responsive default across the 720px boundary, all three saved modes across resize/reload, actual label positioning and transparent backgrounds in none mode, and both themes. `*-identification-{labels,color,none}-{light,dark}` screenshots and traces supplement formula-library text-size stress. The native input retains cursor movement; invalid syntax clears the semantic preview, unknown names remain variable references, and registered names are never treated as callable references. Registration rename/delete and help dialog keyboard isolation/focus return are also covered. Synthetic keyboard events and computed font-size stress do not verify physical iPhone input, OS IME, accessibility tools, or native zoom.

## Registered-formula execution evidence

After the prior regressions, every existing context runs four execution checks with synthetic definitions and a synthetic note scope. Tests cover AST-derived fields (including a registered title identical to a variable), explicit scope import, missing/invalid/out-of-range inputs, division by zero, non-real/non-finite results and recovery, zero-variable expressions, input-change invalidation, unfinished-draft reload, immutable definitions, rename/change/delete lifecycle, and explicit history/memo transfer. The numeric expectations use fixed arithmetic and JavaScript Math independently of the application evaluator. Restoring transferred history and calculating again must reproduce the recorded result. Saved history snapshots remain unchanged after library edits/deletion.

`*-execution-confirmed`, `*-execution-{light,dark}-inputs` `*-execution-{light,dark}-result` and scrolled `*-execution-{light,dark}-controls` screenshots record input/result separation and narrow layout with temporary 200% computed font sizes. Buttons use the shared real click/tap helper; field values use Playwright fill. At 200% text size in both themes, the lower memo button must enter the viewport, then history transfer is activated and its exact numeric value and raw input snapshot are checked in saved storage. Help dismissal must preserve inputs and the execution dialog. These checks do not claim physical iPhone Safari, native software keyboard, real OS IME or native zoom verification.

## Non-destructive notes/block recovery
The six contexts additionally check unknown/mixed/duplicate/malformed blocks, exact raw storage retention after setting/keyboard attempts and reload, raw recovery-copy argument with a synthetic clipboard sink (not system clipboard), cancelled and explicit confirmed reset, and normal editing/saving after synthetic repair. All fixtures are synthetic. A protected sibling blocks the whole single-key dataset; this is not partial editing.

PR #34追加レビュー: 既知計算ブロックのproofRef/sourceId/入れ子metadataを合成保存データへ付け、legacy/変数双方の無変更編集保存、別文章の編集、追加・削除、下/上移動、式エラーと復帰、再読込で保持を検査する。計算結果assertionと付随情報assertionを分離。付随情報は画面表示せず保存値で比較し、意味的有効性は評価しない。


## 保護理由と原本エクスポート（Issue #35）
既存6条件それぞれで未知type、既知/未知混在、重複ID、不正blocks、未知evaluationMode、必須項目欠落、複数異常を検証。キャプションの原因分類、元JSONファイルのUTF-8バイト完全一致、コピー、reset取消、再読み込み、ヘッダー/全体キー経由の保存拒否を確認する。混在データでは詳細説明を開きライト/ダーク、CSS文字拡大でスクリーンショットと横あふれを確認する。ダウンロードはPlaywrightの保存ファイル検査でありiPhone SafariのダウンロードUI実機検証ではない。OS文字拡大、実clipboard、実データは扱わない。


## ID-reference default and execution-plan evidence

The existing legacy GUI regressions now explicitly press **＋ 旧変数計算**. Their numerical, reassignment, live-edit and save assertions are unchanged: they still test the compatibility mode rather than assuming the standard add action remains legacy.

A new `default-id-calculations` stage runs in all existing six Chromium/WebKit contexts. It creates standard **＋ 計算** blocks, selects a source by its visible label (not internal-ID entry), and verifies save/reload before any manual evaluation leaves null results. Manual evaluation checks `sqrt(2)` raw precision, edited old-result retention, forward reference after reorder, and stable saved target IDs. Explicit legacy additions test ordered `x=3`, `x=x+1` and a new ID consumer. An ID divide-by-zero rolls back all results without turning unrelated blocks' own error fields into errors; correction and reload recover the same values. Both themes at 200% computed text size check the expanded add toolbar for horizontal fit.

`*-default-id-editor` and `*-default-id-{light,dark}-toolbar` screenshots supplement the trace and exact-head provenance. These are synthetic browser checks, not physical iPhone Safari or native text zoom. Execution-plan ordering and diagnostic-code equivalence are separately covered by unit tests; this GUI stage does not infer those internals from displayed values.

The earlier reference GUI case selects its own block ID, so its diagnostic expectation is now **自己参照** rather than the old generic **循環参照**. This follows the requested separate self/cycle diagnosis; its rollback assertions are unchanged.

The failed-attempt UI additionally distinguishes the source’s **今回の計算エラー** and its ID consumer’s **今回の依存エラー** from the memo-wide rollback notice. Unrelated blocks have no local diagnostic. `*-default-id-own-error` and `*-default-id-unrelated-rollback` capture the distinction. Attempt diagnostics are transient, clear on editing and are absent after dialog reopen; saved JSON remains unchanged in shape.

## Calculation state and diagnostic detail evidence

Each existing browser context exercises a three-level ID chain and an unrelated
calculation through the real editor. It checks direct-change versus potential
impact badges, retained old results, static syntax diagnostics before execution,
actual numeric failure and definite ID-downstream errors after an explicit
recalculation, and a single memo-wide rollback notice without labeling the
unrelated block as failed. Saving and reloading a stale memo must report unknown
change provenance rather than reconstructing an invented edit history; correcting
and successfully recalculating clears the derived pending state.

The accessible i button is opened and closed, a diagnostic source link focuses the
actual source card, and Mermaid output is exposed as a read-only string with a
copy action. Export must not save or calculate the draft. Both themes at 200% root
font size cover label/detail wrapping and a minimum 44px i-button hit area.
`*-diagnostics-*` screenshots distinguish the inspected states. These are
synthetic fixtures, not real user data, and do not claim native iOS text zoom or
VoiceOver acceptance. The prior per-card rollback assertion is intentionally
moved to the single memo-wide notice; its arithmetic and rollback expectations
are unchanged.

## Dependency-graph navigation evidence

Each of the same six browser contexts renders the real, locally bundled Mermaid
diagram for a synthetic manual memo with duplicate expression labels, a
multistage ID chain, an unrelated calculation, a legacy-variable dependency and
a non-calculation block.
The harness checks the SVG's exact raw block-ID mapping, rendered labels and state
classes against the read-only Mermaid source, plus the dependency-edge count.
Computed SVG stroke styles must keep uncertain legacy edges dotted and definite
ID edges solid after sanitization.
Mouse clicks or real browser touch taps select existing cards by ID, scroll/focus
the card and highlight only that card. Enter and Space activation are also
checked separately. The expression input is focused only through the explicit
edit action; this does not claim to test an iOS software keyboard.
Geometry and center hit-testing must show the selected card's navigation/edit
controls inside the unobstructed modal viewport after layout settles, without
test-driven scrolling to repair navigation. Recorded `graphSelectionGeometry`
keeps that evidence alongside the screenshots.

Selection survives reordering two same-label blocks. Deleting the selected block
removes its node and selected details, reports deletion and does not redirect to
another block. Graph-selected error details must match the existing card details,
and source links return to the actual source card. Opening/closing the diagram,
zooming, selecting, inspecting details and copying preserve rendered numerical
results, validity labels, saved notes and history. A temporary storage-write
observer also rejects redundant writes. The copy test uses a synthetic clipboard
sink to compare exact strings, not the operating-system clipboard.

Both actual themes at 200% root font size check wrapping, 44px zoom controls and
the diagram's bounded internal scroll area without document/modal horizontal
overflow. Internal scrolling is programmatic; native iOS pinch/drag gestures,
Safari chrome, VoiceOver and physical devices remain unverified. The 375px and
390px contexts and all previous regressions remain mandatory.

A valid 24-node/276-edge DAG deterministically exceeds the 256-edge drawing
budget. Its fallback must keep the block list, card navigation and complete
Mermaid copy available without calculation or saving. This checks the bounded
drawing fallback, not a browser download outage or arbitrary Mermaid exception.
Named `*-graph-selected-card`, `*-graph-error-detail`,
`*-graph-{light,dark}-enlarged`, `*-graph-{light,dark}-enlarged-selection`
and `*-graph-limit-fallback` screenshots accompany the existing exact-head
provenance and traces.

## Trial / difference preview regression

Every one of the six existing contexts additionally creates a synthetic manual memo with a three-stage ID chain, an unrelated block, an internal-precision probe, and a legacy variable block. It checks:

- Trial leaves rendered held results and serialized storage unchanged, with a `Storage.prototype.setItem` spy establishing zero data-key writes (not merely unchanged values).
- Direct / affected / unrelated labels and independent expected `+20`, `+20`, `+40` differences; a small nonzero internal-value difference is not hidden by display rounding.
- Edit, reorder, block addition and deletion disable old Apply. Shared i diagnostics navigate by ID without changing values.
- Apply changes the editor draft only. Separate Save persists full internal values and unknown block metadata; reload removes transient trial state.
- Legacy-phase failure makes ID numeric work unattempted; ID failure and its downstream remain distinguishable, cannot apply, and preserve old results.
- Light/dark 200% text, card/panel horizontal geometry, actual touch activations, keyboard i activation, and screenshots of success and failure.

The full unit suite separately covers snapshot/generation guards and late asynchronous completion. These GUI scenarios do not pretend that the current synchronous numeric evaluator is a remote/long-running calculation, or that Linux WebKit is physical Safari.


## CI measurement and evidence policy (PR #43)

`smoke.mjs` coordinates six isolated `scenario.mjs` processes, at concurrency three (owner-approved 2026-10-26 JST).
Each has a fresh browser/context/storage, a unique port and evidence directory.
The coordinator writes the built-output identity once before starting workers;
workers read and verify it. Configuration, exact SHA, all acceptance counts,
geometry checkpoints and mobile touch counts are validated before discarding a
successful live trace, then validated again as a complete six-condition suite.
No app assertion, expectation, stability wait, test condition or touch action is
removed. Browser launches remain per worker to avoid sharing mutable globals.

All screenshot checkpoints run `assertHorizontalFit` before the independent
capture policy. Eighteen representative checkpoints per condition cover the
header/guide, formula controls, numeric/variable/reference diagnostics, rollback,
change detail, graph navigation/error/fallback, trial success/failure/large text,
and protected storage recovery. On aggregate failure, inspect workers and each worker/provenance.json: aggregate
scenarios/checks are populated only after complete-suite success.
The full list and captured/omitted status are in
`screenshotCheckpoints`; omission is not an omitted geometry assertion. Other
geometry and theme assertions still run. Earlier sections describe checkpoint
names, not a promise to retain every corresponding PNG on success.

Trace starts before page creation with DOM snapshots, action history, network
and sources. Continuous screencast images are disabled; representative PNGs and
failure PNG remain. On a test failure the live trace is exported, retaining the
operations before the error. Starting trace only after failure is not used.
Successful traces are stopped without export/compression. Failures during setup
or after tracing has already ended may have no trace; provenance records that
stage rather than inventing one. This policy intentionally trades continuous
video-like images for DOM/action reconstruction and selected real images.

`run-stage.mjs` records each command's wall time, exact exit/signal and logs;
logging failure also fails the stage. Scenario timings separate geometry,
PNG capture and overlay overhead, and record stage/trace start/stop API times.
Trace API timings do not isolate ongoing snapshot overhead. The aggregate
records wall time and sum of worker durations, not CPU time or billed VM-minutes.
The CI GUI command additionally records GNU time process-tree user/system CPU,
elapsed time and peak RSS in gui-resources.log; old runs lack comparable CPU data.
`inventory.json` gives pre-upload byte counts and largest files. Upload uses
compression level 0 because PNG and trace ZIP data are already compressed; actual
ZIP size and upload-step duration must be obtained from the Actions artifact/log.
Upload and compression timings are not independently observable from that step.

npm download caching keys both committed lockfiles; `npm ci` still installs from
locks. Playwright revision remains pinned and browser/system dependencies are
installed on the runner; no browser-cache hit is assumed. App and e2e lockfiles,
required check name, timeout 30 minutes, retention seven days, permissions and
production deployment configuration are unchanged.

Run `node --test e2e/ci-contract.node-test.mjs` for isolated failure/coverage
contracts. After build/browser installation, `node e2e/failure-probes.mjs <output-directory>`
executes GUI-operation, screenshot and SHA negative controls in a separate temp
copy. It injects faults only into that copy and requires nonzero exit plus
appropriate evidence. A real GitHub artifact-service outage is not simulated by
these local probes. See [measured baseline and limitations](../docs/agent/ci-optimization.md).


## Graph comparison and trial integration (PR #44)

The existing graph-navigation and trial-preview fixtures now also verify the
comparison mode in all six contexts. Their original acceptance assertions remain.
The trial fixture adds one dependent zero-multiply block to distinguish structural
influence with an unchanged value from an unrelated block. The new checks cover
changed and indirectly affected values, stable-ID added/removed edges, comparison
Mermaid copy and rendered labels/edges, trial invalidation before another explicit
trial, and failed/unattempted numerical comparisons. Selection cannot apply or
save results. Deleted historical nodes cannot navigate, and oversized comparisons
retain the existing safe fallback. Both themes at 200% text retain horizontal-fit
checks.

The complete contract is 384 named acceptance checks and 454 screenshot geometry
checkpoints across six contexts. One new representative `*-graph-trial-comparison`
PNG per context supplements the prior 18, for 114 success PNGs total. All old
geometry checkpoints still execute; success trace export remains disabled and
pre-failure tracing is unchanged. The exact touch count is enforced by the same
fail-closed coverage contract. These browser-emulated conditions still do not
claim physical iPhone Safari or native OS text zoom coverage.


### P2: graph entry after deleting every calculation

The deletion regression extends the existing trial stage in all six contexts with
four named checks: partial A→B→C deletion and surviving-ID navigation; full A→B
deletion with historical nodes/edge and no navigation, writes or stale trial;
a new stable ID after full deletion; and no graph for a text-only baseline/draft.
The full-deletion entry assertion fails on the pre-fix current-only render guard.
The complete P2 contract was 408 acceptance checks, 460 horizontal-fit
checkpoints, and 671 touch activations per touch context. The new
`*-graph-all-deleted` checkpoint checks geometry without retaining a success PNG:
114 representative PNGs and zero success trace exports remain unchanged.

## Nested postfix percent regression (Issue #19)

Every existing context evaluates `((50+50))% = 1`, `(50+(25+25))% = 1`,
`(5%+5%)% = 0.001`, and `.5% = 0.005` through the ordinary expression textbox,
URL `expr`, single-memo edit/save, and legacy calculation-block live recalculation.
URL receipt remains unconfirmed and cannot add history until explicit equals.
Synthetic existing-format single and block notes load unchanged before editing;
all four corrected expressions retain their exact stored numbers and displayed
results. Both memo types survive reload, opaque block fields and absent legacy
mode metadata are preserved, and memo recalculation does not create calculator
history. The existing dependency-graph and trial regressions remain unchanged.

Four named checks and two geometry-only checkpoints per context extend the
fail-closed contract to 432 acceptance checks and 472 horizontal-fit checkpoints.
The exact mobile touch count is 698 per touch context (27 more than P2).
`*-nested-percent-block-editor` and `*-nested-percent-persisted-memos` still run
horizontal-fit assertions but do not retain success PNGs. The six contexts,
114 representative PNGs, no automatic retries, pre-started failure traces and
zero exported success traces are unchanged. This remains browser emulation,
not physical iPhone Safari validation.


## Saved Markdown report regression

The saved block-note report stage adds five checks per context: mixed source order
with distinct stored/internal values and exact copy/download bytes; visible failure
handling and fresh persisted-source lookup; cancelled draft/unreflected trial
exclusion; light/dark 200% text controls; and refusal of unknown protected source.
Synthetic clipboard sinks verify payload and failure handling, not OS clipboard.
Real browser downloads are read back byte-for-byte, not claimed as OS save success.
Three new geometry-only checkpoints per context preserve representative PNG policy
and success-trace discard. Expected totals become 462 GUI checks, 490 geometry
checkpoints and 729 touch activations per mobile context. These are fail-closed
coverage expectations; actual execution results are recorded separately in LOG/CI.


## Report provenance regression (Issue #49)

The existing report fixture now includes multi-stage ID references, an unused
reference mapping, and legacy variable reassignment. Two additional named checks
per context verify direct source body positions, current saved internal/display
values and states, uncertain legacy candidates, and explicitly unavailable
calculation-time inputs. A later persisted source expression changes while its
old numeric result remains; neither it nor its consumers may be certified.
The existing byte-for-byte copy/download and no-storage-write assertions cover
the enriched report. Cancelled drafts, unapplied trials, protected data, both
themes and 200% text remain checked.

The expected contract is 474 GUI checks, 490 geometry checkpoints and 729 touch
activations per mobile context. No new browser activations or success PNGs are
added: the six contexts, 114 representative PNGs, zero exported success traces,
and all existing acceptance checks remain. These are expected counts, not a
claim of execution; actual results are recorded in LOG and exact-HEAD CI.


## Pending persistence navigation regression

One additional check per context holds a synthetic Web Locks write boundary while
two consecutive registered-formula draft edits occur. It checks the pending notice,
unchanged persisted data, and cancellation of a synthetic cancelable beforeunload
event. After releasing the write, the exact latest inputs must be persisted and the
notice/guard clear before a real browser reload verifies restoration. This checks
the application's guard, not a native leave-page dialog or OS durability.
Expected totals are 516 acceptance checks and 502 geometry checkpoints; the six
contexts, 754 touch activations per mobile context, 114 representative PNGs, two
workers and zero exported success traces remain unchanged. Execution results must
still be established by the exact-HEAD CI, not inferred from these expectations.


## Saved calculation record comparison regression

Seven additional acceptance checks per context cover persisted record list/detail,
append-order defaults despite reversed clocks, swapped direction, distinct records
with equal contents, a 100→120 / 150→170 / 300→340 dependency chain and its actual
recorded inputs, rounded-equal internal-result changes, signed zero, long IDs,
unchanged-block disclosure, exact preview/copy/download bytes, clipboard/download
failure, frozen acquisition across external saves, explicit refresh with missing
selection, zero/one record, and unsupported-version protection. The historical
comparison fixtures are deliberately synthetic persisted records; the preceding
calculation-evidence scenario separately verifies real evaluation/save boundaries.
No current memo block is used to fill historical information.

Three added geometry checkpoints per context cover the expanded comparison and
both themes at 200% text; keyboard containment and restored trigger focus are
asserted. No additional success PNG is retained. The expected complete contract is
594 acceptance checks, 538 geometry checkpoints, and 824 observed touch
activations per mobile context. The six contexts, 114 representative PNGs, two
workers, time limits, and zero exported success traces remain unchanged. These
counts specify required coverage, not a claim that every context has already run;
actual execution and final-HEAD CI results belong in LOG and the PR checks.


## Saved-record change impact analysis

Three further acceptance groups per context check independent observed-direct,
propagation-candidate and result-difference labels on the recorded A → B → C
chain; retargeting C from B to A with distinct before/after routes and edge
addition/removal; and a shape-valid but inconsistent captured input that must
remain unknown. The latest default pair still follows append order, not clocks.
Preview/copy/download byte equality now includes the impact Markdown. External
refresh, zero/one record, unsupported format, and no-storage-write assertions
remain active. The impact details are expanded in the existing light/dark 200%
text checks, including keyboard containment and trigger focus restoration.

One additional geometry checkpoint per context checks expanded impact paths.
There is no extra success PNG, timeout extension, trace retention, or browser
matrix reduction. Counts above are required coverage; completed runs are recorded
separately in LOG.


## Saved-record impact path graph

Three additional acceptance groups per context exercise the historical graph,
not the current memo graph. The fixture keeps the A 100→120 / B 150→170 /
C 300→340 chain, with B reading two separately named inputs from A in
`@{1}+@{2}-@{2}+50`. Selecting C exposes A→B→C and B→C as distinct
representative paths. The path filter must show three and then two nodes without
changing the complete comparison Markdown. SVG node touch/click, Enter and Space
selection are checked, including both input names in B's historical details.

The retarget record changes C's actual source to A (result 240). A B-root path
exists only before; switching sides must preserve the selected C and B IDs while
showing the path's absence after, never joining before/after edges. A separate
record lacks C, and another records C's inconsistent input 999; the graph must
respectively explain absence and unknown evidence without replacement or false
highlighting. Pair changes and swapping clear the old graph selection, whereas
side changes retain IDs. External saves leave the frozen graph and Markdown
unchanged until explicit refresh, which removes vanished selections. All these
operations retain exact storage bytes and issue zero writes.

Two geometry-only checkpoints cover selected paths and an absent-side block.
The existing light/dark 200%-text checkpoints now include graph selection,
side switching, keyboard activation and contained controls. No successful PNG,
trace, timeout, retry or browser-matrix budget is added. The expected complete
contract is 594 named checks, 538 geometry checkpoints and 824 observed touch
activations in each mobile context. These are fail-closed required counts, not
claims of a completed run. Renderer fault/cap and broader graph topology cases
are additionally covered by unit tests; physical iPhone Safari and VoiceOver are
not exercised by this synthetic Playwright harness.


## Registered-formula mathematical reports (Issue #59)

Five additional acceptance groups per context cover a new separate report bound
to a stable formula ID, clean labelled raw Markdown editing, keyboard opening
and restored focus, cancelling dirty-close without losing content, safe KaTeX,
code fences and literal HTML without script/image execution, ordinary save without
automatic confirmation, explicit confirmation, name-versus-expression changes,
and confirmation invalidation after content changes. Two identically named
formulas remain independent. Deletion retains the orphan report for exact-byte
clipboard and Markdown-file rescue; reload preserves it without modifying notes
or calculation history. Fixtures are synthetic and restore the original storage.

Two geometry-only checkpoints per context cover the report in both themes with
200% root text. The complete required contract is now 624 named checks, 550
geometry checkpoints and 855 actual touch activations per mobile context. The
31 additional report taps were observed in the focused WebKit 375px preflight;
the complete suite still verifies the total independently. All prior checks are
retained. Six contexts, two workers, 114 retained PNGs, existing job limits, and
zero exported successful traces remain unchanged. Counts describe required
coverage, not a completed run; exact-HEAD results are recorded in LOG and PR CI.

Storage conflict/failed-save/unknown-data and capacity boundaries also have unit
tests; these must not be represented as physical-device GUI verification. Real
iPhone Safari and VoiceOver remain outside this Playwright emulation.


## PR #60 CI環境準備の障害切り分け

GitHub Ubuntu24.04のfresh runnerでは、正確なAzure Ubuntu sourceだけ公式HTTPS archive/securityへ切り替え、署名・suite・componentを保持する。OS依存は固定Playwrightの `install-deps chromium webkit`（5分）、browserは `install chromium webkit`（3分）に分離し、各log/timingを残す。失敗時は後続GUIを成功扱いせずalways artifactへ保存。ローカル用の上記手順は変更せず、CI専用root設定scriptを利用者PCへ適用しない。30分/全6条件/114PNG/成功trace非保存は不変。[原因・案比較・制約・復旧](../docs/agent/ci-environment-acquisition.md)。

## Issue #61: report confirmation evidence

The existing six contexts additionally select a saved record by memo ID + record
ID, inspect its actual input `z = -0` and internal result `-0` while the current
memo has `z = 999`, and assert byte-equivalent storage before/after browsing.
Explicit confirmation records `x * 2`, variable `x`, report text and the selected
record. Renaming remains a match; changing to `x * 3` adds another confirmation;
editing the report leaves both histories and the original compatibility expression
intact while marking current text unconfirmed. After removing the saved memo from
the synthetic storage, explicit refresh must show an unavailable reference and no
stale detail. No real user records are used.

These add two named acceptance groups per context and two geometry-only checks
(light/dark with 200% text) per context. Required totals become 636 checks and 562
geometry checkpoints; the expected mobile activation count is 866. All prior
checks remain. The 30-minute CI limit, six engines/viewports, 114 PNG ceiling,
successful trace discard and failure artifacts remain unchanged. Actual complete
execution is recorded by the final PR head's CI, not inferred from focused runs.

## Issue #63 saved formula detail

The library now uses local selection without saving. Each of the same six conditions checks saved-only formula/report/history display, safe Markdown, keyboard history disclosure, refresh, exact Markdown copy/download, same-name ID separation, raw-storage invariance, both themes and 200% text fit. This adds one acceptance check and six mobile touch activations per context: 642 checks, 872 touches per mobile context; 562 screenshot checkpoints and the 114 PNG cap remain unchanged. No workflow, dependency, timeout, or trace-policy change.

### PR #64 additional refresh verification

Existing same-tab report scenarios additionally assert the detail immediately after formula rename/edit and report save/close. A synthetic fixture checks canceled formula and report edits against exact raw storage, then uses a real second page in the same browser context to edit and save formula/report through the application UI. The first page must retain its labeled old snapshot, become unverified, and refresh to the new saved text without lifting application conflict protection or writing. Both pages use the existing touch activation checks. Two acceptance groups and 16 activations per context are added: 654 checks, 888 mobile activations. The six conditions, 562 screenshot checkpoints, 114 PNG cap, 30-minute limit and trace policy are unchanged. No production data or browser profile is used.

## Issue #65 evidence status list and filters

Three additional acceptance groups per context cover saved-only row labels,
all five filter options and their original entry order, same-title ID separation,
both themes at 200% text, successful-save status transitions, and a synthetic
storage-read failure followed by explicit recovery. Browse/filter/list-refresh
must preserve the exact serialized original and issue zero storage writes.
The existing cancel and real-second-tab scenarios now additionally assert list
status preservation, immediate stale downgrade, and shared list/detail refresh.
Legacy confirmation without sufficient evidence stays unknown, and missing
reports remain distinct from reports without confirmation.

The expected complete contract becomes 672 acceptance checks and 903 observed
touch activations per mobile context. The 562 geometry checkpoints, all six
contexts, 114 retained PNGs, two workers, 30-minute CI limit and successful-trace
discard are unchanged. These are required counts, not execution results; final
head CI and LOG retain the actual verification result. Synthetic read failure
is injected only in a fresh test context and restored before leaving the fixture.

### Issue #67 確認履歴タイムライン

既存6条件へ3確認ずつ追加し、総計690確認（115/114/115/115/115/116）、mobile906操作を要求する。同一時刻と逆順記録、式/本文/両方差分、履歴なし、実他タブ更新と再取得失敗、原本不変、両テーマ200%文字とキーボード展開を検査。幾何562確認、PNG114枚、30分、成功trace0の既存契約は維持する。これらは期待条件であり、実行結果は各runのsummaryを確認する。

## Issue #72 template and heading navigation

Each existing context adds one acceptance group for append/explicit undo, duplicate headings, fenced-code exclusion, edit selection, preview focus and exact raw storage invariance. Eight real activations are added per context (mobile 915), making 696 checks. Existing 562 geometry points, 114 PNG cap, successful trace suppression and 30-minute budget remain unchanged. Existing two-theme 200% report layout checks also require the chapter disclosure. No dependency on unmerged PR #71.

## Issue #74 saved calculation quotes

Two new acceptance groups in each existing context cover saved-linked record/block selection, cancel, selection-preserving insertion, dedicated undo, immutable negative-zero/actual-input snapshots, ordinary save/reload without confirmations, and read-only source navigation. Both themes at 200% text use horizontal-fit assertions without additional screenshots. A deliberately simulated storage notification makes the source stale and disables save; explicit refresh detects changed and deleted source records without rewriting the quote or raw storage. The adjacent refresh scenario continues to cover real second-tab application saves.

Required totals are 708 checks (118/117/118/118/118/119), 936 mobile touch activations per context, and the unchanged 562 screenshot checkpoints and 114 PNG cap. The six conditions, 30-minute CI limit and successful trace discard remain unchanged. These counts describe the acceptance contract, not a claim of execution. Real iPhone Safari and VoiceOver are not covered by browser emulation.

Citation layout uses a 113-character record ID and an unbroken 203-character expression. In both themes at 200% text, picker preview, reloaded report preview and saved detail must each expose both citation code blocks with computed `white-space: pre-wrap`, and both code/pre `scrollWidth <= clientWidth + 1`. This specifically catches internal horizontal scrolling that document/dialog width checks alone miss; it adds no PNG or acceptance-group count.


## Issue #76 fixed-quote versus explicit saved-record comparison

Two added acceptance groups in each unchanged context exercise the distinct
comparison entry, initially empty target selection, same-memo saved-link-only
candidates (excluding the quoted ID, unlinked records and another linked memo),
full-record changed/added rows and initially selected quoted block, negative-zero
actual inputs, and edited-citation disclosure. Both themes at 200% text retain
horizontal-fit checks without adding screenshots. The saved source is then changed
while comparison is open: stale results must disappear, and explicit refresh and
reopening require a fresh target selection. The original embedded snapshot remains
the before side, never the updated source or current memo blocks. Raw storage,
report text and confirmation history remain unchanged by comparison.

Required totals become 720 checks (120/119/120/120/120/121) and 945 mobile
activations per context. The focused Chromium 375px touch run observed 30
activations in this quote fixture, nine more than its previous 21. Existing 562
geometry checkpoints, six conditions, 114 retained PNGs, two workers, 30-minute limit and zero successful trace exports
remain unchanged. These counts are acceptance requirements, not execution results;
the exact final-head CI establishes completed coverage.


## Fixed quote difference insertion (Issue #78)

The same six contexts now exercise full Markdown preview/cancel and nested Escape/focus trapping, explicit insertion at a selected range start with exact original quote preservation, dedicated undo, and disabling undo after subsequent user edits. They also prepare a preview before a storage update, require its removal and a disabled insertion action, and retain the existing explicit refresh/reselection regression. Preview data uses the existing long expression/record ID and is checked in both themes at 200% text without internal code overflow, both before insertion and in the ordinary report preview afterward. No insertion, cancellation or undo writes storage or confirmation history.

Two acceptance groups and thirteen activations per context are added: required totals are 732 checks (122/121/122/122/122/123), 958 mobile touch activations, and unchanged 562 historical geometry checkpoints. Extra live fit assertions do not create screenshots: 114 PNG cap, successful trace discard, six contexts and 30-minute CI limit remain unchanged. These are required contracts, not claimed completed test results. Physical iPhone Safari, VoiceOver and software keyboard remain outside these automated checks.

## Comparison difference source tracking (Issue #82)

Two added acceptance groups per existing context open the new source audit from an inserted difference, identify both records, navigate to both current saved-record details and return keyboard focus, and explicitly reopen historical versus current comparisons. Both themes at 200% text retain live horizontal-fit assertions on the long ID/expression fixture without additional screenshots. A synthetic storage update while the current comparison is open must discard that view and block current-source operations; explicit refresh must not reopen stale comparisons. Reopening historical evidence must retain the inserted snapshot while current comparison exposes the changed source. All read-only operations retain exact draft text, raw storage and confirmation history. The fixture restores only its synthetic source after the test, never through an application repair action.

The acceptance contract now requires 744 checks (124/123/124/124/124/125) and 970 real mobile activations per touch context. All 562 historical geometry checkpoints, six browser conditions, 114 PNG cap, success trace suppression and the 30-minute CI limit are unchanged. Counts are requirements, not a claim of execution; final-head CI establishes the results. Physical iPhone Safari, VoiceOver and the OS software keyboard remain unverified by emulation.


## Evidence audit Markdown export (Issue #86)

Two acceptance groups are added inside the existing mixed quote/difference fixture in each of the unchanged six contexts. Before any explicit acquisition, copying must identify the actual unsaved report and preserve both source IDs without declaring a match. After explicit acquisition, an empty review filter must not remove either occurrence from the copied or downloaded report. Copy/download and fallback text are compared byte-for-byte except for the separately labeled output time; the original acquisition time remains identical. A synthetic clipboard refusal must show failure, expose the complete read-only manual-copy field, and retain all source/storage/snapshot data. The existing long record IDs and a literal Markdown/HTML-looking long title are checked with both themes at 200% text without added screenshots. The existing real-second-tab test now additionally exports the expired state and rejects the old match and acquisition timestamp before explicit reacquisition.

The clipboard sink verifies payload and application response, not the OS clipboard. Download checks actual browser download bytes, not physical disk retention on iOS. No extra app-wide fixture or duplicated suite is introduced. Required totals become 774 acceptance checks (129/128/129/129/129/130) and 991 real mobile activations per touch context. The 562 historical geometry checkpoints, 114 retained PNG cap, successful trace discard, two-worker concurrency, 30-minute CI limit and all previous checks remain unchanged. These are acceptance contracts, not execution results; final-head CI supplies the evidence. PR #85's earlier selection-position issue remains a root-cause-unknown residual risk.

## PR #87 retained-body storage-event regression

The six existing conditions additionally execute `audit-storage.mjs` against the real CalculatorApp tree. A second page in the same browser context writes only synthetic localStorage data; no replacement component props or synthetic `StorageEvent` substitutes for this path. Changed/deleted saved reports, locally edited text and an unrelated saved memo each exercise immediate output, explicit source recheck, audit close/reopen, downloaded Markdown parity and unchanged storage/retained editor text. Deferred clipboard resolution and rejection must not resurrect notices or manual-copy recovery after an external update. Both themes at CSS 200% retain horizontal fit and keyboard Escape focus return.

These new actions use mouse clicks and keyboard focus, including under mobile emulation; they do not claim physical touch or OS text zoom. Existing touch activations (991 per touch condition), 562 geometry checkpoints, 114 PNG outputs, success trace non-retention and 30-minute CI limit are unchanged. Six additional named checks per condition bring the complete contract to **810** checks: **135 / 134 / 135 / 135 / 135 / 136**. This is an addition to, not replacement of, the prior audit/quote/mixed-snapshot cases.

## 固定点検記録（Issue #88）
`audit-fixed-record.mjs` を各既存条件に追加し、6検査×6条件を加える。
全体契約は846検査、geometry562、mobile各1036touch（今回のボタン操作45回追加、局所Chromiumで実測）。
既存PNG114枚・成功時trace非保存・30分上限は不変更。
合成fixtureを隔離して、未照合／照合済み・全件／絞り込み・指定位置の非破壊挿入／取消・編集後取消拒否・自己参照除外・実別page更新／削除・遅延digest失効・両theme CSS200%と入れ子focus復帰を確認する。
別pageは同browser context内のアプリを動作させないwriterであり、合成storage eventのみの試験とは区別する。各検査の実行結果・対象SHA・ブラウザ版はprovenance／PRを参照し、ここでは成功を先取りしない。

## Issue #90: fixed audit record A/B comparison

`audit-record-comparison.mjs` adds six acceptance checks in each existing context (36 total), preserving all previous checks. The contract becomes **882 checks**, **562 geometry checkpoints**, **114 successful PNGs**, no successful trace export, and **1086 touch activations per mobile context** (1036 existing + 50 new). The workflow's 30-minute cap, two workers, six engines/viewports, dependency pins and deployment separation are unchanged.

Synthetic version-2 records contain the same stable quote ID and source record ID across A/B. The target's internal/displayed result stays 2 while its expression and actual input change. The helper opens both details and checks actual before/after expression, input, internal result and displayed result independently. It also verifies explicit-only comparison, swap/same-record protection, native second-page changes/deletions/unrelated updates with retained old app data, source recheck, reopen, unsaved editing, immutable storage/history/snapshots, legacy/incomplete-unknown eligibility, exact valid record navigation, long IDs and expressions, expanded before/after details in both themes at CSS 200%, keyboard-only native A/B selection with ArrowDown/Tab and explicit Enter comparison, focus restoration and mobile taps. The initial comparison intentionally uses keyboard activation in all contexts; the other new button/summary activations use the shared tap-aware helper. Comparison data is synthetic historical data, not fabricated real user history.

These focused tests are not full mathematical proof, all corrupt-data coverage, real Safari/VoiceOver, OS text enlargement, or all accessibility acceptance. API-level DOM `disabled` on option is checked directly: Playwright's `toBeDisabled()` reported enabled for an actual `<option disabled>` in the local Chromium probe, so that matcher is not used to certify option eligibility. Backend rejection remains independently unit tested.

### Local focused observations, 2026-10-25 JST

Initial exact-label lookup failed because the label wrapped the select and included option text in its accessible name; product labels were separated from select elements, and exact-name assertions were retained. Chromium 141 at both 375px and 390px completed all six checks and 50 taps each with native keyboard-only initial comparison, expanded details/long expressions, pageerror 0 and exit 0. Local WebKit 26.5 at both 375px and 390px reached six assertions before the final keyboard-only/long-expression additions but stalled during writer-page cleanup and was terminated by a 90-second local probe limit (exit 124). A later 375px probe also passed the six assertions including keyboard-only/long-expression coverage but stalled at the same cleanup: this is **not** a completed GUI PASS. The formal CI uses pinned WebKit 26.0; its final-HEAD result and artifact identity are reported on the PR, not inferred from the local assertion logs. An initial one-shot navigation assertion observed an empty selection before the existing scheduled caret placement; the final test polls for the same exact region bytes rather than weakening the required selection. CI contract tests: 37 pass / 0 fail / 0 skip after the additive count update.


## PR #91 empty successful-acquisition regression

The existing six contexts each add one explicit A/B comparison of distinct, checked, successfully acquired, complete records with no evidence items. The real app must show `比較不能`, the no-comparable-items reason, and zero rows, never an overall match. Keyboard activation/focus restoration, both themes at CSS 200%, horizontal fit, and byte-identical stored report/history/snapshots are checked. This adds six checks (882 → 888) and three mobile activations per context (1086 → 1089). Existing 562 recorded geometry checkpoints, 114 representative PNGs, success-trace omission, and the 30-minute workflow limit remain unchanged. Direct additional horizontal-fit assertions do not create screenshot checkpoints.

## Issue #92 比較結果Markdown出力
既存6条件の固定点検記録比較に、同一プレビュー/clipboard引数/native download bytes、コピー/生成失敗、非同期コピー中の実別ページstorage通知、0件比較不能の出力と入替失効を追加する。合成clipboard sinkはOSクリップボードの権限試験ではない。downloadは実ブラウザのファイルbytesを照合するがOSでの保存完了を保証しない。両テーマCSS200%、focus、保存原本非変更を含む。既存検査を削除せず、geometry562/PNG114/成功trace0/30分上限を維持する。実測件数と最終HEAD結果はLOG/PRで確認する。

Issue #92 CI follow-up: the same two workers now schedule WebKit conditions first; original scenario indices still define ports and final report order. No condition, DPR, check, touch action, geometry, screenshot or timeout is removed. Input wall-time counters aid diagnosis. The historical source sentinel assertion excludes only strictly validated identifier/date paragraphs and verifies every selected snapshot calculation field exactly; negative controls reject leaked values and malformed exclusions. UUID/date digits are not calculation values.

2026-10-26 JST owner-approved follow-up: concurrency is now three within the same existing 30-minute job, not three separate time budgets. Six conditions/DPR/912 checks/562 geometry/114 PNG/no successful traces are unchanged. Historical two-worker statements describe their then-current contract. Startup/end evidence records logical/available CPU, host memory/load, readable cgroup limits and Node process usage; these do not measure browser CPU or prove the delay cause. Whole-suite completion remains required.

## PR #93 GUI acceptance repair

The six original conditions now include one additional single/nested/restored modal decoration contract each: **918 checks = 912 retained + 6**, with **562 screenshot geometry checkpoints / 114 PNGs / zero exported successful formal traces**, three workers and the unchanged 30-minute job budget. Existing delete/cancel input is reused, not skipped or replaced with DOM mutation. Additional backdrop/focus/state assertions do not reduce any original coverage.

The old `formula-calculation-quotes` timing also contained audit storage, fixed audit records, and audit comparison. New stage boundaries separate them; compare their **sum** with the old aggregate. Activation means tap/click plus touch confirmation, not text-entry or isolated React execution. Monotonic sub-timings and visible Linux descendant CPU ticks/RSS are diagnostic observations with recorded collection overhead and explicit missing-data limits. [Repair evidence and retained failures](../docs/maintenance/pr93-gui-repair-20261026/README.md).


## PR #93 nested-modal timing repair (2026-10-26 JST)

The added acceptance group reuses the existing formula-library delete/cancel controls: a single modal retains `blur(3px)`, a nested stack has no overlapping backdrop filters, and cancellation restores the single filter and trigger focus without changing saved data. Fixed position/z-index, both viewport axes, and the mobile 44px cancel target are checked. The original 912 groups and all native inputs remain; mobile touch activation count stays 1101. No screenshot checkpoint, PNG, successful-trace policy, worker, DPR, viewport, or timeout was reduced.

Activation evidence separates monotonic pre-dispatch/post-dispatch/touch-observation timestamps from the total wrapper time. Quote, audit-storage, fixed-record, and record-comparison stages now have separate boundaries; earlier `formula-calculation-quotes` totals included all four. Stage resource snapshots record their own observation/persist costs and visible Linux descendant-process counters separately from Node resource usage. Missing `/proc` or cgroup observations remain explicitly unavailable. Raw CPU ticks are not seconds; RSS sums are not unique memory.

The local CSS contrast is diagnostic evidence, not a formal whole-suite result. All initial timeouts and the predeclared matrix outcomes remain in [the repair timing record](../docs/maintenance/pr93-gui-repair-20261026/webkit-timing.md). The nested-stack visual blur change mitigates an observed actionability-delay contribution; exact low-level WebKit/environment causes remain unknown. Final CI must still complete every condition and artifact contract on the final HEAD.

## 独立バックアップGUI（PR #107）

`verify-pr-gui.yml` の `backup` job は正式 `gui` job に依存しない。正式GUIの失敗/timeoutと独立して8条件を実行し、`pr-backup-<HEAD>-<attempt>` にSHA・配信provenance・ケース別進捗・要求後PNG・ログを保存する。正式の1128/592/132に加算しない。job15分、GUI5分、再試行なし、途中記録や8件未満は成功ではない。

ローカルはPages build後 `node e2e/run-backup-gui.mjs`。専用4173番が使用済みなら停止し、既存serverを再利用しない。tracked dirty状態はローカルprovenanceに明記し、CIでは拒否。各contextが配信SHAを照合。追加workflow契約は `node --test e2e/backup-ci.node-test.mjs`（既存46契約と別集計）。

## 独立保全コピー管理GUI（Issue #110）

`recovery` job は正式/backup/restore job に依存せず、同じ固定PR HEADでChromium/WebKit ×375/390 ×light/dark（CSS200%）の8条件を検証する。空一覧・複数/詳細・原文完全一致download・削除承認/取消/Enter・別ページの復元session lock拒否・実storage通知失効・対象だけの削除と原文/他コピー不変・容量再計算・不正/未知record・読取不能UNKNOWN・削除後読戻し不一致の終端UNKNOWN（再取得禁止、無補正、他保存不変）をnative touchで操作する。各条件の確認画面・結果・終端UNKNOWNのPNG3枚を保存する。実機iPhone/VoiceOver/OS保存完了の証明ではない。

Pages build後 `node e2e/run-recovery-gui.mjs`。専用4193番を所有し、配信provenanceとHEADを照合。job15分/GUI5分で、不完全8条件・失敗・signal終了は非0。`pr-recovery-<HEAD>-<attempt>` に条件ごとの結果・PNG・provenance・stageログを保存（7日）。追加契約は `node --test e2e/recovery-ci.node-test.mjs`。正式1128検査・592 geometry・132PNG等へ加算しない。

## Read-only selection restore preview (Issue #112)

`node e2e/run-selection-preview-gui.mjs` owns a fresh loopback server on 4194, verifies served provenance against the exact checkout SHA, and drives `selection-preview-mobile.mjs`. The independent `selection-preview` PR job uses the same pinned Node/Playwright/browser setup, a 15-minute job boundary, and a five-minute GUI boundary. It does not replace or depend on formal/backup/restore/recovery jobs. The existing formal six conditions, 1128 checks, 592 geometry points, 132 PNGs, three workers and 30-minute contract remain unchanged.

Eight fresh synthetic-only contexts cover Chromium/WebKit × 375/390 CSS px × light/dark, all with 200% root font-size and native emulated touch activation. They check valid and rejected upload, category list, literal escaped details, same/different/absent comparisons, missing backup reference, temporary selection/unselection, replacement-file invalidation, storage notification, real second-tab and same-tab invalidation, explicit re-acquisition, read failure UNKNOWN, long text layout, and absence of any restore execution action. An application-page Storage method spy must observe **zero** setItem/removeItem/clear calls across opening, inspecting, comparing, selecting, errors and closing. Synthetic writer-page changes and the same-tab test fixture write are explicitly outside that spy; final exact primary/recovery/unrelated values must match the initial fixture.

Artifacts: `selection-preview-results.json`, `selection-preview-provenance.json`, `selection-preview-ci-outcomes.json`, owned-server log and selected/UNKNOWN representative PNGs. Incomplete cases or missing engines fail the runner; a static contract success is not browser success. Local dirty work is labelled dirty and is not final-HEAD evidence. CSS root-size stress and emulated touches are not physical iPhone Safari, VoiceOver, native OS text-size or OS-file-save verification.

## 選択復元計画 R1/R2 回帰（PR #115）

`node e2e/run-selective-restore-plan-gui.mjs` は既存の計画8条件に加え、各条件で `selective-restore-plan-review-mobile.mjs` を必ずawaitする。確認履歴の未知fenceはUNKNOWN、preview/詳細/計画の参照件数一致、禁止子込み・解除・再選択時の式/レポートUNKNOWN、選択/current raw変更のSTALEと明示再検証を確認する。原独立レビューと同じfixtureを使うが、修正の期待値を検証する実装担当の自己試験であり独立再レビューではない。

合成backupファイルのbytes、current原文・保全slot・他key不変、appのsetItem/removeItem/clear各0、Space・focus復帰・native touch・CSS200%・両theme・375/390pxを検証。各条件は既存PNG2枚＋R1/R2 PNG3枚（計40PNG）を保存。既存の15分job/5分GUIを延長せず、正式6条件/1128/592/132/3workers/30分へ加算しない。

子診断の親伝播P2回帰では同じ8条件内で親のみ、親子両選択、無関係BLOCKED併存を追加する。親行のUNKNOWNと子の出所、行件数1/2、参照実体10/7件の非二重計上、選択STALEと明示再生成を確認する。R1/R2の既存確認も保持。各条件へ親/親子/禁止併存のPNG3枚を追加し、現行の期待は計64PNG。合成f/r/cはcurrentとbackupで同一、backupだけに非選択の別メモ/根拠を置き、禁止併存を同contextで試験する。各contextのraw・backupfile・保全不変と書込0を照合し、15分/5分の境界は維持する。

## Stage 3B-4 isolated IDB and independent original-artifact audit

`storage-idb.yml` runs `node e2e/run-storage-idb-gui.mjs` on a blank loopback origin with fresh synthetic contexts, Chromium/WebKit and375/390/765/1280px (41cases each). The separate reviewer browser driver constructs8 independent counterexamples per engine. IDB is never imported into the product and selective restore remains disabled. See [design](../docs/design/storage-idb-stage3b4.md) and [ledger](../docs/maintenance/storage-idb-stage3b4/verification.md) for UNKNOWN/session/restart limits and original failures.

The existing formal6 job matrix, assertions, worker limits and official aggregator remain unchanged. A separate `formal_independent_audit` job downloads the original6 artifacts and independently checks record identity, counts, every original PNG byte stream/CRC/dimensions/SHA256 and inventory, then compares its totals to the official aggregate. It records sourceHEAD/run/attempt and per-file hashes in `formal-gui-independent-audit-<HEAD>-<attempt>`. Original workers recordSHA but not tree; the audit derives tree from its verified exactHEAD. This is a new artifact audit, not another browser run or human image review. Its own22 synthetic negative controls run with `node --test e2e/review-formal-artifacts.node-test.mjs`; any missing/failed original condition or prerequisite remains failure.
