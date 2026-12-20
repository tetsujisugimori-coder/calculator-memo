// Deliberately separate evidence fixture for positive and mutated negative controls.
import { CASES } from './storage-architecture-contract.mjs';
import { PROBE_CASES, PROBE_REPEATS, SAMPLE_OFFSETS_MS } from './storage-visibility-observation.mjs';
export const FIXED_SHA = 'a'.repeat(40);
const immediate = name => {
  const expected = name === PROBE_CASES[0] ? 'B' : 'A';
  return { name, expected, actual: expected, status: 'PASS', elapsedMs: 1 };
};
function visibilityFixture(engine) {
  return PROBE_CASES.flatMap(name => Array.from({ length: PROBE_REPEATS }, (_, iteration) => ({
    name, iteration, contextId: `00000000-0000-4000-8000-0000000000${(PROBE_CASES.indexOf(name)*PROBE_REPEATS+iteration+(engine === 'webkit' ? 6 : 0)).toString(16).padStart(2,'0')}`, pageerrors: [],
    ...(name === PROBE_CASES[1] ? { precursor: immediate(PROBE_CASES[0]) } : {}),
    observation: { immediate: immediate(name),
      samples: SAMPLE_OFFSETS_MS.map(targetMs => ({ targetMs, elapsedMs: targetMs+2, receiver: immediate(name).expected, writer: immediate(name).expected })),
      complete: true, error: null,
      reflection: { status: 'MATCHED_LAST_TWO', firstJointMatchMs: 2, allSamplesMatch: true, lastTwoMatch: true },
      executionAllowed: false, HOLD: true },
  })));
}
export function fixture() {
  const committed = { status: 'COMMITTED_OBSERVED' }, refused = { status: 'REFUSED', reason: 'stale-token' };
  const receipt = { status: 'COMMIT_RECORD_OBSERVED', generation: 1, acknowledgement: 'UNKNOWN', durability: 'NOT_PROVEN' };
  const observations = [
    { outcomes: [committed, refused], generation: 1 }, refused, refused,
    { lockHeldDuringBypass: true, raw: 'B', safety: 'COUNTEREXAMPLE' },
    { rawComparisonAccepts: true, safety: 'COUNTEREXAMPLE', notification: 'subscriber-absent' },
    { lost: 'B', final: 'C', safety: 'COUNTEREXAMPLE', scheduling: 'explicit-cross-page-boundaries' },
    { status: 'UNKNOWN', reason: 'transaction-aborted', generation: 0, history: 1, copies: 0 },
    { ...receipt, interruption: 'actual-page-close-after-tx-complete-before-ui-ack', browserKill: 'NOT_TESTED' },
    { status: 'UNKNOWN', originalFailure: 'injected-after-complete', receipt },
    { integrity: 'CONSISTENT', receipt },
    ['generation', 'history', 'copy'].map(fault => ({ fault, status: 'UNKNOWN' })),
    { status: 'UNKNOWN', automaticBootstrap: 'REFUSED', virginVsEvicted: 'INDISTINGUISHABLE' },
    { idb: 'NEW', legacy: 'OLD-TAB', safety: 'FORK-REQUIRES-MANUAL-RECONCILIATION' },
    { perTabSequence: [1, 1], restartedSequence: 1, safety: 'COUNTEREXAMPLE' }, [refused, committed],
  ];
  return structuredClone({ provenance: { sha: FIXED_SHA, tree: 'b'.repeat(40), sourceSha256: 'c'.repeat(64), dirty: false,
    node: 'v22.13.0', platform: 'linux', run: 'fixture', attempt: '1' }, visibilitySchema: 1, executionAllowed: false, HOLD: true,
    results: ['chromium', 'webkit'].map(engine => ({ engine, version: 'pinned', status: 'PASS', pageerrors: [],
      immediateChecks: PROBE_CASES.map(immediate), visibilityProbes: visibilityFixture(engine),
      cases: CASES.map((name, i) => ({ name, status: 'PASS', observation: observations[i] })) })) });
}
