import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const candidate = readFileSync(new URL('../../research/pages-release/integrated-ci.yml', import.meta.url), 'utf8');
const live = readFileSync(new URL('../../.github/workflows/deploy-pages.yml', import.meta.url), 'utf8');
const git = (...args) => spawnSync('git', args, { encoding: 'utf8' }).stdout.trim();

function scriptFor(name) {
  const step = candidate.split('      - name: ' + name + '\n')[1];
  return step.split('        run: |\n')[1].split('\n').slice(0, step.split('        run: |\n')[1].split('\n').findIndex(line => !line.startsWith('          '))).map(line => line.slice(10)).join('\n');
}

function run(script, overrides) {
  return spawnSync('bash', ['-c', script], { env: { ...process.env, ...overrides } }).status;
}

test('current push and dispatch can deploy, while the inactive proposal has only read-only dispatch', () => {
  assert.match(live, /\n  push:\s+branches:\s+- main/);
  assert.match(live, /\n  workflow_dispatch:/);
  assert.match(live, /actions\/upload-pages-artifact/);
  assert.match(live, /actions\/deploy-pages/);
  assert.deepEqual(candidate.split('\n').filter(line => /^  [\w_]+:/.test(line)).map(line => line.split(':')[0].trim()),
    ['workflow_dispatch', 'contents', 'verify']);
  assert.doesNotMatch(candidate, /deploy-pages|upload-pages-artifact|id-token|pages: write|workflow_run|repository_dispatch/);
});

const actor = {
  DISPATCH_REF: 'refs/heads/main', REQUEST_ACTOR: 'owner', TRIGGER_ACTOR: 'owner',
  OWNER_ACCOUNT: 'owner', GITHUB_RUN_ATTEMPT: '1',
};
for (const [name, overrides, accepted] of [
  ['owner', {}, true],
  ['tag', { DISPATCH_REF: 'refs/tags/main' }, false],
  ['old branch', { DISPATCH_REF: 'refs/heads/old' }, false],
  ['App dispatch', { REQUEST_ACTOR: 'external-app[bot]' }, false],
  ['different triggering actor', { TRIGGER_ACTOR: 'other' }, false],
  ['rerun', { GITHUB_RUN_ATTEMPT: '2' }, false],
  ['owner unknown', { OWNER_ACCOUNT: '' }, false],
]) {
  test('dispatch: ' + name, () => {
    assert.equal(run(scriptFor('Check dispatch ref, account and attempt'), { ...actor, ...overrides }) === 0, accepted);
  });
}

test('identity: same SHA and tree qualify; stale, missing and mismatched inputs reject', () => {
  const head = git('rev-parse', 'HEAD');
  const env = { EXPECTED_COMMIT: head, DISPATCH_SHA: head, EXPECTED_TREE: git('rev-parse', 'HEAD^{tree}'),
    GITHUB_RUN_ID: 'synthetic', GITHUB_RUN_ATTEMPT: '1' };
  const script = scriptFor('Verify integrated identity before running repository code');
  assert.equal(run(script, env), 0);
  for (const override of [
    { DISPATCH_SHA: 'a'.repeat(40) },
    { EXPECTED_COMMIT: 'refs/heads/main' },
    { EXPECTED_TREE: '' },
    { EXPECTED_TREE: '0'.repeat(40) },
  ]) assert.notEqual(run(script, { ...env, ...override }), 0);
});
