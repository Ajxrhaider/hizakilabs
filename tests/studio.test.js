/** Verify generated React pages remain portable, linked, and reproducible. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { renderPages } from '../studio/render.js';

test('React studio pages are reproducible and connect to the existing site', async () => {
  const pages = renderPages();
  for (const [path, html] of Object.entries(pages)) {
    assert.equal(await readFile(path, 'utf8'), html);
    const doc = new JSDOM(html).window.document;
    assert.ok(doc.querySelector('main h1'));
    assert.equal(doc.querySelector('script[type=module]').getAttribute('src'), '/js/studio-app.js?v=worlds-search-1');
    assert.equal(doc.querySelector('#studio-search-input'), null, 'search is only shown once React is ready');
    assert.equal(doc.querySelectorAll('.feature-card').length, 3);
    assert.ok(doc.querySelector('a[href="/#contact"]'));
    assert.ok(doc.querySelector(`nav a[href="/${path.replace('.html', '')}/"][aria-current="page"]`));
  }
});
