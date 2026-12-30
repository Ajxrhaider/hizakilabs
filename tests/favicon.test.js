/** Every HTML document should declare the same working, correctly sized site icons. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { buildProductionSite } from '../scripts/build-test-site.js';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import { createApp } from '../server.js';

// Inspect the deployed allowlist, not drafts or unrelated files in the checkout.
async function htmlFiles(directory) {
  const result = [];
  for (const entry of await readdir(directory, {withFileTypes:true})) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await htmlFiles(path));
    else if (/\.html$/i.test(entry.name)) result.push(path);
  }
  return result;
}
test('all published pages declare the shared favicon and touch icon', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'favicon-public-'));
  try {
    await buildProductionSite(dir);
    const files = await htmlFiles(dir);
    assert.ok(files.length >= 25);
    for (const path of files) {
      const document = new JSDOM(await readFile(path, 'utf8')).window.document;
      assert.ok(document.querySelector('head link[rel="icon"][href="/favicon-hizaki-rebrand.ico"]'), path);
      assert.ok(document.querySelector('head link[rel="icon"][sizes="32x32"][href="/images/hizaki-rebrand-favicon-32.png"]'), path);
      assert.ok(document.querySelector('head link[rel="apple-touch-icon"][sizes="180x180"][href="/images/hizaki-rebrand-apple-touch-icon.png"]'), path);
    }
  } finally {
    await rm(dir, {recursive: true, force: true});
  }
});

test('PNG and manifest icon sizes match their declarations', async () => {
  const manifest = JSON.parse(await readFile('site.webmanifest', 'utf8'));
  const checks = [['images/hizaki-rebrand-favicon-32.png', 32], ['images/hizaki-rebrand-apple-touch-icon.png', 180], ...manifest.icons.map(icon => [icon.src.slice(1), Number(icon.sizes.split('x')[0])])];
  for (const [path, size] of checks) {
    const png = await readFile(path);
    assert.equal(png.subarray(0,8).toString('hex'), '89504e470d0a1a0a', path);
    assert.equal(png.readUInt32BE(16), size, path);
    assert.equal(png.readUInt32BE(20), size, path);
  }
});

test('Node server serves the icon assets for clean and legacy pages', async () => {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try {
    const origin = `http://127.0.0.1:${server.address().port}`;
    for (const [path, type] of [['/favicon-hizaki-rebrand.ico','image/'],['/images/hizaki-rebrand-favicon-32.png','image/png'],['/images/hizaki-rebrand-apple-touch-icon.png','image/png'],['/images/hizaki-rebrand-icon-192.png','image/png'],['/images/hizaki-rebrand-icon-512.png','image/png']]) {
      const response = await fetch(origin + path);
      assert.equal(response.status, 200, path);
      assert.ok(response.headers.get('content-type').startsWith(type), path);
      assert.ok((await response.arrayBuffer()).byteLength > 0, path);
    }
  } finally { await new Promise(resolve => server.close(resolve)); }
});
