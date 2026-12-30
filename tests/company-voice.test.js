import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

test('company-facing homepage copy uses a company voice', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const document = new JSDOM(html).window.document;
  const about = document.querySelector('#about').textContent;
  assert.match(about, /\bwe\b/i);
  assert.match(about, /\bour\b/i);
  assert.doesNotMatch(about, /\b(?:I|I'm|I've|my|me)\b/i);
  assert.match(document.querySelector('#socials h2').textContent, /Connect With Us/);
  assert.match(document.querySelector('#services').textContent, /Areas we plan to explore/);
  assert.match(document.querySelector('#portfolio').textContent, /Join John Hizaki for gaming/);
});
