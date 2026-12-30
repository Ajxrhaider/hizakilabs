/** Guard against restoring the specific superseded artwork identified by the owner. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

test('the shared wide background is not the superseded image', async () => {
  const image = await readFile(new URL('../images/hizaki-rebrand-wide.png', import.meta.url));
  const digest = createHash('sha256').update(image).digest('hex');
  assert.notEqual(digest, 'e3b22d0db974e51c6b78b7a52c648954ecb693d9485e7b39e07ac274045fb5cb');
});

test('the 512px icon is not the superseded image', async () => {
  const image = await readFile(new URL('../images/hizaki-rebrand-icon-512.png', import.meta.url));
  const digest = createHash('sha256').update(image).digest('hex');
  assert.notEqual(digest, 'e42e55fd06d5078682487c28035dd34a52c3881b6294d24cef3abdf50c7b2069');
});

// Public pages should use the replacement marks, not the identified legacy artwork.
test('rendered brand references use the replacement assets', async () => {
  const { renderPages } = await import('../site/render.js');
  const pages = renderPages();
  for (const path of ['links.html', 'labs-links.html', 'john-hizaki.html', 'legal-notice.html', 'privacy-policy.html', 'terms-of-service.html']) {
    assert.doesNotMatch(pages[path], /\/images\/(?:icon\.webp|John%20Hizaki\.webp)/i, path);
    assert.match(pages[path], /\/images\/(?:hizaki-rebrand-icon-512|john-hizaki-rebrand)\.png/i, path);
  }
  const css = await readFile(new URL('../styles/expansion.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /\/images\/bg\.png/i);
  const homeCss = await readFile(new URL('../style.css', import.meta.url), 'utf8');
  assert.doesNotMatch(homeCss, /images\/bg\.png/i);
});

// Fresh filenames keep old CDN and browser cache entries from supplying legacy art.
test('new public branding uses the verified replacement files and URLs', async () => {
  const expected = {
    'images/hizaki-rebrand-wide.png': '78e403a90593c209a7d911c25db1bdca1b3aabde9fed8bda0d187c77520d9517',
    'images/hizaki-rebrand-icon-512.png': 'db4cc74c95671f8e5f31627c49bf9b22e5a99e8d76fe9c1afea1adefc5196385',
    'images/hizaki-rebrand-favicon-32.png': '6e45bdd0ab65f0f4c1c9e82f58e1365cae4a6e8cd1ebe67875373739e6e59317',
    'favicon-hizaki-rebrand.ico': '6332a15fc3b52eb6fd85b04327fbbb5aa9ae9b2f2738cef56d4828bab7065636'
  };
  for (const [file, digest] of Object.entries(expected)) {
    const bytes = await readFile(new URL(`../${file}`, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, file);
  }
  for (const file of ['styles/cinematic.css', 'styles/studio.css', 'styles/expansion.css']) {
    const css = await readFile(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.match(css, /hizaki-rebrand-wide\.png/, file);
    assert.doesNotMatch(css, /Hizaki%20Labs%20wide%202\.png|images\/bg\.png/i, file);
  }
  const home = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(home, /images\/hizaki-rebrand-icon-512\.png/);
});
