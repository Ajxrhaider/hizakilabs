/** Protect the accessible, no-script feature links and original artwork. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildProductionSite } from '../scripts/build-test-site.js';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('homepage feature deck links to existing studio destinations', async () => {
  const html = await readFile('index.html', 'utf8');
  const section = html.match(/<section class="feature-deck"[\s\S]*?<\/section>/)?.[0];
  assert.ok(section);
  for (const path of ['/worlds/', '/outnow/', '/studio/']) assert.ok(section.includes(`href="${path}"`));
  assert.match(section, /aria-labelledby="feature-deck-title"/);
  const css = await readFile('styles/studio.css', 'utf8');
  assert.match(css, /prefers-reduced-motion:reduce/);
  for (const image of ['Hizaki Labs wide 2.png', 'UNdervolt - Overclock.webp']) await readFile(`images/${image}`);
});

// Curated deployment must carry the artwork referenced from CSS.
test('production package includes cinematic artwork', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'hizaki-cinematic-'));
  try {
    await buildProductionSite(dir);
    for (const image of ['Hizaki Labs wide 2.png', 'UNdervolt - Overclock.webp']) await readFile(join(dir, 'images', image));
  } finally { await rm(dir, { recursive: true, force: true }); }
});
