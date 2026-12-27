import assert from 'node:assert/strict';
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from 'playwright';
import { tracks } from '../lib/pipeline.ts';

const require = createRequire(import.meta.url);
const live = process.argv.includes('--live');
const production = 'https://www.quirl.dev';
const failures = [];
let server;

// The site is a static export, so serve out/ the way Cloudflare does.
function serve() {
  const root = fileURLToPath(new URL('../out/', import.meta.url));
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
    '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2',
    '.mp4': 'video/mp4', '.webm': 'video/webm' };
  const isFile = file => statSync(file, { throwIfNoEntry: false })?.isFile();
  server = createServer((request, response) => {
    const path = join(root, normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname)));
    const found = [path, path + '.html', join(path, 'index.html')].find(isFile);
    const file = found ?? join(root, '404.html');
    const { size } = statSync(file);
    const headers = { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Accept-Ranges': 'bytes' };
    // Safari only plays video from servers that answer range requests.
    const range = found && /^bytes=([0-9]+)-([0-9]*)$/.exec(request.headers.range ?? '');
    const start = range ? Number(range[1]) : 0;
    const end = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (range) headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    response.writeHead(found ? range ? 206 : 200 : 404, { ...headers, 'Content-Length': end - start + 1 });
    if (request.method === 'HEAD') response.end();
    else createReadStream(file, { start, end }).on('error', () => response.destroy()).pipe(response);
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve('http://127.0.0.1:' + server.address().port));
  });
}

async function open(browser, base, options = {}, privacy = null) {
  const page = await browser.newPage({ reducedMotion: 'reduce', ...options });
  page.setDefaultTimeout(10000);
  page.on('pageerror', e => failures.push(e.message));
  const origin = privacy === 'preview' ? 'https://preview.example' : privacy ? production : base;
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.pathname.startsWith('/_events/') || url.hostname.startsWith('quirl-counts.')) {
      failures.push('Unexpected count');
      return route.abort();
    }
    if (privacy) {
      // Only local fixtures can serve a simulated production page.
      if (url.origin !== origin) {
        failures.push('Unexpected origin ' + url.origin);
        return route.abort();
      }
      if (url.searchParams.has('_rsc')) return route.abort();
      return route.fulfill({ response: await route.fetch({ url: base + url.pathname + url.search, maxRedirects: 0 }) });
    }
    return route.continue();
  });
  if (privacy) await page.addInitScript(mode => {
    for (const [key, value] of Object.entries({
      webdriver: mode === 'automated',
      doNotTrack: mode === 'dnt' ? '1' : null,
      globalPrivacyControl: mode === 'gpc',
    })) Object.defineProperty(navigator, key, { value });
    if (mode === 'hidden') Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    window.events = [];
    const original = window.fetch;
    window.fetch = (path, init) => {
      if (typeof path === 'string' && path.startsWith('/_events/')) {
        window.events.push([path, init]);
        return Promise.reject(Error('offline'));
      }
      return original(path, init);
    };
  }, privacy);
  await page.goto(origin + '/#try');
  await page.evaluate(() => document.fonts.ready);
  return page;
}

async function walkthrough(page, touch) {
  const demo = page.locator('#try');
  const output = demo.locator('.pipeline-screen');
  const input = demo.getByRole('textbox');
  const button = name => demo.getByRole('button', { name, exact: true });
  const click = name => touch ? button(name).tap() : button(name).click();
  assert.equal(await page.locator('link[rel=canonical]').evaluate(anchor => anchor.href), production + '/');
  assert.equal(await page.locator('a[href="https://nheer.io/?v=1"]').count(), 1);
  assert.equal(await input.inputValue(), tracks[0].query);
  assert.equal(await output.locator('tbody tr').count(), 4);
  if (touch) await click('Run');
  else { await input.focus(); await page.keyboard.press('Enter'); }
  await output.getByText('3 of 4 services').waitFor();
  assert.deepEqual(await output.locator('tbody tr td:first-child').allTextContents(), ['search', 'identity', 'billing']);
  await input.fill(tracks[0].query.replace('50', '80'));
  await click('Run');
  assert.equal(await output.locator('tbody tr').count(), 1);
  await input.fill(tracks[0].query.replace('50', '99'));
  await click('Run');
  assert.match(await output.innerText(), /No matches/);
  await input.fill('open /tmp/other.json');
  await click('Run');
  assert.match(await output.innerText(), /Only the sample file/);
  await click('Group services');
  await click('Run');
  assert.match(await output.innerText(), /checkout, billing/);
  await input.fill(tracks[1].query.replace('status', 'region'));
  await click('Run');
  assert.match(await output.innerText(), /3 groups/);
  await click('Average time');
  await click('Run');
  assert.match(await output.innerText(), /59 ms/i);
  await click('Reset');
  assert.equal(await input.inputValue(), tracks[0].query);
  await demo.locator('summary').click();
  assert.equal(JSON.parse(await demo.locator('pre').textContent()).length, 4);
  await demo.locator('summary').click();
  await demo.locator('a[href="#video"]').click();
  const video = page.locator('video').first();
  await video.evaluate(el => { void el.play(); });
  await page.waitForFunction(() => document.querySelector('video').currentTime > .1, null, { timeout: 12000 });
  await video.evaluate(el => el.pause());
}

async function layout(page) {
  for (const width of [320, 371, 375, 390, 445, 600, 768, 960, 961, 1001, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const issues = await page.evaluate(() => [...document.querySelectorAll('body,#try,.pipeline-screen,.pipeline-controls,textarea')]
      .filter(el => el.scrollWidth > el.clientWidth + 1 || (el.tagName === 'TEXTAREA' && el.scrollHeight > el.clientHeight + 1))
      .map(el => [el.tagName, el.className, el.scrollWidth, el.clientWidth, el.scrollHeight, el.clientHeight]));
    assert.deepEqual(issues, [], 'Layout at ' + width + 'px: ' + JSON.stringify(issues));
  }
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async () => (await window.axe.run('#try')).violations
    .map(v => [v.id, v.nodes.map(n => [n.target, n.failureSummary])]));
  assert.deepEqual(violations, []);
}

async function checkPrivacy(browser, base) {
  for (const mode of ['normal', 'hidden', 'dnt', 'gpc', 'automated', 'preview']) {
    const page = await open(browser, base, {}, mode);
    const input = page.locator('#pipeline-query');
    await input.fill('open other.json');
    await input.press('Enter');
    await page.locator('.pipeline-error').waitFor();
    assert.ok(!(await page.evaluate(() => window.events)).some(([name]) => name.endsWith('/run')));
    if (mode === 'hidden') await page.evaluate(() => {
      if (window.events.length) throw Error('Counted a hidden tab');
      delete document.visibilityState;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    for (let i = 0; i < 2; i++) {
      await input.fill(tracks[i].query);
      await input.press('Enter');
      await page.evaluate(() => {
        document.addEventListener('click', event => event.preventDefault(), { once: true, capture: true });
        document.querySelector('.hero a[href^="/docs/"]').click();
        document.addEventListener('click', event => event.preventDefault(), { once: true, capture: true });
        document.querySelector('#video a[href^="/docs/"]').click();
        document.addEventListener('click', event => event.preventDefault(), { once: true, capture: true });
        document.querySelector('.hero a[href^="https://github.com"]').click();
        document.querySelector('video').dispatchEvent(new Event('playing'));
      });
    }
    const names = ['normal', 'hidden'].includes(mode) ? ['view', 'edit', 'run', 'install', 'docs', 'github', 'video'] : [];
    assert.deepEqual(await page.evaluate(() => window.events), names.map(name => ['/_events/' + name,
      { method: 'POST', headers: { 'X-Site-Event': '1' }, credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error', keepalive: true }]), mode);
    await page.unrouteAll({ behavior: 'wait' });
    await page.close();
  }
}

try {
  const base = live ? production : await serve();
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      if (engine === chromium) {
        const desktop = await open(browser, base, { viewport: { width: 1440, height: 960 } });
        await walkthrough(desktop, false);
        await layout(desktop);
        await desktop.close();
        if (!live) await checkPrivacy(browser, base);
      }
      const mobile = await open(browser, base, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      await walkthrough(mobile, true);
      await mobile.close();
      assert.deepEqual(failures, []);
      console.log(engine.name(), live ? 'live' : 'local', 'passed');
    } finally { await browser.close(); }
  }
} finally { server?.close(); }
