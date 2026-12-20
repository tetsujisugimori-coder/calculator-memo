import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CASES, validateArchitectureEvidence } from './storage-architecture-contract.mjs';
import { fixture, FIXED_SHA } from './storage-architecture-contract-fixture.mjs';
test('complete evidence accepted', () => assert.deepEqual(validateArchitectureEvidence(fixture(), FIXED_SHA), []));
for (const [name, change] of Object.entries({
  'missing engine': e => e.results.pop(), 'duplicate engine': e => e.results[1].engine = 'chromium',
  'failed engine': e => e.results[0].status = 'FAILED', 'missing case': e => e.results[0].cases.pop(),
  'duplicate case': e => e.results[0].cases[1] = e.results[0].cases[0], 'wrong sha': e => e.provenance.sha = 'old',
  'page error': e => e.results[1].pageerrors.push('error'), 'missing observation': e => delete e.results[0].cases[0].observation,
  'missing version': e => delete e.results[0].version, 'write enabled': e => e.executionAllowed = true,
  'HOLD released': e => e.HOLD = false, 'missing source identity': e => delete e.provenance.sourceSha256,
  'dirty tree': e => e.provenance.dirty = true, 'failed summary': e => e.status = 'FAIL',
  'two accepted writers': e => e.results[0].cases[0].observation.outcomes[1] = { status: 'COMMITTED_OBSERVED' },
  'abort partially committed': e => e.results[0].cases[6].observation.copies = 1,
  'ack inferred': e => e.results[0].cases[7].observation.acknowledgement = 'SUCCESS',
  'missing corruption fault': e => e.results[0].cases[10].observation.pop(),
  'automatic bootstrap': e => e.results[0].cases[11].observation.automaticBootstrap = 'CREATED',
})) test('reject ' + name, () => { const e = fixture(); change(e); assert.ok(validateArchitectureEvidence(e, FIXED_SHA).length); });
for (const [i, name] of CASES.entries()) test('reject empty observation for ' + name, () => {
  const e = fixture(); e.results[0].cases[i].observation = {}; assert.ok(validateArchitectureEvidence(e, FIXED_SHA).length);
});

// Visibility v1 is a separate evidence contract, not a replacement for CASES/ORACLES.
import { immediateObservation, observeReflection, validateReflection, PROBE_CASES, SAMPLE_OFFSETS_MS } from './storage-visibility-observation.mjs';
for (const [name, change] of Object.entries({
  'visibility schema omitted': e => delete e.visibilitySchema,
  'immediate receipts missing': e => delete e.results[1].immediateChecks,
  'immediate expected forged': e => e.results[1].immediateChecks[0].expected = 'A',
  'immediate raw mismatch with forged pass': e => e.results[1].immediateChecks[1].actual = 'B',
  'immediate raw mismatch with honest fail': e => Object.assign(e.results[1].immediateChecks[1], { actual: 'B', status: 'FAIL' }),
  'visibility probe omitted': e => e.results[1].visibilityProbes.pop(),
  'visibility probe reordered': e => e.results[1].visibilityProbes.reverse(),
  'visibility duplicate iteration': e => e.results[1].visibilityProbes[1].iteration = 0,
  'visibility precursor omitted': e => delete e.results[1].visibilityProbes[3].precursor,
  'visibility precursor stale (observed diagnostic control)': e => Object.assign(e.results[1].visibilityProbes[3].precursor, { actual: 'A', status: 'FAIL' }),
  'visibility immediate fail even with all late matches': e => Object.assign(e.results[1].visibilityProbes[3].observation.immediate, { actual: 'B', status: 'FAIL' }),
  'visibility forged reflection': e => e.results[1].visibilityProbes[0].observation.reflection.firstJointMatchMs = 999,
  'visibility missing sample': e => e.results[1].visibilityProbes[0].observation.samples.pop(),
  'visibility duplicate sample target': e => e.results[1].visibilityProbes[0].observation.samples[1].targetMs = 0,
  'visibility out of order sample': e => e.results[1].visibilityProbes[0].observation.samples[1].elapsedMs = 1,
  'visibility time budget exceeded': e => e.results[1].visibilityProbes[0].observation.samples[4].elapsedMs = 2001,
  'visibility null sample': e => e.results[1].visibilityProbes[0].observation.samples[1] = null,
  'visibility final raw mismatch masked by summary': e => e.results[1].visibilityProbes[0].observation.samples[4].receiver = 'A',
  'visibility observation unsafe write flag': e => e.results[1].visibilityProbes[0].observation.executionAllowed = true,
  'visibility failure receipt cannot be attached to success': e => e.results[1].failureReflection = e.results[1].visibilityProbes[0].observation,
  'visibility probe duplicate context': e => e.results[1].visibilityProbes[1].contextId = e.results[1].visibilityProbes[0].contextId,
  'visibility cross-engine duplicate context': e => e.results[1].visibilityProbes[0].contextId = e.results[0].visibilityProbes[0].contextId,
  'visibility probe missing context': e => delete e.results[1].visibilityProbes[0].contextId,
  'visibility probe empty execution error': e => e.results[1].visibilityProbes[0].error = '',
  'visibility probe page errors': e => e.results[1].visibilityProbes[0].pageerrors.push('page error'),
  'visibility probe page errors missing': e => delete e.results[1].visibilityProbes[0].pageerrors,
  'visibility intermediate mismatch even with matched suffix': e => { const o = e.results[1].visibilityProbes[0].observation; o.samples[2].receiver = 'A'; o.reflection.allSamplesMatch = false; },
  'visibility probe execution error': e => e.results[1].visibilityProbes[0].error = 'browser closed',
})) test('reject ' + name, () => {
  const e = fixture(); change(e);
  assert.ok(validateArchitectureEvidence(e, FIXED_SHA).length);
});

function virtualClock() {
  let t = 0;
  return { now: () => t, sleep: async ms => { t += ms; } };
}
test('immediate FAIL remains FAIL after every later sample matches', async () => {
  const first = immediateObservation(PROBE_CASES[1], 'B', 3);
  const observed = await observeReflection(first, async () => ({ receiver: 'A', writer: 'A' }), virtualClock());
  assert.equal(observed.immediate.status, 'FAIL');
  assert.equal(observed.reflection.status, 'MATCHED_LAST_TWO');
  assert.equal(observed.reflection.firstJointMatchMs, 0);
  assert.equal(observed.samples.length, SAMPLE_OFFSETS_MS.length);
  assert.deepEqual(validateReflection(observed, PROBE_CASES[1]), []);
  assert.ok(validateReflection(observed, PROBE_CASES[1], true).includes('immediate failure'));
});
test('immediate PASS with late mismatch is not successful convergence', async () => {
  let i = 0;
  const first = immediateObservation(PROBE_CASES[0], 'B', 1);
  const observed = await observeReflection(first, async () => ({ receiver: ++i <= 3 ? 'B' : 'A', writer: 'B' }), virtualClock());
  assert.equal(observed.immediate.status, 'PASS');
  assert.equal(observed.reflection.status, 'NOT_MATCHED_LAST_TWO');
  assert.ok(validateReflection(observed, PROBE_CASES[0], true).includes('reflection not observed'));
});
test('observed stale value then matching suffix reports finite reflection only', async () => {
  let i = 0;
  const first = immediateObservation(PROBE_CASES[0], 'A', 1);
  const observed = await observeReflection(first, async () => ({ receiver: ++i <= 2 ? 'A' : 'B', writer: 'B' }), virtualClock());
  assert.equal(observed.reflection.firstJointMatchMs, 50);
  assert.equal(observed.reflection.allSamplesMatch, false);
  assert.equal(observed.reflection.lastTwoMatch, true);
  assert.notEqual(observed.immediate.status, 'PASS');
  assert.ok(validateReflection(observed, PROBE_CASES[0], true).length);
});
test('reader failure preserves incomplete receipt and UNKNOWN reflection', async () => {
  let i = 0;
  const first = immediateObservation(PROBE_CASES[0], 'B', 1);
  const observed = await observeReflection(first, async () => {
    if (++i === 3) throw new Error('synthetic read failure');
    return { receiver: 'B', writer: 'B' };
  }, virtualClock());
  assert.equal(observed.complete, false);
  assert.equal(observed.samples.length, 2);
  assert.equal(observed.reflection.status, 'UNKNOWN');
  assert.deepEqual(validateReflection(observed, PROBE_CASES[0]), []);
  assert.ok(validateReflection(observed, PROBE_CASES[0], true).includes('reflection not observed'));
});
test('bad clock cannot invent a completed observation', async () => {
  const first = immediateObservation(PROBE_CASES[0], 'B', 1);
  const observed = await observeReflection(first, async () => ({ receiver: 'B', writer: 'B' }), { now: () => 0, sleep: async () => {} });
  assert.equal(observed.complete, false);
  assert.equal(observed.samples.length, 1);
  assert.equal(observed.reflection.status, 'UNKNOWN');
});
test('old immediate mismatch cannot be retroactively replaced in the receipt', () => {
  const first = immediateObservation(PROBE_CASES[0], 'A', 1);
  assert.throws(() => { first.actual = 'B'; }, TypeError);
  assert.equal(first.status, 'FAIL');
});
