/** Ensure the shared design survives static rendering and curated deployment. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildTestSite, buildProductionSite } from '../scripts/build-test-site.js';

const pages = ['index.html','home.html','worlds.html','studio.html','capabilities.html','all-projects.html','cook.html','track.html','wait.html','legal-notice.html','privacy-policy.html','terms-of-service.html','links.html','labs-links.html','john-hizaki.html','outnow/index.html','outofpucket/index.html','uv-oc/index.html','out now/index.html'];
test('every public page loads the shared cinematic design', async () => {
  for (const page of pages) assert.match(await readFile(page, 'utf8'), /\/styles\/cinematic\.css\?v=hl-rebrand-6/, page);
});
test('both deployment packages include the shared design', async () => {
  for (const build of [buildTestSite, buildProductionSite]) {
    const dir = await mkdtemp(join(tmpdir(), 'hizaki-reskin-'));
    try { await build(dir); assert.match(await readFile(join(dir, 'styles/cinematic.css'),'utf8'), /Site-wide campaign system/); }
    finally { await rm(dir, {recursive:true,force:true}); }
  }
});
