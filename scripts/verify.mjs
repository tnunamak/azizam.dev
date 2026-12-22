// Site checks. Run `npm run build` first. With no SITE_URL it serves dist/ itself.
// Usage: npm run verify            (ARTIFACT_DIR=... to choose where screenshots go)
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { createServer } from 'node:http';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { loadavg } from 'node:os';
import { extname, join } from 'node:path';
import assert from 'node:assert/strict';

const navPages = JSON.parse(await readFile(new URL('../src/data/docs-nav.json', import.meta.url), 'utf8')).flatMap((group) => group.pages);
const navCount = navPages.length;
assert.equal(new Set(navPages).size, navCount, 'The sidebar lists each page once');
const output = process.env.ARTIFACT_DIR || '.verify-artifacts';
await mkdir(output, { recursive: true });

// Browser runs wait while the machine is busy.
async function waitForQuietMachine(limit = 24) {
  while (loadavg()[0] > limit) {
    console.log(`load ${loadavg()[0].toFixed(1)} is above ${limit}; waiting`);
    await new Promise((resolve) => setTimeout(resolve, 15000));
  }
}

// Serve dist/ with a small static server (no preview daemon to clean up).
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.txt': 'text/plain', '.wasm': 'application/wasm' };
const distDir = new URL('../dist/', import.meta.url).pathname;
let server;
let url = process.env.SITE_URL;
if (!url) {
  server = createServer(async (req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.endsWith('/')) path += 'index.html';
    try {
      const file = join(distDir, path);
      assert.ok(file.startsWith(distDir));
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
    }
  });
  await new Promise((resolve) => server.listen(18200, '127.0.0.1', resolve));
  url = 'http://127.0.0.1:18200';
}

const HOME_H1 = 'AI for your people. On your terms.';
// The three steps read in order, each below the last, with no overlap.
async function stepsStack(page, label) {
  const steps = await page.locator('.flow li').evaluateAll((els) => els.map((el) => { const box = el.getBoundingClientRect(); return { name: el.querySelector('.flow-name').textContent.trim(), top: box.top, bottom: box.bottom }; }));
  assert.deepEqual(steps.map((step) => step.name), ['Your apps and people', 'Azizam', 'Your engines'], `${label}: step order`);
  steps.forEach((step, index) => { if (index) assert.ok(steps[index - 1].bottom <= step.top, `${label}: ${step.name} starts below the step before it`); });
}
// The play or pause event follows the change by a moment, so wait for the icon.
async function iconIs(chip, shown, message) {
  const other = shown === 'play' ? 'pause' : 'play';
  try {
    await chip.locator(`.icon-${shown}`).waitFor({ state: 'visible', timeout: 3000 });
    await chip.locator(`.icon-${other}`).waitFor({ state: 'hidden', timeout: 3000 });
  } catch { assert.fail(message); }
}
const HOME_SUBHEAD = 'Azizam runs the chat, picture, speech and music models you set up, for your household or team. Everyone gets a Library of their own, and you decide what each person and app may use.';
const ENGINE_NAMES = /litellm|comfyui|llama\.cpp|llama-server|vllm|lm studio|invokeai|stable diffusion webui/i;
// 192.168.1.0/24 is the generic example range in the access-plan docs, not a real host.
const PRIVATE = /vivid\.fish|192\.168\.(?!1\.0\/24)|tnunamak|\.local\b|opk_[a-z0-9]{8,}/i;
const TEMPLATE_TOKEN = /(?<!\$)\{[A-Za-z_][A-Za-z0-9_-]*\}/;
const INVENTED = /testimonial|\b\d[\d,.]*k?\+?\s+(users|stars|downloads|customers)\b/i;
const warnings = [];
const summary = [];

const exampleGroups = JSON.parse(await readFile(new URL('../src/data/examples.json', import.meta.url), 'utf8'));
const exampleRecords = exampleGroups.flatMap((group) => group.examples);
assert.equal(exampleRecords.length, 7, 'Seven request shapes remain for review');
for (const example of exampleRecords) {
  assert.ok(!('outputs' in example), `${example.id}: no unverified output`);
  assert.ok(!('seconds' in example), `${example.id}: no unverified timing`);
  assert.ok(!('created_at' in example), `${example.id}: no unverified recording date`);
}

// ---- Site-wide checks on the built files -------------------------------------------------
const dist = distDir;
async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) { if (entry.name !== 'pagefind') out.push(...await walk(path)); }
    else if (entry.name.endsWith('.html')) out.push(path);
  }
  return out;
}
const files = await walk(dist);
const pages = new Map(); // url path -> { html, ids }
for (const file of files) {
  const html = await readFile(file, 'utf8');
  const path = '/' + file.slice(dist.length).replace(/index\.html$/, '');
  pages.set(path, { html, ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])) });
}
assert.ok(pages.size >= 37, `Expected at least 37 pages, built ${pages.size}`);
assert.ok(pages.has('/') && pages.has('/examples/') && pages.has('/docs/'), 'Home, Examples and Docs exist');
for (const [path, { html }] of pages) {
  const templateToken = html.match(TEMPLATE_TOKEN)?.[0];
  assert.equal(templateToken, undefined, `${path}: unresolved template token ${templateToken}`);
  assert.equal([...html.matchAll(/<h1[\s>]/g)].length, 1, `${path}: exactly one h1`);
  assert.match(html, /<meta name="robots" content="noindex, nofollow"/, `${path}: noindex`);
  assert.ok(!/fish/i.test(html.replace(/<path d="[^"]*"/g, '')), `${path}: no fish`);
  const text = html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '');
  assert.ok(!PRIVATE.test(text), `${path}: private host or name: ${text.match(PRIVATE)?.[0]}`);
  assert.ok(!INVENTED.test(text), `${path}: invented proof`);
  const engines = text.match(ENGINE_NAMES)?.[0];
  if (engines) assert.ok(path === '/docs/start/install/' && /litellm/i.test(engines), `${path}: engine name "${engines}"`);
  assert.ok(!/git clone/i.test(text), `${path}: no git clone`);
  if (/github\.com/i.test(text)) {
    assert.ok(path.startsWith('/docs/connect/'), `${path}: GitHub links are limited to client setup docs`);
  }
  for (const img of html.matchAll(/<img\b[^>]*>/g)) assert.match(img[0], /\salt=/, `${path}: img without alt`);
}
// Every internal link and anchor resolves.
let links = 0;
for (const [path, { html }] of pages) {
  for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(href)) continue;
    links++;
    const target = new URL(href, 'https://azizam.dev' + path);
    const page = pages.get(target.pathname);
    assert.ok(page, `${path}: broken link ${href}`);
    if (target.hash) assert.ok(page.ids.has(decodeURIComponent(target.hash.slice(1))), `${path}: missing anchor ${href}`);
  }
}
for (const [path, { html }] of pages) if (path.startsWith('/docs/')) {
  assert.ok(!/href="\/(showcase|openapi\.json|gateway\/)/.test(html), `${path}: link into a live gateway`);
}
const docsCount = [...pages.keys()].filter((p) => p.startsWith('/docs/')).length;
assert.equal(docsCount, navCount, 'Every page in the sidebar is built, and every built page is in the sidebar');
assert.ok((await readdir(join(dist, 'pagefind'))).includes('pagefind.js'), 'Pagefind index exists');
summary.push({ pages: pages.size, docs: docsCount, internalLinksChecked: links });

// ---- Browser checks ----------------------------------------------------------------------
await waitForQuietMachine();
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
const TAP = 'button, summary, .btn, .site-nav a, .site-disclosure nav a, .brand, .foot-links a, .chips a, .pager a, .docs-menu a, .toc-inline a, .search-open, .copy-btn, .code-bar .copy';
const SAMPLES = [
  { name: 'home', path: '/' },
  { name: 'examples', path: '/examples/' },
  { name: 'docs', path: '/docs/' },
  { name: 'docs-page', path: '/docs/concepts/access-plans/' },
  { name: 'docs-install', path: '/docs/start/install/' },
];
const results = [];
try {
  for (const width of [1440, 390]) {
    for (const theme of ['light', 'dark']) {
      await waitForQuietMachine();
      const height = width === 1440 ? 900 : 844;
      const context = await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });
      for (const sample of SAMPLES) {
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
        // The browser's own record of what this page loaded, also when it came from the cache.
        const weigh = () => page.evaluate(() => [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].reduce((sum, entry) => sum + entry.encodedBodySize, 0));
        await page.goto(url + sample.path, { waitUntil: 'networkidle' });
        const label = `${sample.name} ${width} ${theme}`;
        assert.equal(await page.locator('h1').count(), 1, `${label}: one h1`);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${label}: sideways scroll`);
        assert.deepEqual(errors, [], `${label}: console errors`);
        const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
        assert.deepEqual(axe.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })), [], `${label}: axe`);
        if (sample.name === 'home' && width === 1440) {
          for (const primary of await page.locator('.btn-primary:visible').all()) {
            await primary.hover();
            const hoveredAxe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
            assert.deepEqual(hoveredAxe.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })), [], `${label}: hovered primary action axe`);
          }
          await page.mouse.move(0, 0);
        }
        // The headings go in order: no level is skipped.
        const levels = await page.locator('h1, h2, h3, h4').evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));
        levels.forEach((level, i) => { if (i) assert.ok(level <= levels[i - 1] + 1, `${label}: heading order ${levels.join(',')}`); });
        if (width === 390) {
          if (sample.name === 'home') {
            assert.equal(await page.locator('.hero-actions').evaluate((el) => el.scrollWidth > el.clientWidth), false, `home ${width} ${theme}: CTA overflow`);
            for (const narrowWidth of [375, 360]) {
              await page.setViewportSize({ width: narrowWidth, height: 844 });
              assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `home ${narrowWidth} ${theme}: sideways scroll`);
              assert.equal(await page.locator('.hero-actions').evaluate((el) => el.scrollWidth > el.clientWidth), false, `home ${narrowWidth} ${theme}: CTA overflow`);
              await stepsStack(page, `home ${narrowWidth} ${theme}`);
            }
            await page.setViewportSize({ width, height: 844 });
            await page.addStyleTag({ content: 'html { scrollbar-width: none !important; } html::-webkit-scrollbar { display: none !important; }' });
            const gutters = await page.locator('.hero.wrap').evaluate((el) => {
              const rect = el.getBoundingClientRect();
              const style = getComputedStyle(el);
              return {
                viewport: innerWidth,
                client: document.documentElement.clientWidth,
                left: Math.round(rect.left),
                right: Math.round(innerWidth - rect.right),
                paddingLeft: Number.parseFloat(style.paddingLeft),
                paddingRight: Number.parseFloat(style.paddingRight),
              };
            });
            assert.deepEqual(gutters, { viewport: 390, client: 390, left: 0, right: 0, paddingLeft: 20, paddingRight: 20 }, `home ${width} ${theme}: full 390px layout and 20px gutters`);
            await stepsStack(page, `home ${width} ${theme}`);
          }
          const small = await page.locator(TAP).evaluateAll((els) => els
            .filter((el) => el.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true }))
            .map((el) => ({ el: el.outerHTML.slice(0, 60), w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height) }))
            .filter((r) => r.w < 44 || r.h < 44));
          assert.deepEqual(small, [], `${label}: tap targets under 44 px`);
        }
        const height1 = await page.evaluate(() => document.documentElement.scrollHeight);
        const record = { sample: sample.name, width, theme, height: height1, kb: Math.round(await weigh() / 1024) };
        if (sample.name === 'home') {
          assert.equal((await page.locator('h1').innerText()).replace(/\s+/g, ' '), HOME_H1);
          assert.equal(await page.locator('.hero-description').innerText(), HOME_SUBHEAD);
          const words = (await page.locator('main').innerText()).split(/\s+/).filter(Boolean).length;
          assert.ok(words >= 150 && words <= 1000, `${label}: ${words} words`);
          assert.ok(height1 <= (width === 1440 ? 6000 : 9000), `${label}: page height ${height1}`);
          const inFirstScreen = await page.locator('h1, [data-cta]').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().bottom <= innerHeight));
          assert.equal(inFirstScreen.length, 3);
          assert.ok(inFirstScreen.every(Boolean), `${label}: h1 and both CTAs in the first screen`);
          if (width === 1440) {
            assert.ok(await page.locator('.hero .app-view').evaluate((el) => { const box = el.getBoundingClientRect(); return innerHeight - box.top > box.height * 0.6; }), `${label}: most of the Library shows in the first screen`);
          }
          assert.ok(await page.locator('.hero-copy').evaluate((el) => el.getBoundingClientRect().right <= innerWidth), `${label}: hero copy in bounds`);
          assert.equal(await page.locator('[data-cta]').count(), 2);
          assert.deepEqual(await page.locator('[data-cta]').allInnerTexts(), ['Read the setup guide', 'API guides']);
          assert.deepEqual(await page.locator('[data-cta]').evaluateAll((els) => els.map((el) => el.getAttribute('href'))), ['/docs/start/install/', '/docs/api/']);
          assert.equal(await page.locator('.preview-note').innerText(), 'Private preview. Installing it needs an invitation to the code. Joining a gateway needs one from the person who runs it.');
          assert.equal(await page.locator('.facts li').count(), 4);
          assert.equal(await page.locator('.app-list a').count(), 9);
          assert.equal(await page.locator('.chip-play').count(), 2, `${label}: two audio chips`);
          assert.equal(await page.locator('.wave .bar').count(), 96, `${label}: 48 bars per clip`);
          assert.equal(await page.locator('.reply-more').evaluate((el) => el.open), false, `${label}: reply starts folded`);
          assert.match(await page.locator('.chat figcaption').innerText(), /made on 28 October 2026/, `${label}: the recordings are dated`);
          // Each view of the app loads, in this theme and layout, at the size the page reserves for it.
          for (const view of ['library', 'people', 'usage']) {
            const shot = page.locator(`.app-view img[src*="/${view}-"]`);
            await shot.scrollIntoViewIfNeeded();
            await page.waitForFunction((el) => el.complete && el.naturalWidth > 0, await shot.elementHandle());
            const seen = await shot.evaluate((el) => ({ src: new URL(el.currentSrc).pathname, ratio: el.naturalWidth / el.naturalHeight, box: el.clientWidth / el.clientHeight, alt: el.alt.length }));
            assert.equal(seen.src, `/images/app/${view}${width === 390 ? '-phone' : ''}-${theme}.webp`, `${label}: ${view} view`);
            assert.ok(Math.abs(seen.ratio - seen.box) < 0.02 && seen.alt > 40, `${label}: ${view} view keeps its shape and has a description`);
          }
          // Weigh the page after its lazy pictures have loaded.
          await page.waitForLoadState('networkidle');
          const bytes = await weigh();
          record.kb = Math.round(bytes / 1024);
          assert.ok(bytes > 150 * 1024 && bytes <= 450 * 1024, `${label}: ${bytes} bytes with every picture loaded`);
          // Each clip plays and pauses from its own button, whose name and icon follow; and the answer opens.
          for (const chip of await page.locator('[data-chip]').all()) {
            const play = chip.locator('.chip-play');
            const audio = await chip.locator('[data-audio]').elementHandle();
            await play.click();
            await page.waitForFunction((a) => !a.paused && a.currentTime > 0, audio);
            await iconIs(chip, 'pause', `${label}: the playing clip shows the pause icon`);
            assert.match(await play.getAttribute('aria-label'), /^Pause /, `${label}: the playing clip offers pause`);
            await play.click();
            await page.waitForFunction((a) => a.paused, audio);
            await iconIs(chip, 'play', `${label}: the paused clip shows the play icon`);
          }
          await page.locator('.reply-more summary').click();
          assert.ok(await page.locator('.reply-more').getByText('Day 5', { exact: false }).first().isVisible(), `${label}: the full answer opens`);
          await page.locator('.reply-more summary').click();
          await page.evaluate(() => scrollTo(0, 0));
          assert.equal(await page.locator('.proof-card, .early, .command-block, .quick-steps').count(), 0);
          assert.equal(await page.locator('.preview-note').count(), 1);
          const type = await page.locator('#content').evaluate((root) => ({
            section: [...root.querySelectorAll('h2')].map((el) => ({ size: getComputedStyle(el).fontSize, line: getComputedStyle(el).lineHeight })),
          }));
          const expectedH2 = width === 1440 ? { size: '40px', line: '44px' } : { size: '32px', line: '36px' };
          assert.ok(type.section.length >= 6 && type.section.every((style) => style.size === expectedH2.size && style.line === expectedH2.line), `${label}: section headings ${JSON.stringify(type.section)}`);
          const footer = await page.locator('.foot-links').evaluate((nav) => {
            const wrap = nav.parentElement;
            const wrapRect = wrap.getBoundingClientRect();
            const wrapStyle = getComputedStyle(wrap);
            const links = [...nav.querySelectorAll('a')];
            const range = document.createRange();
            range.selectNodeContents(links[0]);
            return {
              gap: getComputedStyle(nav).gap,
              textLeft: Math.round(range.getBoundingClientRect().left),
              contentLeft: Math.round(wrapRect.left + Number.parseFloat(wrapStyle.paddingLeft)),
              heights: links.map((link) => Math.round(link.getBoundingClientRect().height)),
            };
          });
          assert.equal(footer.gap, '24px');
          assert.equal(footer.textLeft, footer.contentLeft, `${label}: first footer text aligns with content edge`);
          assert.ok(footer.heights.every((height) => height >= 44), `${label}: footer links have 44px hit areas`);
          assert.equal(await page.locator('.brand .mark').count(), 1);
          // Header: current page and menu.
          assert.equal(await page.locator('.brand').first().getAttribute('aria-current'), 'page');
          if (width === 390) {
            assert.equal(await page.locator('.site-nav').isVisible(), false);
            await page.locator('.site-disclosure summary').click();
            assert.equal(await page.locator('.site-disclosure nav a').count(), 3);
            assert.equal(await page.locator('.site-disclosure nav a:visible').count(), 3);
          } else {
            assert.deepEqual(await page.locator('.site-nav a').allInnerTexts(), ['Examples', 'Docs', 'API']);
          }
        }
        if (sample.name === 'examples') {
          assert.equal((await page.locator('h1').innerText()), 'Examples');
          assert.equal(await page.locator('.example').count(), 7);
          assert.equal(await page.locator('.example pre').count(), 7);
          assert.equal(await page.locator('.example-output, .example-meta').count(), 0);
          const exampleText = await page.locator('main').innerText();
          assert.doesNotMatch(exampleText, /Sunlight entering|cos\(1,2\)|I arrived (?:via|on|over)|Recorded \d|\b\d+(?:\.\d+)? s\b/i);
          assert.equal(await page.locator('.site-nav a[aria-current]').first().getAttribute('aria-current'), 'page');
        }
        if (sample.name.startsWith('docs')) {
          assert.equal(await page.locator('.docs-shell .docs-nav a').count(), navCount, `${label}: sidebar lists every page`);
          if (width === 1440) assert.equal(await page.locator('.docs-nav a[aria-current="page"]').count(), 1);
          assert.equal(await page.locator('.site-header').count(), 1);
          assert.equal(await page.locator('footer.foot').count(), 1);
        }
        if (sample.name === 'docs-page' || sample.name === 'docs-install') {
          if (width === 1440) assert.ok(await page.locator('.toc a').count() >= 2, `${label}: on-page contents`);
          assert.ok(await page.locator('.pager a').count() >= 1);
          if (sample.name === 'docs-install') assert.ok(await page.locator('.table-wrap').count() >= 1, `${label}: table wrapper`);
        }
        if (sample.name === 'docs-install') {
          assert.ok(await page.locator('.codeblock').count() >= 3, `${label}: code blocks with copy`);
          await page.locator('.code-bar .copy').first().click();
          await page.waitForFunction(() => document.querySelector('.code-bar .copy').textContent === 'Copied');
          assert.match(await page.evaluate(() => navigator.clipboard.readText()), /docker compose up -d/);
        }
        if (sample.name === 'docs') {
          // Search: opens, finds a page and goes to it.
          await page.locator('.search-open').click();
          assert.equal(await page.locator('#search').evaluate((d) => d.open), true);
          await page.locator('#search-input').fill('spend');
          await page.locator('#search-results a').first().waitFor();
          const hit = await page.locator('#search-results a').first().getAttribute('href');
          assert.ok(hit.startsWith('/docs/'), `${label}: search hit ${hit}`);
          await page.locator('#search-results a').first().click();
          await page.waitForURL(url + hit.split('#')[0] + '*');
          await page.goto(url + '/docs/', { waitUntil: 'networkidle' });
          await page.keyboard.press('/');
          assert.equal(await page.locator('#search').evaluate((d) => d.open), true, `${label}: slash opens search`);
          await page.keyboard.press('Escape');
        }
        await page.evaluate(() => { document.querySelectorAll('details[open]').forEach((d) => d.removeAttribute('open')); scrollTo(0, 0); });
        await page.screenshot({ path: `${output}/${sample.name}-${width}-${theme}.png`, fullPage: true });
        results.push(record);
        await page.close();
      }
      await context.close();
    }
  }
  // Without JavaScript the pages still read.
  const plain = await browser.newContext({ javaScriptEnabled: false });
  const page = await plain.newPage();
  await page.goto(url + '/', { waitUntil: 'networkidle' });
  assert.equal((await page.locator('h1').innerText()).replace(/\s+/g, ' '), HOME_H1);
  assert.equal(await page.locator('.hero .app-view img').isVisible(), true);
  assert.equal(await page.locator('audio[controls]:visible').count(), 2, 'without JavaScript the clips keep the browser controls');
  assert.equal(await page.locator('.chip-play:visible').count(), 0, 'without JavaScript no dead play button shows');
  await page.goto(url + '/docs/start/install/', { waitUntil: 'networkidle' });
  assert.equal(await page.locator('pre').first().isVisible(), true);
  await plain.close();
  await writeFile(`${output}/results.json`, JSON.stringify({ url, summary, warnings, results }, null, 2));
  console.log(JSON.stringify({ url, passed: true, ...summary[0], samples: results.length, warnings }, null, 1));
} finally {
  await browser.close();
  server?.close();
}
