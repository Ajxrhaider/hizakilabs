/** Unknown working locations must never deploy staging or production. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';

for (const script of ['scripts/deploy-cpanel.sh', 'scripts/deploy-cpanel-production.sh']) {
  test(`${script} fails closed outside cPanel checkout`, () => {
    const result = spawnSync('/bin/bash', [script], {encoding:'utf8'});
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /no files (were )?deploy/i);
  });
}

test('cPanel dispatcher distinguishes staging and production checkouts', async () => {
  const script = await readFile('scripts/deploy-cpanel.sh', 'utf8');
  assert.match(script, /hizakilabs-reporepositories\/hizakilabs/);
  assert.match(script, /hizakilabs-production-repo/);
  assert.match(script, /deploy-cpanel-test\.sh/);
  assert.match(script, /deploy-cpanel-production\.sh/);
});
