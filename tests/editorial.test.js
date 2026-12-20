import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

for (const file of ['cook.html', 'track.html', 'wait.html']) {
  test(`${file} offers accessible, non-placeholder navigation`, async () => {
    const document = new JSDOM(await readFile(file, 'utf8')).window.document;
    assert.equal(document.querySelectorAll('main h1').length, 1);
    assert.ok(document.querySelector('a[href="#main"]'));
    assert.ok(document.querySelector('nav[aria-label]'));
    for (const link of document.querySelectorAll('a')) {
      assert.notEqual(link.getAttribute('href'), '#');
      if (link.target === '_blank') assert.match(link.rel, /noopener/);
    }
  });
}
