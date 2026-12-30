/** GitHub Pages must deploy the curated build, never the whole repository checkout. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Pages workflow builds and uploads only the production allowlist', async () => {
  const workflow = await readFile(new URL('../.github/workflows/jekyll-gh-pages.yml', import.meta.url), 'utf8');
  assert.match(workflow, /actions\/setup-node@/);
  assert.match(workflow, /npm ci/);
  assert.match(workflow, /npm run build:production-site/);
  assert.match(workflow, /actions\/upload-pages-artifact@[\s\S]*?path: build\/afeeshost-production/);
  assert.doesNotMatch(workflow, /jekyll-build-pages/);
});
