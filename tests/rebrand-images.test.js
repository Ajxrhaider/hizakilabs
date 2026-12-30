/** Guard against restoring the specific superseded artwork identified by the owner. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

test('the shared wide background is not the superseded image', async () => {
  const image = await readFile(new URL('../images/Hizaki Labs wide 2.png', import.meta.url));
  const digest = createHash('sha256').update(image).digest('hex');
  assert.notEqual(digest, 'e3b22d0db974e51c6b78b7a52c648954ecb693d9485e7b39e07ac274045fb5cb');
});

test('the 512px icon is not the superseded image', async () => {
  const image = await readFile(new URL('../images/icon-512.png', import.meta.url));
  const digest = createHash('sha256').update(image).digest('hex');
  assert.notEqual(digest, 'e42e55fd06d5078682487c28035dd34a52c3881b6294d24cef3abdf50c7b2069');
});

// Public pages should use the replacement marks, not the identified legacy artwork.
test('rendered brand references use the replacement assets', async () => {
  const { renderPages } = await import('../site/render.js');
  const pages = renderPages();
  for (const path of ['links.html', 'labs-links.html', 'john-hizaki.html', 'legal-notice.html', 'privacy-policy.html', 'terms-of-service.html']) {
    assert.doesNotMatch(pages[path], /\/images\/(?:icon\.webp|John%20Hizaki\.webp)/i, path);
    assert.match(pages[path], /\/images\/(?:icon-512|john-hizaki-rebrand)\.png/i, path);
  }
  const css = await readFile(new URL('../styles/expansion.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /\/images\/bg\.png/i);
  const homeCss = await readFile(new URL('../style.css', import.meta.url), 'utf8');
  assert.doesNotMatch(homeCss, /images\/bg\.png/i);
});
