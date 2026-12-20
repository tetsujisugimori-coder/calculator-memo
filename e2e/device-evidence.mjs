import { readFile } from 'node:fs/promises';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const gitObject = /^[0-9a-f]{40}$/;
const sha256 = /^[0-9a-f]{64}$/;
const scenarios = new Set(['save-read', 'reload-read', 'reopen-read']);
const identityFields = ['trialId', 'head', 'tree', 'buildDigest', 'payloadDigest', 'origin', 'scenario'];
const writeEvents = ['start', 'write-requested', 'request-succeeded', 'transaction-complete', 'readback'];
const attachEvents = ['start', 'attach-readonly', 'readback'];
const faultEvents = new Set(['transaction-abort', 'outcome-unknown']);
const allowedEvents = new Set([...writeEvents, ...attachEvents, ...faultEvents, 'database-created']);

function matches(pattern, value) {
  return typeof value === 'string' && pattern.test(value);
}

function result(status, reason) {
  return {
    status, reason, scope: 'SYNTHETIC_CONTRACT', deviceEvidenceStatus: 'NOT_TESTED',
    executionAllowed: false, writeAllowed: false, authority: 'NOT_ESTABLISHED'
  };
}

function fixedOrigin(origin) {
  try {
    const url = new URL(origin);
    return url.protocol === 'https:' && url.origin === origin;
  } catch {
    return false;
  }
}

function validExpected(value) {
  return value?.version === 1 && matches(uuid, value.trialId) && matches(gitObject, value.head)
    && matches(gitObject, value.tree) && matches(sha256, value.buildDigest) && matches(sha256, value.payloadDigest)
    && fixedOrigin(value.origin) && scenarios.has(value.scenario);
}

function safeCount(value) {
  return Number.isSafeInteger(value) && value >= 1 && value <= 64;
}

function checkBoot(record, rows) {
  if (!safeCount(record.lastSequence)) return result('FAIL', 'invalid-terminal-sequence');
  const ordered = rows.toSorted((a, b) => a.sequence - b.sequence);
  if (new Set(ordered.map(row => row.sequence)).size !== ordered.length) {
    return result('FAIL', 'duplicate-sequence');
  }
  if (ordered.some(row => row.sequence > record.lastSequence)) {
    return result('FAIL', 'event-after-terminal');
  }
  if (ordered.length !== record.lastSequence) return result('INCOMPLETE', 'event-gap');
  return ordered;
}

function inspectFault(events, phase) {
  const terminal = events.findIndex(row => faultEvents.has(row.kind));
  if (terminal === -1) return undefined;
  const permittedPrefix = phase === 'write' ? writeEvents : attachEvents;
  if (events.slice(0, terminal).some((row, index) => row.kind !== permittedPrefix[index])) {
    return result('FAIL', 'wrong-fault-prefix');
  }
  if (events.slice(terminal + 1).some(row => row.kind !== 'readback')) {
    return result('FAIL', 'mutation-after-unknown');
  }
  return result('UNKNOWN', 'capture-reports-uncertain-outcome');
}

export function auditDeviceEvidence(expected, capture) {
  if (!validExpected(expected)) return result('FAIL', 'invalid-fixed-input');
  if (capture?.version !== 1 || !capture.identity || !Array.isArray(capture.events)
      || !Array.isArray(capture.boots) || capture.events.length > 128 || capture.boots.length > 2) {
    return result('FAIL', 'invalid-capture');
  }
  if (identityFields.some(field => expected[field] !== capture.identity[field])) {
    return result('FAIL', 'trial-or-package-mismatch');
  }
  const phases = expected.scenario === 'save-read' ? ['write'] : ['write', 'attach'];
  const boots = new Map();
  for (const boot of capture.boots) {
    if (!phases.includes(boot?.phase) || !matches(uuid, boot?.bootId)
        || boots.has(boot.phase) || [...boots.values()].some(other => other.bootId === boot.bootId)) {
      return result('FAIL', 'invalid-or-duplicate-boot');
    }
    boots.set(boot.phase, boot);
  }

  const events = new Map(phases.map(phase => [phase, []]));
  for (const event of capture.events) {
    if (!events.has(event?.phase) || !matches(uuid, event?.bootId) || event.trialId !== expected.trialId
        || !safeCount(event.sequence) || !allowedEvents.has(event.kind)) {
      return result('FAIL', 'invalid-or-foreign-event');
    }
    if (event.phase === 'attach' && (event.kind === 'database-created' || event.kind === 'write-requested')) {
      return result('FAIL', 'attach-mutated-database');
    }
    const boot = boots.get(event.phase);
    if (boot && event.bootId !== boot.bootId) return result('FAIL', 'event-boot-mismatch');
    events.get(event.phase).push(event);
  }

  if (capture.complete !== true || phases.some(phase => !boots.has(phase))) {
    return result('INCOMPLETE', 'capture-not-sealed');
  }

  const orderedByPhase = new Map();
  for (const phase of phases) {
    const ordered = checkBoot(boots.get(phase), events.get(phase));
    if (!Array.isArray(ordered)) return ordered;
    orderedByPhase.set(phase, ordered);
  }

  let uncertain;
  let writtenOperation;
  let writeTransaction;
  const readTransactions = new Set();
  for (const [phase, ordered] of orderedByPhase) {
    const fault = inspectFault(ordered, phase);
    if (fault?.status === 'FAIL') return fault;
    const required = phase === 'write' ? writeEvents : attachEvents;
    if (!fault && (ordered.length !== required.length || ordered.some((row, index) => row.kind !== required[index]))) {
      return result('FAIL', 'required-event-order');
    }
    if (phase === 'write') {
      const request = ordered.find(row => row.kind === 'write-requested');
      writtenOperation = request?.operationId;
      writeTransaction = request?.transactionId;
      const transactionEvents = ordered.filter(row => writeEvents.slice(1, 4).includes(row.kind));
      if (request && (!matches(uuid, writeTransaction)
          || transactionEvents.some(row => row.transactionId !== writeTransaction))) {
        return result('FAIL', 'write-transaction-mismatch');
      }
    }
    if (fault) {
      uncertain = fault;
      continue;
    }
    if (!matches(uuid, writtenOperation) || ordered.slice(1).some(row => row.operationId !== writtenOperation)) {
      return result('FAIL', 'operation-mismatch');
    }
    const readback = ordered.at(-1);
    if (!matches(uuid, readback.transactionId) || readback.transactionId === writeTransaction
        || readTransactions.has(readback.transactionId)) {
      return result('FAIL', 'readback-transaction-mismatch');
    }
    readTransactions.add(readback.transactionId);
    if (readback.currentDigest !== expected.payloadDigest || readback.receiptDigest !== expected.payloadDigest
        || readback.generation !== 1) {
      return result('FAIL', 'synthetic-readback-mismatch');
    }
  }

  return uncertain ?? result('PASS', 'receipt-contract-matched');
}

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , expectedPath, capturePath, extra] = process.argv;
  let outcome;
  if (!expectedPath || !capturePath || extra) {
    outcome = result('FAIL', 'usage-expected-json-capture-json');
  } else {
    try {
      outcome = auditDeviceEvidence(await readJson(expectedPath), await readJson(capturePath));
    } catch {
      outcome = result('FAIL', 'unreadable-json-input');
    }
  }
  process.stdout.write(JSON.stringify(outcome) + '\n');
  process.exitCode = outcome.status === 'PASS' ? 0 : 1;
}
