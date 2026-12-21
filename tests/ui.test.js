/** DOM-level checks for navigation and contact behavior; layout requires a real browser. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const script = await readFile(new URL('../script.js', import.meta.url), 'utf8');
function page() {
  const dom = new JSDOM(html, { url: 'https://example.test/', runScripts: 'outside-only' });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {} });
  dom.window.scrollTo = () => {};
  dom.window.eval(script);
  dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  return dom;
}

test('mobile menu opens, closes on navigation and restores focus on Escape', () => {
  const dom = page(), doc = dom.window.document;
  const button = doc.querySelector('#mobile-menu-button');
  const menu = doc.querySelector('#mobile-menu');
  button.click();
  assert.equal(button.getAttribute('aria-expanded'), 'true');
  assert.equal(doc.activeElement.id, 'close-mobile-menu-button');
  menu.querySelector('a[href="#services"]').click();
  assert.equal(button.getAttribute('aria-expanded'), 'false');
  assert.ok(menu.classList.contains('hidden'));
  assert.ok(!doc.body.classList.contains('overflow-hidden'));
  button.click();
  doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(doc.activeElement, button);
  assert.equal(menu.getAttribute('aria-hidden'), 'true');
  dom.window.close();
});

test('contact rejects invalid email without a request and submits valid values once', async () => {
  const dom = page(), doc = dom.window.document;
  let calls = 0;
  dom.window.fetch = async () => { calls++; return { ok: true }; };
  const form = doc.querySelector('#contact-form');
  doc.querySelector('#name').value = 'Test User';
  doc.querySelector('#email').value = 'address@somewhere.test';
  doc.querySelector('#subject').value = 'Hello';
  doc.querySelector('#message').value = 'A longer valid message';
  form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(calls, 1);
  assert.match(doc.querySelector('#form-message').textContent, /submitted/i);
  doc.querySelector('#name').value = 'Test User';
  doc.querySelector('#email').value = 'bad email@example.com';
  doc.querySelector('#subject').value = 'Hello';
  doc.querySelector('#message').value = 'A longer valid message';
  form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
  assert.equal(calls, 1);
  assert.equal(doc.querySelector('#email').getAttribute('aria-invalid'), 'true');
  assert.ok(doc.querySelector('#form-message').classList.contains('hidden'));
  dom.window.close();
});

test('contact prevents duplicate pending submissions and reports errors', async () => {
  const dom = page(), doc = dom.window.document;
  let calls = 0, finish;
  dom.window.fetch = () => { calls++; return new Promise(resolve => { finish = resolve; }); };
  doc.querySelector('#name').value = 'Test User';
  doc.querySelector('#email').value = 'user@example.com';
  doc.querySelector('#subject').value = 'Hello';
  doc.querySelector('#message').value = 'A longer valid message';
  const form = doc.querySelector('#contact-form');
  const submit = () => form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
  submit(); submit();
  assert.equal(calls, 1);
  assert.equal(form.querySelector('button[type="submit"]').disabled, true);
  finish({ ok: false });
  await new Promise(resolve => setImmediate(resolve));
  assert.match(doc.querySelector('#form-message').textContent, /may have been sent/i);
  assert.equal(form.querySelector('button[type="submit"]').disabled, false);
  dom.window.close();
});

test('contact timeout warns delivery is uncertain and re-enables submission', async () => {
  const dom = page(), { document: doc } = dom.window;
  const realSetTimeout = dom.window.setTimeout.bind(dom.window);
  dom.window.setTimeout = (fn, delay, ...args) => realSetTimeout(fn, delay === 15000 ? 0 : delay, ...args);
  dom.window.fetch = (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(new dom.window.DOMException('Aborted', 'AbortError')));
  });
  doc.querySelector('#name').value = 'Test User';
  doc.querySelector('#email').value = 'user@example.com';
  doc.querySelector('#subject').value = 'Hello';
  doc.querySelector('#message').value = 'A longer valid message';
  const form = doc.querySelector('#contact-form');
  form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.match(doc.querySelector('#form-message').textContent, /may have been sent/);
  assert.equal(form.querySelector('button[type="submit"]').disabled, false);
  dom.window.close();
});

 test('mobile menu wraps keyboard focus', () => {
  const dom = page(), doc = dom.window.document;
  doc.querySelector('#mobile-menu-button').click();
  const menu = doc.querySelector('#mobile-menu');
  const items = [...menu.querySelectorAll('a[href], button:not([disabled])')];
  items[0].focus();
  doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }));
  assert.equal(doc.activeElement, items.at(-1));
  doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
  assert.equal(doc.activeElement, items[0]);
  dom.window.close();
});

// Without script enhancement, native validation must still protect the form.
test('contact keeps native validation without scripts and enables custom validation when enhanced', () => {
  const plain = new JSDOM(html).window.document.querySelector('#contact-form');
  assert.equal(plain.noValidate, false);
  assert.equal(plain.checkValidity(), false);
  const dom = page();
  assert.equal(dom.window.document.querySelector('#contact-form').noValidate, true);
  dom.window.close();
});

// Both the native fallback and the enhanced menu offer usable navigation.
test('mobile navigation falls back without JavaScript', () => {
  const plain = new JSDOM(html).window.document;
  assert.equal(plain.querySelector('#mobile-menu-button').hidden, true);
  assert.equal(plain.querySelector('#mobile-nav-fallback').hidden, false);
  assert.ok(plain.querySelector('#mobile-nav-fallback a[href="#portfolio"]'));
  const dom = page();
  assert.equal(dom.window.document.querySelector('#mobile-menu-button').hidden, false);
  assert.equal(dom.window.document.querySelector('#mobile-nav-fallback').hidden, true);
  dom.window.close();
});

test('homepage fragment links point to existing targets', () => {
  const doc = new JSDOM(html).window.document;
  for (const link of doc.querySelectorAll('a[href^="#"]')) {
    const id = link.getAttribute('href').slice(1);
    assert.ok(id && doc.getElementById(id), `Missing target for #${id}`);
  }
});

// Errors must follow edits and not persist as stale ARIA state after a successful reset.
test('contact updates validation while editing and clears stale feedback after success', async () => {
  const dom = page(), doc = dom.window.document;
  dom.window.fetch = async () => ({ ok: true });
  const form = doc.querySelector('#contact-form');
  const submit = () => form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
  submit();
  const name = doc.querySelector('#name');
  assert.equal(name.getAttribute('aria-invalid'), 'true');
  name.value = 'Test User';
  name.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  assert.equal(name.getAttribute('aria-invalid'), 'false');
  assert.equal(doc.querySelector('#name-error').classList.contains('hidden'), true);
  doc.querySelector('#email').value = 'user@example.com';
  doc.querySelector('#subject').value = 'Hello';
  doc.querySelector('#message').value = 'A longer valid message';
  submit();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(form.querySelectorAll('[aria-invalid]').length, 0);
  assert.match(doc.querySelector('#form-message').textContent, /submitted/i);
  name.value = 'Another User';
  name.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  assert.equal(doc.querySelector('#form-message').classList.contains('hidden'), true);
  dom.window.close();
});

// Edits made while the network request is pending are a separate, unsent draft.
test('contact retains edits made during a successful submission', async () => {
  const dom = page(), doc = dom.window.document;
  let finish, sent;
  dom.window.fetch = (_url, options) => { sent = options.body; return new Promise(resolve => { finish = resolve; }); };
  doc.querySelector('#name').value = 'Test User';
  doc.querySelector('#email').value = 'user@example.com';
  doc.querySelector('#subject').value = 'Hello';
  const message = doc.querySelector('#message');
  message.value = 'Original valid message';
  const form = doc.querySelector('#contact-form');
  form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
  message.value = 'New draft while waiting';
  message.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
  finish({ ok: true });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(sent.get('message'), 'Original valid message');
  assert.equal(message.value, 'New draft while waiting');
  assert.match(doc.querySelector('#form-message').textContent, /new edits have been kept; submit again/i);
  assert.equal(form.querySelector('button[type="submit"]').disabled, false);
  dom.window.close();
});

// Modal navigation must isolate the background and restore pre-existing inert state.
test('mobile menu isolates background and preserves existing inert state', () => {
  const dom = page(), doc = dom.window.document;
  const menu = doc.querySelector('#mobile-menu');
  const main = doc.querySelector('main'), footer = doc.querySelector('footer');
  footer.setAttribute('inert', '');
  doc.querySelector('#mobile-menu-button').click();
  assert.equal(menu.getAttribute('role'), 'dialog');
  assert.equal(menu.getAttribute('aria-modal'), 'true');
  assert.equal(main.hasAttribute('inert'), true);
  assert.equal(doc.querySelector('header').hasAttribute('inert'), true);
  doc.querySelector('#close-mobile-menu-button').click();
  assert.equal(main.hasAttribute('inert'), false);
  assert.equal(doc.querySelector('header').hasAttribute('inert'), false);
  assert.equal(footer.hasAttribute('inert'), true);
  assert.equal(doc.activeElement.id, 'mobile-menu-button');
  dom.window.close();
});
