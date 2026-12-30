/** Regression checks for contact delivery and public-file boundaries. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import http from 'node:http';
import { createApp } from '../server.js';
import { publicFiles } from '../scripts/build-test-site.js';

async function withServer(store, run) {
  const server = createApp({ store }).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try { await run(`http://127.0.0.1:${server.address().port}`); }
  finally { await new Promise(resolve => server.close(resolve)); }
}
const valid = { name: 'Test User', email: 'TEST@example.com', subject: 'Hello', message: 'A valid message for you.' };
const post = (base, body, endpoint = '/api/submit-form') => fetch(base + endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('serves website but not repository and private files', () => withServer(null, async base => {
  assert.equal((await fetch(base + '/')).status, 200);
  for (const file of ['/worlds.html', '/studio.html', '/capabilities.html', '/js/studio-app.js', '/js/site-app.js', '/outnow/index.html', '/outofpucket/index.html', '/uv-oc/index.html', '/outnow/', '/outofpucket/', '/uv-oc/']) assert.equal((await fetch(base + file)).status, 200);
  // The legacy music alias is part of the curated static package too.
  for (const file of ['/out%20now/', '/out%20now/index.html', '/out%20now/images/UNdervolt%20-%20Overclock.png']) assert.equal((await fetch(base + file)).status, 200, file);
  for (const route of ['/outnow', '/outofpucket', '/uv-oc', '/out%20now']) {
    const result = await fetch(base + route + '?source=test', {redirect:'manual'});
    assert.equal(result.status, 308);
    assert.equal(result.headers.get('location'), `${route}/?source=test`);
  }
  assert.equal((await fetch(base + '/studio/pages.js')).status, 404);
  for (const file of ['/server.js', '/serviceAccountKey.json', '/.env', '/memory-live/2026-12-18-hizakilabs-memory.md', '/package.json']) assert.equal((await fetch(base + file)).status, 404);
}));

test('the Node server exposes the curated production files, not neighboring drafts', () => withServer(null, async base => {
  for (const file of [...publicFiles, 'robots.txt', 'sitemap.xml']) {
    assert.equal((await fetch(`${base}/${file.split('/').map(encodeURIComponent).join('/')}`, {method:'HEAD'})).status, 200, file);
  }
  for (const file of ['/images/manifest.csv', '/images/README.txt', '/images/Hizaki_Brand_Proofs_DRAFT_All_Sheets.pdf', '/images/JH_Icon_Black_1024x1024_73.png', '/js/projects.js', '/styles/components.css']) {
    assert.equal((await fetch(base + file)).status, 404, file);
  }
}));

test('retired artwork is not served by the optional Node server', () => withServer(null, async base => {
  for (const file of ['/images/icon.webp', '/images/John%20Hizaki.webp', '/images/bg.png', '/images/Hizaki%20Labs%20wide.png', '/outnow/images/icon.png', '/images/AJXRHAIDER.jpg']) {
    assert.equal((await fetch(base + file)).status, 404, file);
  }
  for (const file of ['/images/hizaki-rebrand-icon-512.png', '/images/john-hizaki-rebrand.png', '/images/hizaki-rebrand-wide.png']) {
    assert.equal((await fetch(base + file)).status, 200, file);
  }
}));

test('rejects invalid submissions and never claims unsaved messages were delivered', () => withServer(null, async base => {
  assert.equal((await post(base, { ...valid, name: '  ' })).status, 400);
  assert.equal((await post(base, { ...valid, message: {} })).status, 400);
  assert.equal((await post(base, { ...valid, email: 'wrong' })).status, 400);
  assert.equal((await post(base, valid)).status, 503);
  assert.equal((await post(base, valid, '/api/send-email')).status, 501);
}));

test('stores normalized submissions and handles storage failures', async () => {
  let saved;
  await withServer(async value => { saved = value; }, async base => {
    assert.equal((await post(base, valid)).status, 201);
    assert.equal(saved.email, 'TEST@example.com');
  });
  await withServer(async () => { throw new Error('test failure'); }, async base => assert.equal((await post(base, valid)).status, 503));
});

test('limits JSON request size and handles malformed JSON', () => withServer(null, async base => {
  const malformed = await fetch(base + '/api/submit-form', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
  assert.equal(malformed.status, 400);
  assert.equal((await post(base, { ...valid, message: 'x'.repeat(20000) })).status, 413);
}));

test('rejects unsupported content types and limits repeated contact submissions', () => withServer(null, async base => {
  const badType = await fetch(base + '/api/submit-form', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{}' });
  assert.equal(badType.status, 415);
  assert.equal(badType.headers.get('cache-control'), 'no-store');
  // The invalid request also consumes a bucket slot; no request is written to Firestore here.
  for (let i = 0; i < 19; i++) assert.equal((await post(base, valid)).status, 503);
  const limited = await post(base, valid);
  assert.equal(limited.status, 429);
  assert.ok(limited.headers.get('retry-after'));
}));

test('rejects embedded control characters without storing the submission', () => withServer(async () => { throw new Error('must not store'); }, async base => {
  assert.equal((await post(base, { ...valid, subject: 'Hello\u0000world' })).status, 400);
  assert.equal((await post(base, { ...valid, name: '\tTest User' })).status, 400);
  assert.equal((await post(base, { ...valid, email: 'TEST@example.com\n' })).status, 400);
  assert.equal((await post(base, { ...valid, message: 'Valid text\u0001bad character' })).status, 400);
}));

test('accepts normal multiline messages', () => withServer(async () => {}, async base => {
  assert.equal((await post(base, { ...valid, message: 'First line\nSecond line\tend' })).status, 201);
}));

test('static pages allow GET and HEAD but not write methods', () => withServer(null, async base => {
  for (const path of ['/', '/privacy-policy.html', '/styles/studio.css']) {
    assert.equal((await fetch(base + path, { method: 'HEAD' })).status, 200);
    const denied = await fetch(base + path, { method: 'POST' });
    assert.equal(denied.status, 405);
    assert.equal(denied.headers.get('allow'), 'GET, HEAD');
  }
  assert.equal((await fetch(base + '/api/health')).status, 200);
}));

// Fresh HTML and catalog assets must be revalidated after deployment.
test('HTML and frontend assets revalidate after deployments', async () => {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try {
    const origin = `http://127.0.0.1:${server.address().port}`;
    for (const file of ['/', '/index.html', '/js/site-app.js', '/styles/studio.css']) {
      const response = await fetch(origin + file);
      assert.equal(response.status, 200);
      assert.match(response.headers.get('cache-control'), /no-cache/);
    }
  } finally { await new Promise(resolve => server.close(resolve)); }
});

// Clean URLs are explicit, read-only routes; legacy HTML remains available.
test('serves clean URLs and preserves HTML aliases', () => withServer(null, async base => {
  for (const name of ['home','all-projects','privacy-policy','terms-of-service','legal-notice','cook','track','wait','worlds','studio','capabilities']) {
    const result = await fetch(`${base}/${name}/`);
    assert.equal(result.status, 200, name);
    assert.equal(result.headers.get('cache-control'), 'no-cache');
    assert.equal(await result.text(), await (await fetch(`${base}/${name}.html`)).text());
    const redirect = await fetch(`${base}/${name}?x=1`, {redirect:'manual'});
    assert.equal(redirect.status, 308);
    assert.equal(redirect.headers.get('location'), `/${name}/?x=1`);
    assert.equal((await fetch(`${base}/${name}/`, {method:'POST'})).status, 405);
  }
  assert.equal((await fetch(`${base}/studio/pages.js`)).status, 404);
}));

// The API accepts plain JSON only and will not inflate compressed input.
test('rejects compressed API request bodies', () => withServer(null, async base => {
  const response = await fetch(base + '/api/submit-form', {method:'POST',headers:{'Content-Type':'application/json','Content-Encoding':'gzip'},body:gzipSync(JSON.stringify(valid))});
  assert.equal(response.status, 415);
  assert.equal(response.headers.get('cache-control'), 'no-store');
}));

// Non-submission methods must not exhaust the per-client submission quota.
test('contact rate limit only counts POST submissions', () => withServer(null, async base => {
  for (let i = 0; i < 25; i++) assert.equal((await fetch(base + '/api/submit-form')).status, 404);
  for (let i = 0; i < 20; i++) assert.equal((await post(base, valid)).status, 503);
  assert.equal((await post(base, valid)).status, 429);
}));

// Published sitemap locations must resolve through the optional server.
test('sitemap lists unique, reachable public pages including music releases', () => withServer(null, async base => {
  const xml = await (await fetch(base + '/sitemap.xml')).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]));
  assert.ok(urls.length > 0);
  assert.equal(new Set(urls.map(url => url.href)).size, urls.length);
  for (const path of ['/outnow/', '/outofpucket/', '/uv-oc/']) assert.ok(urls.some(url => url.pathname === path));
  for (const url of urls) {
    assert.equal(url.origin, 'https://www.hizakilabs.com');
    assert.equal((await fetch(base + url.pathname)).status, 200, url.pathname);
  }
}));

// Native fetch normalizes dot segments, so use raw HTTP paths to test the boundary.
test('encoded traversal cannot escape the public asset allowlist', () => withServer(null, async base => {
  const rawRequest = path => new Promise((resolve, reject) => {
    const url = new URL(base);
    const request = http.get({ hostname: url.hostname, port: url.port, path }, response => {
      response.resume();
      response.on('end', () => resolve(response.statusCode));
    });
    request.on('error', reject);
  });
  for (const path of ['/images/%2e%2e/server.js', '/styles/%2e%2e/package.json',
    '/js/%2e%2e/serviceAccountKey.json', '/images/%2e%2e%2fserver.js',
    '/images/%2E%2E%2f.env', '/images/%5c..%5cserver.js', '/images/%zz']) {
    assert.equal(await rawRequest(path), 404, path);
  }
  assert.equal(await rawRequest('/images/icon%2Epng'), 404);
  assert.equal(await rawRequest('/images/icon-512%2Epng'), 200);
}));
