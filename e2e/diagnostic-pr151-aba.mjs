// Independent synthetic diagnosis only. Never touches Calculator Memo product storage.
// Original formal oracle retained as immediate read; delayed samples do not turn FAIL into PASS.
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { chromium, webkit } from 'playwright';

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const server = createServer((req, res) => {
  if (req.url !== '/') { res.writeHead(404).end(); return; }
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/html');
  res.end('<!doctype html><title>Isolated ABA diagnostic</title>');
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const evidence = { schema: 1, syntheticDataOnly: true, productStorageTouched: false, executionAllowed: false, HOLD: true, results: [] };
try {
  for (const [engine, browserType] of [['webkit', webkit], ['chromium', chromium]]) {
    const browser = await browserType.launch({ headless: true });
    try {
      for (const variant of ['baseline-reused', 'baseline-unique', 'instrumented-reused', 'instrumented-unique']) {
        for (let i = 0; i < 10; i++) {
          const context = await browser.newContext();
          context.setDefaultTimeout(5000);
          context.setDefaultNavigationTimeout(5000);
          const row = { engine, version: browser.version(), variant, iteration: i, times: [], samples: [] };
          evidence.results.push(row);
          try {
            const page = await context.newPage(), other = await context.newPage();
            await Promise.all([page.goto(origin), other.goto(origin)]);
            const instrument = variant.startsWith('instrumented');
            const prior = 'stage3b2-test-legacy';
            const key = variant.endsWith('reused') ? prior : 'stage3b2-diag-' + randomUUID();
            if (instrument) for (const p of [page, other]) await p.evaluate(() => {
              window.events = [];
              addEventListener('storage', e => window.events.push({ key: e.key, oldValue: e.oldValue, newValue: e.newValue, time: performance.timeOrigin + performance.now() }));
            });
            // Reproduce the prior Web Lock bypass experiment without altering the original oracle.
            await page.evaluate(key => {
              localStorage.setItem(key, 'A'); window.held = false;
              window.lock = navigator.locks.request('stage3b2-test-write', async () => {
                window.held = true; await new Promise(r => window.release = r);
              });
            }, prior);
            await page.waitForFunction(() => window.held);
            await other.evaluate(key => localStorage.setItem(key, 'B'), prior);
            row.priorReceiver = await page.evaluate(key => localStorage.getItem(key), prior);
            await page.evaluate(async () => { window.release(); await window.lock; });
            const start = performance.now();
            await page.evaluate(key => { localStorage.setItem(key, 'A'); window.legacyExpected = 'A'; }, key);
            row.times.push({ phase: 'receiver-set-return', elapsedMs: performance.now() - start });
            row.writerValues = await other.evaluate(({ key, instrument }) => {
              const out = [];
              localStorage.setItem(key, 'B');
              if (instrument) out.push({ phase: 'B', value: localStorage.getItem(key), time: performance.timeOrigin + performance.now() });
              localStorage.setItem(key, 'A');
              if (instrument) out.push({ phase: 'A', value: localStorage.getItem(key), time: performance.timeOrigin + performance.now() });
              return out;
            }, { key, instrument });
            row.times.push({ phase: 'writer-ABA-return', elapsedMs: performance.now() - start });
            row.immediate = await page.evaluate(key => ({ value: localStorage.getItem(key), expected: window.legacyExpected, time: performance.timeOrigin + performance.now() }), key);
            row.originalOracle = row.immediate.value === row.immediate.expected ? 'PASS' : 'FAIL';
            for (const ms of [0, 1, 10, 50, 100, 250]) {
              if (ms) await delay(ms);
              row.samples.push({ elapsedMs: performance.now() - start, receiver: await page.evaluate(key => localStorage.getItem(key), key), writer: await other.evaluate(key => localStorage.getItem(key), key) });
            }
            if (instrument) row.events = { receiver: await page.evaluate(() => window.events), writer: await other.evaluate(() => window.events) };
          } catch (error) { row.error = String(error); row.originalOracle ??= 'NOT_OBSERVED'; }
          finally { await context.close(); }
        }
      }
    } finally { await browser.close(); }
  }
} finally {
  await new Promise(resolve => server.close(resolve));
  await writeFile(process.argv[2] || 'aba-observation.json', JSON.stringify(evidence, null, 2));
}
