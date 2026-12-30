/** The automated hosting package must not leak repository files or submit real contact forms. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { JSDOM } from 'jsdom';
import { buildTestSite, buildProductionSite } from '../scripts/build-test-site.js';

test('test-site build is public-only, keeps navigation and disables form submissions', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'hizaki-test-site-'));
  try {
    await buildTestSite(dir);
    const html = await readFile(join(dir, 'index.html'), 'utf8');
    const doc = new JSDOM(html).window.document;
    assert.equal(doc.querySelector('#contact-form'), null);
    assert.match(doc.querySelector('#contact').textContent, /contact form is disabled/i);
    assert.equal(doc.querySelector('meta[name="robots"]').content, 'noindex, nofollow');
    assert.equal(doc.querySelectorAll('#project-fallback .work-card').length, 6);
    assert.match(await readFile(join(dir, 'robots.txt'), 'utf8'), /Disallow: \//);
    for (const file of ['server.js', 'package.json', '.env', 'serviceAccountKey.json', 'Samples.rar', '.git', 'sitemap.xml']) {
      await assert.rejects(readFile(join(dir, file)), {code:'ENOENT'});
    }
    for (const file of ['worlds/index.html', 'all-projects/index.html', 'js/site-app.js', 'styles/tailwind.css', 'outnow/images/UNdervolt - Overclock.png']) {
      assert.ok((await readFile(join(dir, file))).length > 0, file);
    }
    assert.ok((await readdir(dir)).includes('index.html'));
    await writeFile(join(dir, 'keep.txt'), 'untouched');
    await assert.rejects(buildTestSite(dir), /must be empty/);
    assert.equal(await readFile(join(dir, 'keep.txt'), 'utf8'), 'untouched');
  } finally { await rm(dir, {recursive:true, force:true}); }
});

// Every bundled local script, image and stylesheet reference must actually exist.
test('test-site HTML includes its local frontend assets', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'hizaki-test-assets-'));
  async function visit(relative = '') {
    for (const item of await readdir(join(dir, relative), {withFileTypes:true})) {
      const path = join(relative, item.name);
      if (item.isDirectory()) await visit(path);
      else if (path.endsWith('.html')) {
        const doc = new JSDOM(await readFile(join(dir, path), 'utf8'), {url: `https://example.test/${path}`}).window.document;
        for (const element of doc.querySelectorAll('script[src],img[src],link[href]')) {
          if (element.tagName === 'LINK' && !['stylesheet','icon','apple-touch-icon','manifest'].includes(element.rel)) continue;
          const url = new URL(element.getAttribute('src') || element.getAttribute('href'), doc.URL);
          if (url.origin !== 'https://example.test') continue;
          const target = join(dir, decodeURIComponent(url.pathname));
          assert.ok((await readFile(target)).length, `${path}: ${url.pathname}`);
        }
      }
    }
  }
  try { await buildTestSite(dir); await visit(); }
  finally { await rm(dir, {recursive:true, force:true}); }
});

// Production enables the existing provider, but must still exclude private repository files.
test('production package enables the existing form and retains public crawl files', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'hizaki-production-'));
  try {
    await buildProductionSite(dir);
    const doc = new JSDOM(await readFile(join(dir, 'index.html'), 'utf8')).window.document;
    assert.equal(doc.querySelector('#contact-form').getAttribute('action'), 'https://formspree.io/f/xldlwynl');
    assert.equal(doc.querySelector('#contact-form').method.toLowerCase(), 'post');
    assert.equal(doc.querySelector('meta[name="robots"]').content, 'index, follow');
    assert.match(await readFile(join(dir, 'robots.txt'), 'utf8'), /Sitemap:/);
    assert.match(await readFile(join(dir, 'sitemap.xml'), 'utf8'), /hizakilabs\.com/);
    for (const name of ['server.js', 'package.json', '.env', 'serviceAccountKey.json', '.git', '.cpanel.yml', 'images/icon.webp', 'images/John Hizaki.webp', 'images/bg.png']) {
      await assert.rejects(readFile(join(dir, name)), {code:'ENOENT'});
    }
    await assert.rejects(buildProductionSite(dir), /must be empty/);
  } finally { await rm(dir, {recursive:true, force:true}); }
});
