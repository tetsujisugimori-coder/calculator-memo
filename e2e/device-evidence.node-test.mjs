import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { auditDeviceEvidence } from './device-evidence.mjs';

const trialId = '20000000-0000-4000-8000-000000000001';
const writeBoot = '20000000-0000-4000-8000-000000000002';
const attachBoot = '20000000-0000-4000-8000-000000000003';
const operationId = '20000000-0000-4000-8000-000000000004';
const writeTransaction = '20000000-0000-4000-8000-000000000005';
const firstReadTransaction = '20000000-0000-4000-8000-000000000006';
const attachReadTransaction = '20000000-0000-4000-8000-000000000007';

function fixture(scenario = 'reopen-read') {
  const expected = {
    version: 1, trialId, scenario, origin: 'https://device-test.example.invalid',
    head: '1'.repeat(40), tree: '2'.repeat(40),
    buildDigest: '3'.repeat(64), payloadDigest: '4'.repeat(64)
  };
  const create = (phase, bootId, kinds) => kinds.map((kind, index) => ({
    phase, bootId, trialId, sequence: index + 1, kind, operationId,
    ...(phase === 'write' && kind !== 'start' && kind !== 'readback' && {
      transactionId: writeTransaction
    }),
    ...(kind === 'readback' && {
      transactionId: phase === 'write' ? firstReadTransaction : attachReadTransaction,
      generation: 1, currentDigest: expected.payloadDigest, receiptDigest: expected.payloadDigest
    })
  }));
  const write = create('write', writeBoot, [
    'start', 'write-requested', 'request-succeeded', 'transaction-complete', 'readback'
  ]);
  const attach = scenario === 'save-read' ? [] : create('attach', attachBoot, [
    'start', 'attach-readonly', 'readback'
  ]);
  const boots = [{ phase: 'write', bootId: writeBoot, lastSequence: write.length }];
  if (attach.length) boots.push({ phase: 'attach', bootId: attachBoot, lastSequence: attach.length });
  return { expected, capture: { version: 1, identity: { ...expected }, complete: true, boots, events: [...write, ...attach] } };
}

for (const scenario of ['save-read', 'reload-read', 'reopen-read']) {
  test(`${scenario}: accepts the fixed synthetic receipt`, () => {
    const { expected, capture } = fixture(scenario);
    assert.deepEqual(auditDeviceEvidence(expected, capture), {
      status: 'PASS', reason: 'receipt-contract-matched', scope: 'SYNTHETIC_CONTRACT',
      deviceEvidenceStatus: 'NOT_TESTED', executionAllowed: false,
      writeAllowed: false, authority: 'NOT_ESTABLISHED'
    });
  });
}

test('recovers producer order from sequences after arrival order reverses', () => {
  const { expected, capture } = fixture();
  capture.events.reverse();
  assert.equal(auditDeviceEvidence(expected, capture).status, 'PASS');
});

const controls = [
  ['event missing', 'INCOMPLETE', 'event-gap', capture => capture.events.splice(2, 1)],
  ['no collector terminal', 'INCOMPLETE', 'capture-not-sealed', capture => { capture.complete = false; }],
  ['phase terminal missing', 'INCOMPLETE', 'capture-not-sealed', capture => capture.boots.pop()],
  ['duplicate sequence', 'FAIL', 'duplicate-sequence', capture => capture.events.push(capture.events[0])],
  ['mixed build', 'FAIL', 'trial-or-package-mismatch', capture => { capture.identity.buildDigest = 'a'.repeat(64); }],
  ['mixed trial', 'FAIL', 'invalid-or-foreign-event', capture => { capture.events[1].trialId = attachBoot; }],
  ['mixed boot', 'FAIL', 'event-boot-mismatch', capture => { capture.events[1].bootId = attachBoot; }],
  ['event after seal', 'FAIL', 'event-after-terminal', capture => { capture.events[4].sequence = 6; }],
  ['request success without commit', 'FAIL', 'required-event-order', capture => { capture.events[3].kind = 'request-succeeded'; }],
  ['commit from another transaction', 'FAIL', 'write-transaction-mismatch', capture => {
    capture.events[3].transactionId = firstReadTransaction;
  }],
  ['same read transaction reused after attach', 'FAIL', 'readback-transaction-mismatch', capture => {
    capture.events.at(-1).transactionId = firstReadTransaction;
  }],
  ['wrapped duplicate read transaction IDs', 'FAIL', 'readback-transaction-mismatch', capture => {
    capture.events[4].transactionId = [firstReadTransaction];
    capture.events.at(-1).transactionId = [firstReadTransaction];
  }],
  ['wrapped write transaction ID in readback', 'FAIL', 'readback-transaction-mismatch', capture => {
    capture.events[4].transactionId = [writeTransaction];
  }],
  ['readback changed', 'FAIL', 'synthetic-readback-mismatch', capture => { capture.events.at(-1).generation = 2; }],
  ['receipt belongs to another operation', 'FAIL', 'operation-mismatch', capture => { capture.events.at(-1).operationId = attachBoot; }],
  ['attach created a database', 'FAIL', 'attach-mutated-database', capture => { capture.events[6].kind = 'database-created'; }],
  ['aborted transaction', 'UNKNOWN', 'capture-reports-uncertain-outcome', capture => { capture.events[3].kind = 'transaction-abort'; }],
  ['retry after unknown', 'FAIL', 'mutation-after-unknown', capture => {
    capture.events[3].kind = 'outcome-unknown';
    capture.events[4].kind = 'write-requested';
  }]
];

for (const [name, status, reason, mutate] of controls) {
  test(name, () => {
    const { expected, capture } = fixture();
    mutate(capture);
    const report = auditDeviceEvidence(expected, capture);
    assert.equal(report.status, status);
    assert.equal(report.reason, reason);
    assert.equal(report.writeAllowed, false);
  });
}

test('CLI reads the two files and signals incomplete capture by exit code', () => {
  const { expected, capture } = fixture();
  const directory = mkdtempSync(join(tmpdir(), 'calculator-device-evidence-'));
  const expectedPath = join(directory, 'fixed.json');
  const capturePath = join(directory, 'capture.json');
  const script = fileURLToPath(new URL('./device-evidence.mjs', import.meta.url));
  try {
    writeFileSync(expectedPath, JSON.stringify(expected));
    writeFileSync(capturePath, JSON.stringify(capture));
    const accepted = spawnSync(process.execPath, [script, expectedPath, capturePath], { encoding: 'utf8' });
    assert.equal(accepted.status, 0);
    assert.equal(JSON.parse(accepted.stdout).status, 'PASS');
    capture.complete = false;
    writeFileSync(capturePath, JSON.stringify(capture));
    const incomplete = spawnSync(process.execPath, [script, expectedPath, capturePath], { encoding: 'utf8' });
    assert.equal(incomplete.status, 1);
    assert.equal(JSON.parse(incomplete.stdout).status, 'INCOMPLETE');
  } finally {
    rmSync(directory, { recursive: true });
  }
});
