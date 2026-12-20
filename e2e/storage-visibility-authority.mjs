// Stage 3B research only. Does not change the raw immediate oracle or product storage.
// An equal legacy string cannot establish freshness (ABA). Never fall back to it.
import { performance } from 'node:perf_hooks';
import { validateImmediate } from './storage-visibility-observation.mjs';
import { inspect, tokenOf } from '../tests/storage-architecture/poc.mjs';

const result = (status, legacy, reason, extra = {}) => Object.freeze({
  status, legacy, reason, ...extra, executionAllowed: false, HOLD: true
});
const validToken = t => !!t && typeof t.incarnation === 'string' && t.incarnation.length > 0
  && Number.isSafeInteger(t.generation) && t.generation >= 0
  && typeof t.operation === 'string' && t.operation.length > 0;
const equalToken = (a, b) => a.incarnation === b.incarnation
  && a.generation === b.generation && a.operation === b.operation;

// Snapshot the receipt before asynchronous work. A separately observed authority state
// is a read-only observation, not a legacy PASS. No inference of durability.
export async function resolveImmediateAuthorityRead({ immediate, committedReceipt, expectedToken, readAuthority, deadlineMs = 2000 } = {}) {
  let legacy;
  try {
    const raw = structuredClone(immediate);
    if (validateImmediate(raw, raw?.name, false).length)
      return result('UNKNOWN', 'INVALID_RECEIPT', 'invalid-legacy-receipt');
    legacy = raw.status;
    if (!Number.isSafeInteger(deadlineMs) || deadlineMs < 1 || deadlineMs > 2000)
      return result('UNKNOWN', legacy, 'invalid-authority-deadline');
    const receipt = structuredClone(committedReceipt), token = structuredClone(expectedToken);
    if (receipt?.status !== 'COMMITTED_OBSERVED' || !validToken(token)
        || !validToken(receipt.token) || typeof readAuthority !== 'function')
      return result('UNKNOWN', legacy, 'authority-not-observed');
    if (!equalToken(receipt.token, token) || receipt.requestedRaw !== raw.expected)
      return result('REFUSED', legacy, 'commit-receipt-binding-mismatch');
    // One read only. No wait or retry to convert a stale immediate read into success.
    let timer, state;
    const deadline = Symbol('deadline'), started = performance.now();
    // Result deadline only; does not cancel an underlying read or its process.
    try {
      state = await Promise.race([Promise.resolve().then(readAuthority),
        new Promise(resolve => { timer = setTimeout(() => resolve(deadline), deadlineMs); })]);
    } finally { clearTimeout(timer); }
    if (state === deadline || performance.now() - started >= deadlineMs) return result('UNKNOWN', legacy, 'authority-read-deadline');
    // IDB returns a structured clone. Keep the same invariant for arbitrary fixture readers.
    state = structuredClone(state);
    if (inspect(state) !== 'CONSISTENT')
      return result('UNKNOWN', legacy, 'authority-inconsistent');
    if (!equalToken(tokenOf(state), token))
      return result('REFUSED', legacy, 'authority-token-mismatch');
    if (state.raw !== raw.expected)
      return result('REFUSED', legacy, 'authority-content-mismatch');
    if (performance.now() - started >= deadlineMs) return result('UNKNOWN', legacy, 'authority-read-deadline');
    return result('AUTHORITY_OBSERVED_READ_ONLY', legacy, 'separate-transaction-read', {
      observedRaw: state.raw, observedToken: Object.freeze(tokenOf(state)),
      durability: 'NOT_PROVEN', acknowledgement: 'UNKNOWN'
    });
  } catch {
    return result('UNKNOWN', legacy ?? 'INVALID_RECEIPT', 'authority-read-error');
  }
}
