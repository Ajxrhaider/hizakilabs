/** Chromium smoke test for static hosting, responsive catalog and navigation. */
import assert from 'node:assert/strict';
import { chromium as playwright } from 'playwright-core';
import chromium from '@sparticuz/chromium';
import { createApp } from '../server.js';

const server = createApp().listen(0, '127.0.0.1');
await new Promise(resolve => server.once('listening', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  // Do not inherit the Lambda package's web-security override in our browser tests.
  const args = chromium.args.filter(arg => !['--disable-web-security', '--allow-running-insecure-content'].includes(arg));
  for (const viewport of [{ width: 320, height: 800 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    browser = await playwright.launch({ args, executablePath: await chromium.executablePath(), headless: true });
    const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    // Exercise offline-resilient first-party UI without sending traffic to third parties.
    await page.route('**/*', route => route.request().url().startsWith(origin) ? route.continue() : route.abort());
    await page.goto(origin, { waitUntil: 'load' });
    assert.equal(await page.locator('head link[rel=icon][sizes="32x32"]').getAttribute('href'), '/images/hizaki-rebrand-favicon-32.png');
    await page.locator('#project-grid .work-card').first().waitFor();
    // Verify quick navigation works by keyboard and touch without replacing existing links.
    await page.locator('.explore-launch').click();
    await page.locator('#explore-search').fill('worlds');
    assert.equal(await page.locator('.explore-list li:visible').count(), 1);
    assert.equal(await page.locator('.explore-list li:visible a').getAttribute('href'), '/worlds/');
    await page.locator('#explore-search').fill('EXPERIENCES worlds');
    assert.equal(await page.locator('.explore-list li:visible').count(), 1);
    assert.equal(await page.locator('.explore-list li:visible a').getAttribute('href'), '/worlds/');
    await page.keyboard.press('Escape');
    await page.locator('#explore-dialog').waitFor({state:'hidden'});
    assert.equal(await page.evaluate(() => document.activeElement.classList.contains('explore-launch')), true);
    // Check the unobtrusive keyboard interaction and its focus recovery.
    for (const key of ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']) await page.keyboard.press(key);
    assert.equal(await page.locator('.studio-moment').isVisible(), true);
    const closeGeometry = await page.locator('.studio-moment__close').evaluate(button => {
      const outer = button.getBoundingClientRect(), inner = button.querySelector('svg').getBoundingClientRect();
      return {dx:Math.abs((outer.left + outer.right - inner.left - inner.right) / 2), dy:Math.abs((outer.top + outer.bottom - inner.top - inner.bottom) / 2)};
    });
    assert.ok(closeGeometry.dx < 1 && closeGeometry.dy < 1, 'close icon should be centered');
    assert.equal(await page.locator('.studio-moment__return').evaluate(el => document.activeElement === el), true);
    await page.locator('.studio-moment__bonus').click();
    assert.equal(await page.locator('.studio-moment__bonus').getAttribute('aria-expanded'), 'true');
    assert.equal(await page.locator('.studio-moment__extra').isVisible(), true);
    await page.keyboard.press('Escape');
    await page.locator('.studio-moment').waitFor({state:'detached'});
    assert.equal(await page.evaluate(() => document.activeElement.classList.contains('explore-launch')), true);
    // Typing in a form field must never activate page shortcuts.
    await page.locator('#subject').focus();
    for (const key of ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']) await page.keyboard.press(key);
    assert.equal(await page.locator('.studio-moment').count(), 0);
    await page.locator('#subject').fill('');
    assert.equal(await page.locator('.studio-manifesto__index a').count(), 3);
    assert.equal(await page.locator('#manifesto-title').isVisible(), true);
    assert.equal(await page.locator('#projects .work-card:visible').count(), 6);
    assert.equal(await page.locator('#project-grid .work-card').count(), 6);
    assert.equal(await page.locator('#portfolio-react a[href="/all-projects/"]').isVisible(), true);
    assert.equal(await page.locator('#project-fallback').isVisible(), false);
    assert.equal(await page.locator('#project-count').textContent(), '6 of 32 projects shown');
    assert.equal(await page.locator('.repository-list a:visible').count(), 8);
    await page.locator('.repository-directory summary').click();
    assert.equal(await page.locator('.repository-list a:visible').count(), 26);
    await page.locator('.repository-directory summary').click();
    assert.equal(await page.locator('.repository-list a:visible').count(), 8);
    await page.locator('#project-toggle').click();
    assert.equal(await page.locator('#project-grid .work-card').count(), 32);
    assert.equal(await page.locator('#project-toggle').getAttribute('aria-expanded'), 'true');
    await page.locator('#project-toggle').click();
    assert.equal(await page.locator('#project-grid .work-card').count(), 6);
    assert.equal(await page.locator('#about img').getAttribute('src'), 'images/hizaki-rebrand-icon-512.png');
    // Hub text links must not inherit the fixed circular icon dimensions.
    const hubLinks = page.locator('.social-hubs a');
    assert.equal(await hubLinks.count(), 3);
    const boxes = await hubLinks.evaluateAll(links => links.map(link => {
      const r = link.getBoundingClientRect();
      const style = getComputedStyle(link);
      return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height,
        scrollWidth:link.scrollWidth, clientWidth:link.clientWidth, scrollHeight:link.scrollHeight, clientHeight:link.clientHeight, fontSize:parseFloat(style.fontSize)};
    }));
    for (const [i, box] of boxes.entries()) {
      assert.ok(box.width > 0 && box.height >= 40 && box.scrollWidth <= box.clientWidth && box.scrollHeight <= box.clientHeight && box.fontSize < 24, `hub ${i} clipped at ${viewport.width}px`);
      for (const other of boxes.slice(i+1)) assert.ok(box.right <= other.x || other.right <= box.x || box.bottom <= other.y || other.bottom <= box.y, `hub links overlap at ${viewport.width}px`);
    }
    assert.deepEqual(await hubLinks.evaluateAll(links => links.map(a => a.getAttribute('href'))), ['/links/','/labs-links/','/john-hizaki/']);
    const icon = await page.locator('.social-icons a').first().boundingBox();
    assert.ok(icon && boxes.every(box => box.bottom <= icon.y), `hub links overlap social icons at ${viewport.width}px`);
    assert.equal(await page.locator('#project-grid .work-card').filter({ hasText: 'Brick Breaker' }).count(), 1);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `horizontal overflow at ${viewport.width}px`);
    await page.locator('#project-search').fill('resumeaudit');
    assert.equal(await page.locator('#project-grid .work-card').count(), 1);
    await page.locator('[data-range="a-m"]').click();
    assert.equal(await page.locator('#project-grid .work-card').count(), 0);
    assert.match(await page.locator('#project-count').textContent(), /0 projects/);
    await page.locator('#project-reset').click();
    assert.equal(await page.locator('#project-search').inputValue(), '');
    assert.equal(await page.locator('[data-range="all"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#project-grid .work-card').count(), 6);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'project-search');
    await page.locator('[data-view="list"]').click();
    assert.equal(await page.locator('[data-view="list"]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#project-grid').evaluate(el => el.classList.contains('work-grid--list')), true);
    await page.locator('.work-card details summary').first().click();
    assert.equal(await page.locator('.work-card details').first().getAttribute('open'), '');
    if (viewport.width >= 1200) {
      assert.equal(await page.locator('header > div > nav').isVisible(), true);
      assert.equal(await page.locator('#mobile-nav-fallback').isVisible(), false);
      assert.equal(await page.locator('#mobile-menu-button').isVisible(), false);
    }
    if (viewport.width < 1200) {
      assert.equal(await page.locator('#mobile-menu-button').isVisible(), true);
      const open = page.locator('#mobile-menu-button');
      await open.click();
      assert.equal(await open.getAttribute('aria-expanded'), 'true');
      assert.equal(await page.locator('main').getAttribute('inert'), '');
      assert.equal(await page.locator('#mobile-menu').getAttribute('role'), 'dialog');
      assert.equal(await page.evaluate(() => document.elementFromPoint(innerWidth - 35, 35)?.closest('#mobile-menu')?.id), 'mobile-menu');
      await page.locator('#mobile-menu a[href="#services"]').click();
      assert.equal(await open.getAttribute('aria-expanded'), 'false');
      assert.equal(await page.locator('main').getAttribute('inert'), null);
      assert.equal(new URL(page.url()).hash, '#services');
      assert.equal(await page.locator('body').evaluate(el => el.classList.contains('overflow-hidden')), false);
      await open.click();
      await page.locator('#mobile-menu a[href="#socials"]').click();
      assert.equal(new URL(page.url()).hash, '#socials');
      await open.click();
      await page.keyboard.press('Escape');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'mobile-menu-button');
    }
    assert.deepEqual(errors, []);
    // Verify React hydrates every new page and the selected-work filter changes the DOM.
    for (const studioPage of ['worlds/', 'studio/', 'capabilities/']) {
      await page.goto(`${origin}/${studioPage}`, { waitUntil: 'load' });
      assert.equal(await page.locator('main h1').count(), 1);
      assert.equal(await page.locator('.feature-card').count(), 3);
      // The hero must reserve real space between its CTA and its footer label.
      const action = await page.locator('.hero-content .pill-light').boundingBox();
      const label = await page.locator('.hero-bottom').boundingBox();
      assert.ok(action && label && label.y - (action.y + action.height) >= 32, `${studioPage}: hero action and label are too close at ${viewport.width}px`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${studioPage} overflows at ${viewport.width}px`);
      if (studioPage === 'worlds/') {
        const search = page.locator('#studio-search-input');
        await search.waitFor();
        await search.fill('trauma');
        assert.equal(await page.locator('.feature-card').count(), 1);
        assert.equal(await page.locator('.feature-card').getAttribute('class'), 'feature-card feature-2');
        assert.equal(await page.locator('.feature-card .card-top span').last().textContent(), '02');
        assert.match(await page.locator('.studio-search [role="status"]').textContent(), /1 of 3/);
        await search.fill('not-a-project');
        assert.equal(await page.locator('.feature-card').count(), 0);
        assert.match(await page.locator('.studio-empty').textContent(), /no selected projects/i);
        assert.equal(await page.locator('.studio-empty a').getAttribute('href'), '/all-projects/');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        await page.getByRole('button', { name: 'Clear' }).click();
        assert.equal(await page.locator('.feature-card').count(), 3);
        assert.equal(await page.evaluate(() => document.activeElement.id), 'studio-search-input');
        assert.equal(await page.locator('.studio-empty').count(), 0);
      }
      assert.deepEqual(errors, []);
    }
    // The sitewide visual system must load on every page family without clipping.
    for (const path of ['home/', 'cook/', 'track/', 'wait/', 'privacy-policy/', 'terms-of-service/', 'legal-notice/', 'links/', 'labs-links/', 'john-hizaki/', 'outnow/', 'outofpucket/', 'uv-oc/']) {
      await page.goto(`${origin}/${path}`, {waitUntil:'load'});
      assert.equal(await page.locator('link[href="/styles/cinematic.css?v=hl-rebrand-6"]').count(), 1, `${path}: shared style missing`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${path}: horizontal overflow at ${viewport.width}px`);
      assert.equal(await page.locator('main h1').count(), 1, `${path}: missing page heading`);
    }
    // Exercise the React directory and its reset across desktop and mobile.
    await page.goto(`${origin}/all-projects/`, { waitUntil: 'load' });
    await page.locator('#directory-search').waitFor();
    assert.equal(await page.locator('.work-card').count(), 32);
    await page.locator('#directory-sort').selectOption('az');
    const sorted = await page.locator('.work-card h4').allTextContents();
    assert.deepEqual(sorted, [...sorted].sort((a,b) => a.localeCompare(b, 'en', {numeric:true, sensitivity:'base'})));
    await page.locator('#directory-sort').selectOption('za');
    assert.deepEqual(await page.locator('.work-card h4').allTextContents(), [...sorted].reverse());
    await page.locator('#directory-search').fill('resumeaudit');
    assert.equal(await page.locator('.work-card').count(), 1);
    await page.getByRole('button', { name: 'A–M' }).click();
    assert.equal(await page.locator('.work-card').count(), 0);
    await page.getByRole('button', { name: 'Reset' }).click();
    assert.equal(await page.locator('.work-card').count(), 32);
    assert.equal(await page.locator('#directory-sort').inputValue(), 'featured');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'directory-search');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    for (const path of ['cook/', 'track/', 'wait/', 'home/', 'outnow/', 'outofpucket/', 'uv-oc/']) {
      await page.goto(`${origin}/${path}`, {waitUntil:'load'});
      assert.equal(await page.locator('main h1').count(), 1);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${path} overflows at ${viewport.width}px`);
      assert.deepEqual(errors, []);
    }
    // Check legal-page navigation and first-party module loading on every viewport.
    for (const legal of ['privacy-policy/', 'terms-of-service/', 'legal-notice/']) {
      await page.goto(`${origin}/${legal}`, { waitUntil: 'load' });
      assert.equal(await page.locator('header nav a[href="/#portfolio"]').isVisible(), true);
      assert.equal(await page.locator('#currentYear').textContent(), String(new Date().getFullYear()));
      assert.equal(await page.locator('head link[rel=icon][sizes="32x32"]').getAttribute('href'), '/images/hizaki-rebrand-favicon-32.png');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${legal} overflows at ${viewport.width}px`);
      assert.deepEqual(errors, []);
    }
    await browser.close();
    browser = undefined;
    console.log(`Browser smoke passed at ${viewport.width}x${viewport.height}`);
  }
  // Exercise the header at the breakpoint with and without JavaScript, and
  // with studio.css blocked to cover stale/missing optional stylesheet rules.
  browser = await playwright.launch({ args, executablePath: await chromium.executablePath(), headless: true });
  for (const javaScriptEnabled of [true, false]) {
    for (const width of [768, 1024, 1199, 1200, 1440]) {
      const page = await browser.newPage({viewport:{width,height:800}, javaScriptEnabled});
      await page.route('**/*', route => !route.request().url().startsWith(origin) || route.request().url().includes('/styles/studio.css') ? route.abort() : route.continue());
      await page.goto(origin, {waitUntil:'load'});
      assert.equal(await page.locator('.site-header-nav').isVisible(), width >= 1200, `desktop nav at ${width}, js=${javaScriptEnabled}`);
      assert.equal(await page.locator('#mobile-nav-fallback').isVisible(), !javaScriptEnabled && width < 1200, `fallback nav at ${width}, js=${javaScriptEnabled}`);
      assert.equal(await page.locator('#mobile-menu-button').isVisible(), javaScriptEnabled && width < 1200, `mobile button at ${width}, js=${javaScriptEnabled}`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `header overflow at ${width}, js=${javaScriptEnabled}`);
      if (width < 1200 && !javaScriptEnabled) {
        await page.locator('#mobile-nav-fallback summary').click();
        assert.equal(await page.locator('#mobile-nav-fallback a[href="#contact"]').isVisible(), true);
      }
      if (width < 1200 && javaScriptEnabled) {
        await page.locator('#mobile-menu-button').click();
        assert.equal(await page.locator('#mobile-menu a[href="#contact"]').isVisible(), true);
        await page.keyboard.press('Escape');
      }
      await page.close();
    }
  }
  await browser.close();
  browser = undefined;
  // Check short screens and enlarged text, where flex content can exceed min-height.
  browser = await playwright.launch({ args, executablePath: await chromium.executablePath(), headless: true });
  for (const viewport of [{width:320,height:568}, {width:1024,height:600}, {width:1568,height:768}]) {
    const page = await browser.newPage({viewport, reducedMotion:'reduce'});
    await page.route('**/*', route => route.request().url().startsWith(origin) ? route.continue() : route.abort());
    for (const path of ['capabilities/', 'worlds/', 'studio/']) {
      await page.goto(`${origin}/${path}`, {waitUntil:'load'});
      await page.evaluate(() => { document.documentElement.style.fontSize = '20px'; });
      const action = await page.locator('.hero-content .pill-light').boundingBox();
      const label = await page.locator('.hero-bottom').boundingBox();
      assert.ok(action && label && label.y - (action.y + action.height) >= 32, `${path}: enlarged-text hero spacing at ${viewport.width}px`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${path}: enlarged-text overflow at ${viewport.width}px`);
      await page.locator('.hero-content .pill-light').click();
      assert.equal(new URL(page.url()).hash, '#discover');
    }
    await page.close();
  }
  await browser.close();
  browser = undefined;
  browser = await playwright.launch({ args, executablePath: await chromium.executablePath(), headless: true });
  const offline = await browser.newPage({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  await offline.route('**/*', route => route.request().url().startsWith(origin) ? route.continue() : route.abort());
  for (const studioPage of ['worlds.html', 'studio.html', 'capabilities.html']) {
    await offline.goto(`${origin}/${studioPage}`, { waitUntil: 'load' });
    assert.equal(await offline.locator('.feature-card').count(), 3);
    assert.equal(await offline.locator('#studio-search-input').count(), 0);
    assert.equal(await offline.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  }
  await offline.goto(origin, { waitUntil: 'load' });
  assert.equal(await offline.locator('#mobile-menu-button').isVisible(), false);
  await offline.locator('#mobile-nav-fallback summary').click();
  await offline.locator('#mobile-nav-fallback a[href="#portfolio"]').click();
  assert.equal(new URL(offline.url()).hash, '#portfolio');
  assert.equal(await offline.locator('#projects .work-card').count(), 6);
  assert.equal(await offline.locator('.work-fallback .work-card:visible').count(), 6);
  assert.equal(await offline.locator('.repository-list a:visible').count(), 8);
  await offline.locator('.repository-directory summary').click();
  assert.equal(await offline.locator('.repository-list a:visible').count(), 26);
  assert.equal(await offline.locator('.work-fallback .work-card a').first().isVisible(), true);
  assert.equal(await offline.locator('.work-toolbar').isVisible(), false);
  assert.equal(await offline.locator('#contact-form').getAttribute('novalidate'), null);
  assert.equal(await offline.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await offline.locator('#project-fallback a[href="/all-projects/"]').click();
  assert.equal(await offline.locator('.work-card:visible').count(), 32);
  assert.equal(await offline.locator('#directory-search').count(), 0);
  assert.equal(await offline.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  for (const legal of ['privacy-policy/', 'terms-of-service/', 'legal-notice/']) {
    await offline.goto(`${origin}/${legal}`, { waitUntil: 'load' });
    assert.equal(await offline.locator('header nav a[href="/#portfolio"]').isVisible(), true);
    assert.equal(await offline.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  }
  // A blocked module must leave the compact, functional static catalog intact.
  const blocked = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await blocked.route('**/*', route => route.request().url().includes('/js/site-app.js') || !route.request().url().startsWith(origin) ? route.abort() : route.continue());
  await blocked.goto(origin, { waitUntil: 'load' });
  assert.equal(await blocked.locator('#projects .work-card:visible').count(), 6);
  await blocked.locator('#project-fallback a[href="/all-projects/"]').click();
  assert.equal(await blocked.locator('.work-card:visible').count(), 32);
  // Even with stylesheets and JavaScript unavailable, the homepage contains six cards.
  const unstyled = await browser.newPage({ viewport: { width: 320, height: 800 }, javaScriptEnabled: false });
  await unstyled.route('**/*', route => route.request().resourceType() === 'stylesheet' || !route.request().url().startsWith(origin) ? route.abort() : route.continue());
  await unstyled.goto(origin, { waitUntil: 'load' });
  assert.equal(await unstyled.locator('#projects .work-card:visible').count(), 6);
  await unstyled.locator('#project-fallback a[href="/all-projects/"]').click();
  assert.equal(await unstyled.locator('.work-card:visible').count(), 32);
  console.log('Browser smoke passed with JavaScript disabled, module blocked, and stylesheets blocked');
} catch (error) {
  // Surface browser failures in CI annotations as well as normal logs.
  if (process.env.GITHUB_ACTIONS) console.error(`::error::${String(error.stack || error).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')}`);
  throw error;
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}
