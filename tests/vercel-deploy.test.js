/** Ensure Vercel deploys the public package and preview contact forms stay disabled. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {JSDOM} from 'jsdom';
import {buildVercelSite} from '../scripts/build-vercel-site.js';

test('Vercel build uses the curated production and non-production packages', async () => {
  const config = JSON.parse(await readFile('vercel.json', 'utf8'));
  assert.equal(config.buildCommand, 'node scripts/build-vercel-site.js');
  assert.equal(config.outputDirectory, 'build/vercel');
  for (const environment of ['production', 'preview', 'development', undefined]) {
    const dir = await mkdtemp(join(tmpdir(), 'vercel-public-'));
    try {
      await buildVercelSite(dir, environment);
      const document = new JSDOM(await readFile(join(dir, 'index.html'), 'utf8')).window.document;
      assert.equal(Boolean(document.querySelector('#contact-form')), environment === 'production');
      assert.equal(document.querySelector('meta[name="robots"]').content, environment === 'production' ? 'index, follow' : 'noindex, nofollow');
      for (const file of ['Readme.md', 'scripts/build-test-site.js', 'format/index.html', 'images/icon.webp', 'server.js', '.env']) {
        await assert.rejects(readFile(join(dir, file)), {code:'ENOENT'}, `${environment}: ${file}`);
      }
      assert.ok((await readFile(join(dir, 'images/hizaki-rebrand-icon-512.png'))).length > 0);
    } finally {
      await rm(dir, {recursive:true, force:true});
    }
  }
});
