/** Link hubs render useful links without JavaScript and ship in both public builds. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {JSDOM} from 'jsdom';
import {renderPages} from '../site/render.js';
import {buildTestSite,buildProductionSite} from '../scripts/build-test-site.js';

test('three link hubs provide navigation and original destinations in static HTML', () => {
  const pages=renderPages();
  for (const path of ['links.html','labs-links.html','john-hizaki.html']) {
    const doc=new JSDOM(pages[path]).window.document;
    assert.ok(doc.querySelector('main h1'));
    assert.equal(doc.querySelectorAll('nav[aria-label="Choose a link hub"] a').length,3);
    assert.equal(doc.querySelectorAll('nav [aria-current="page"]').length,1);
    assert.ok(doc.querySelectorAll('.hub-card').length >= 8);
    for (const a of doc.querySelectorAll('a[target="_blank"]')) assert.match(a.rel,/noopener/);
  }
  const all=new JSDOM(pages['links.html']).window.document;
  for (const domain of ['twitch.tv','kick.com','tiktok.com','instagram.com','facebook.com','threads.com','github.com','t.me','discord.gg','whatsapp.com','youtube.com','x.com']) {
    assert.ok([...all.querySelectorAll('a[href]')].some(a=>a.href.includes(domain)),domain);
  }
  assert.ok(all.querySelector('a[href="mailto:john@hizakilabs.com"]'));
});

test('both curated builds include clean hub routes and assets',async()=>{
  for (const build of [buildTestSite,buildProductionSite]) {
    const dir=await mkdtemp(join(tmpdir(),'hub-build-'));
    try { await build(dir); for(const file of ['links/index.html','labs-links/index.html','john-hizaki/index.html','styles/link-hubs.css','images/john-hizaki-rebrand.png']) assert.ok((await readFile(join(dir,file))).length,file); }
    finally { await rm(dir,{recursive:true,force:true}); }
  }
});
