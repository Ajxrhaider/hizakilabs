/** Reproducibility and fallback coverage for React-powered public pages. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { renderPages } from '../site/render.js';
import { projects } from '../js/projects.js';

test('React pages are reproducible, navigable and retain static content', async () => {
  for (const [path, html] of Object.entries(renderPages())) {
    assert.equal(await readFile(path, 'utf8'), html, path);
    const doc = new JSDOM(html).window.document;
    assert.equal(doc.querySelectorAll('main h1').length, 1, path);
    assert.ok(doc.querySelector('script[type=module][src$="js/site-app.js"]'), path);
    assert.ok(doc.querySelector('main a, header a'), path);
    if (path === 'all-projects.html') assert.equal(doc.querySelectorAll('.work-card').length, projects.length);
    if (path.includes('/')) {
      assert.ok(doc.querySelector('main img[alt]'));
      assert.ok(doc.querySelectorAll('.music-links a').length >= 1);
      for (const link of doc.querySelectorAll('.music-links a')) assert.match(link.rel, /noopener/);
    }
  }
});

// Static hosts serve the same fallback documents at the clean directory URLs.
test('clean directory indexes match the React documents', async () => {
  for (const name of ['home','all-projects','privacy-policy','terms-of-service','legal-notice','cook','track','wait','worlds','studio','capabilities']) {
    assert.equal(await readFile(`${name}/index.html`, 'utf8'), await readFile(`${name}.html`, 'utf8'), name);
  }
});
