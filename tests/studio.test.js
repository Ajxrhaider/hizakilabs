/** Verify generated React pages remain portable, linked, and reproducible. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { renderPages } from '../studio/pages.js';

test('React studio pages are reproducible and connect to the existing site', async () => {
  const pages = renderPages();
  for (const [path, html] of Object.entries(pages)) {
    assert.equal(await readFile(path, 'utf8'), html);
    const doc = new JSDOM(html).window.document;
    assert.ok(doc.querySelector('main h1'));
    assert.equal(doc.querySelectorAll('.feature-card').length, 3);
    assert.ok(doc.querySelector('a[href="index.html#contact"]'));
    assert.ok(doc.querySelector(`nav a[href="${path}"][aria-current="page"]`));
  }
});
