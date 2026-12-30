/** Check every static public navigation link and fragment in the curated production package. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { buildProductionSite } from '../scripts/build-test-site.js';

test('published pages have valid same-site links and fragment targets', async () => {
  const root = await mkdtemp(join(tmpdir(), 'public-links-'));
  const documents = new Map();
  try {
    await buildProductionSite(root);
    async function collect(directory = '') {
      for (const entry of await readdir(join(root, directory), {withFileTypes:true})) {
        const file = join(directory, entry.name);
        if (entry.isDirectory()) await collect(file);
        else if (file.endsWith('.html')) {
          const url = new URL(`/${file}`, 'https://www.hizakilabs.com');
          documents.set('/' + file, new JSDOM(await readFile(join(root, file), 'utf8'), {url: url.href}).window.document);
        }
      }
    }
    await collect();
    assert.ok(documents.size >= 25);
    let count = 0;
    for (const page of ['/index.html', '/all-projects/index.html', '/worlds/index.html']) {
      assert.ok(documents.get(page).querySelector('a[href="https://skillpathschools.com/"]'), page);
    }
    for (const [file, document] of documents) {
      for (const link of document.querySelectorAll('a[href]')) {
        const raw = link.getAttribute('href');
        assert.doesNotMatch(raw, /svg\.hizakilabs\.com|github\.com\/Ajxrhaider\/SVG(?:\/|$)/i, file);
        assert.ok(raw && raw !== '#', `${file}: empty or placeholder link`);
        const url = new URL(raw, document.URL);
        assert.ok(['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol), `${file}: invalid link scheme ${raw}`);
        if (!['http:', 'https:'].includes(url.protocol) || !['www.hizakilabs.com', 'hizakilabs.com'].includes(url.hostname)) continue;
        count++;
        let pathname = decodeURIComponent(url.pathname);
        if (pathname.endsWith('/')) pathname += 'index.html';
        const target = documents.get(pathname);
        assert.ok(target, `${file}: missing local page ${url.pathname}`);
        if (url.hash) {
          const fragment = decodeURIComponent(url.hash.slice(1));
          assert.ok(target.getElementById(fragment) || [...target.querySelectorAll('[name]')].some(element => element.getAttribute('name') === fragment), `${file}: missing ${url.pathname}${url.hash}`);
        }
      }
    }
    assert.ok(count > 100, 'expected to audit the published navigation');
  } finally {
    await rm(root, {recursive:true, force:true});
  }
});
