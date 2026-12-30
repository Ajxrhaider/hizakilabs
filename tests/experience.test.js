/** Exercise progressive navigation without external services. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';

test('navigation searches, resets and closes without changing page content', async () => {
  const html = await readFile('index.html','utf8');
  const script = await readFile('js/experience.js','utf8');
  const dom = new JSDOM(html,{url:'https://example.test/',runScripts:'outside-only'});
  const {window} = dom;
  const dialog = window.document.querySelector('#explore-dialog');
  dialog.showModal = function () { this.setAttribute('open',''); };
  dialog.close = function () { this.removeAttribute('open'); this.dispatchEvent(new window.Event('close')); };
  window.eval(script);
  const launch = window.document.querySelector('.explore-launch');
  launch.click();
  assert.equal(dialog.open,true);
  const search = window.document.querySelector('#explore-search');
  search.value='worlds'; search.dispatchEvent(new window.Event('input'));
  assert.equal(window.document.querySelectorAll('.explore-list li:not([hidden])').length,1);
  assert.match(window.document.querySelector('.explore-count').textContent,/1 page/);
  search.value='  EXPERIENCE  worlds '; search.dispatchEvent(new window.Event('input'));
  assert.equal(window.document.querySelectorAll('.explore-list li:not([hidden])').length,1, 'multiple words match in either order');
  search.value='unmatched phrase'; search.dispatchEvent(new window.Event('input'));
  assert.equal(window.document.querySelector('.explore-empty').hidden,false);
  window.document.querySelector('.explore-close').click();
  assert.equal(dialog.open,false);
  launch.click(); assert.equal(search.value,'');
  assert.equal(window.document.querySelectorAll('.explore-list li:not([hidden])').length,11);
  const contact = dialog.querySelector('a[href="/#contact"]');
  contact.addEventListener('click', event => event.preventDefault(), { once:true });
  contact.click();
  assert.equal(dialog.open, false, 'navigation closes the dialog');
  dom.window.close();
});

test('homepage questions work without scripting and retain contact destination', async () => {
  const html = await readFile('index.html','utf8');
  const dom = new JSDOM(html);
  assert.equal(dom.window.document.querySelectorAll('.studio-questions details').length,3);
  assert.equal(dom.window.document.querySelector('.studio-questions a[href="#contact"]').getAttribute('href'),'#contact');
  dom.window.close();
});
