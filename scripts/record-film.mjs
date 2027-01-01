// Record the home page film: somebody orders a picture in Try, sees it being
// made, and finds it in the Library. Silent, 12 to 20 seconds.
//
//   node scripts/record-film.mjs <folder of a checkout of github.com/tnunamak/azizam>
//
// The checkout is expected at commit ff6396f7cfb21ea1a0a3591d6e5c667c58e7f6f3.
// The film is made with the stand-ins the product's own browser tests use
// (web/e2e and its playwright configuration): the isolated fixture gateway
// from scripts/ui/serve.py, with its fake engine, seeded the way
// web/e2e/global-setup.ts seeds it. No model runs and no real server is
// touched. The picture that is made is one already on this site
// (public/media/cat-bookshelf.webp), served by a stand-in for the picture
// job, the way web/e2e/try.spec.ts serves its picture job. That job's answer
// is delayed a few seconds, because Try shows "Making your picture" only
// while the job is still running. The Library is served the same picture,
// the way web/e2e/library.spec.ts serves its assets. Every screen is the
// real app; nothing is drawn to imitate it. Names are invented.
//
// Writes, in public/media unless --out says otherwise:
//   app-film.mp4        1280 wide, H.264, yuv420p, faststart, at most 1.5 MB
//   app-film-phone.mp4  recorded at a phone's width (390), because the wide
//                       film's words are too small to read on a phone
//   app-film.webp       poster, a frame from the wide film
//   app-film-phone.webp poster, a frame from the phone film
//
// Needs: Node, this site's npm install (Playwright, its Chromium and its
// ffmpeg: npx playwright install chromium ffmpeg), ffmpeg
// with libx264 and libwebp, and the checkout's Python with its requirements
// (the fixture gateway is the product's own server code). If the checkout's
// web app is not built (web/out), this script builds it.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const EXPECTED_COMMIT = 'ff6396f7cfb21ea1a0a3591d6e5c667c58e7f6f3';
const PROMPT = 'A ginger cat peeking from behind a full bookshelf';
const MODEL = 'Krea 2 Turbo'; // the model named under this picture on the home page
// Try shows how long the picture took. Eight seconds is what this model took on a home server with an idle
// graphics card (a tenth of 1,803 pictures were faster), so the stand-in takes as long. The film shows less of
// the wait, and the caption on the page says so.
const MAKING_MS = 7600;
const WAIT_SHOWN = 2.4; // seconds
const MAX_BYTES = 1_500_000;
const siteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function usage() {
  console.log(`Usage: node scripts/record-film.mjs <azizam checkout> [options]

Options:
  --out <folder>    where the film goes (default: public/media)
  --port <number>   fixture gateway port, 18000-18989 (default: 18280)
  --python <path>   Python for the fixture gateway
                    (default: <checkout>/venv/bin/python, else python3)
  --chrome <path>   Chromium to drive (default: Playwright's own)
  --skip-build      do not build the checkout's web app, even if web/out is missing
  --check           check the checkout and tools, then stop
  --help            this text`);
}

async function main() {
  const args = process.argv.slice(2);
  const options = { out: join(siteRoot, 'public/media'), port: 18280, skipBuild: false, check: false };
  let checkout;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') { usage(); process.exit(0); }
    else if (arg === '--out') options.out = resolve(args[++i]);
    else if (arg === '--port') options.port = Number(args[++i]);
    else if (arg === '--python') options.python = args[++i];
    else if (arg === '--chrome') options.chrome = args[++i];
    else if (arg === '--skip-build') options.skipBuild = true;
    else if (arg === '--check') options.check = true;
    else if (arg.startsWith('--')) { console.error(`Unknown option ${arg}`); usage(); process.exit(2); }
    else if (!checkout) checkout = resolve(arg);
    else { console.error(`Unexpected argument ${arg}`); usage(); process.exit(2); }
  }
  if (!checkout) { usage(); process.exit(2); }
  if (!Number.isInteger(options.port) || options.port < 18000 || options.port > 18989) {
    console.error('--port must be from 18000 to 18989 (the fixture gateway owns ten ports from there).');
    process.exit(2);
  }

  function fail(message) {
    // Throw, never exit: the fixture gateway must be stopped on the way out.
    throw new Error(message);
  }
  function run(command, commandArgs, runOptions = {}) {
    const result = spawnSync(command, commandArgs, { stdio: 'inherit', ...runOptions });
    if (result.error) fail(`could not run ${command}: ${result.error.message}`);
    if (result.status !== 0) fail(`${command} ${commandArgs.join(' ')} ended with ${result.status}`);
    return result;
  }
  const sleep = (ms) => new Promise((resolveSleep) => setTimeout(resolveSleep, ms));

  // ---- Check the checkout and the tools ---------------------------------------
  for (const needed of ['web/package.json', 'web/e2e/try.spec.ts', 'web/e2e/global-setup.ts', 'scripts/ui/serve.py']) {
    if (!existsSync(join(checkout, needed))) {
      fail(`${checkout} does not look like an azizam checkout: ${needed} is missing.`);
    }
  }
  const head = spawnSync('git', ['-C', checkout, 'rev-parse', 'HEAD'], { encoding: 'utf8' });
  if (head.status === 0 && head.stdout.trim() !== EXPECTED_COMMIT) {
    console.warn(`record-film: the checkout is at ${head.stdout.trim()}, not ${EXPECTED_COMMIT}. ` +
      'The film will show that commit; the screens and words below were checked against the expected one.');
  }
  const picturePath = join(siteRoot, 'public/media/cat-bookshelf.webp');
  if (!existsSync(picturePath)) fail(`${picturePath} is missing; it is the finished picture.`);
  const ffmpeg = spawnSync('ffmpeg', ['-hide_banner', '-encoders'], { encoding: 'utf8' });
  if (ffmpeg.error) fail('ffmpeg was not found on PATH.');
  for (const encoder of ['libx264', 'libwebp']) {
    if (!ffmpeg.stdout.includes(encoder)) fail(`ffmpeg here has no ${encoder} encoder.`);
  }
  const python = options.python
    ?? (existsSync(join(checkout, 'venv/bin/python')) ? join(checkout, 'venv/bin/python') : 'python3');
  let chromium;
  try {
    ({ chromium } = await import('playwright'));
  } catch {
    fail('Playwright was not found. Run npm ci in this site first.');
  }
  if (options.check) {
    console.log(`Checkout: ${checkout}`);
    console.log(`Python: ${python}`);
    console.log(`Film goes to: ${options.out}`);
    console.log('Tools look present. Nothing was recorded.');
    process.exit(0);
  }

  // ---- Build the product's web app if it is not built --------------------------
  if (!existsSync(join(checkout, 'web/out/index.html'))) {
    if (options.skipBuild) fail('web/out is missing in the checkout and --skip-build was given.');
    console.log('Building the product web app (web/out was missing)…');
    if (!existsSync(join(checkout, 'web/node_modules'))) {
      run('npm', ['ci', '--ignore-scripts'], { cwd: join(checkout, 'web') });
    }
    run('npm', ['run', 'build'], { cwd: join(checkout, 'web') });
  }

  // ---- Start the fixture gateway, as web/playwright.config.ts does -------------
  const work = await mkdtemp(join(tmpdir(), 'azizam-film-'));
  const base = `http://127.0.0.1:${options.port}`;
  const gateway = spawn(python, [join(checkout, 'scripts/ui/serve.py')], {
    cwd: checkout,
    env: {
      ...process.env,
      UI_E2E_PORT: String(options.port),
      UI_E2E_STATE_ROOT: join(work, 'state'),
      UI_E2E_AVATAR_PICTURE: join(checkout, 'web/e2e/fixtures/avatar-picture.png'),
    },
    detached: true, // its own process group, so the whole fixture can be stopped
    stdio: ['ignore', 'ignore', 'ignore'], // its logs can hold key material; never print them
  });
  let gatewayGone = false;
  gateway.on('exit', () => { gatewayGone = true; });

  async function waitForGateway() {
    const deadline = Date.now() + 120_000;
    while (Date.now() < deadline) {
      if (gatewayGone) {
        fail('the fixture gateway stopped before it was ready. ' +
          `Check that ${python} has the checkout's requirements installed (requirements.txt).`);
      }
      try {
        const response = await fetch(`${base}/health`);
        if (response.ok) return;
      } catch { /* not up yet */ }
      await sleep(300);
    }
    fail('the fixture gateway was not ready in two minutes.');
  }

  // Seed one invented owner, the way web/e2e/global-setup.ts seeds its servers,
  // and keep the sign-in for the browser. The password never leaves this run.
  async function seed() {
    const password = 'Film recording password 2026';
    const jar = new Map();
    const call = async (path, init = {}) => {
      const response = await fetch(base + path, {
        redirect: 'manual',
        ...init,
        headers: {
          origin: base,
          cookie: [...jar].map(([name, value]) => `${name}=${value}`).join('; '),
          ...(init.headers ?? {}),
        },
      });
      for (const cookie of response.headers.getSetCookie?.() ?? []) {
        const [pair] = cookie.split(';');
        const eq = pair.indexOf('=');
        if (eq > 0) jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
      }
      return response;
    };
    const owner = await call('/setup/local-owner', {
      method: 'POST',
      body: new URLSearchParams({
        email: 'robin@example.test',
        password,
        password_confirm: password,
      }),
    });
    if (owner.status !== 303) fail(`owner setup returned HTTP ${owner.status}`);
    const session = await (await call('/admin/api/session')).json();
    if (!session.actor?.csrf_token) fail('the seeded sign-in did not answer with a session');
    const headers = { 'x-azizam-csrf': session.actor.csrf_token, 'content-type': 'application/json' };
    const post = async (path, data, extra = {}) => {
      const response = await call(path, {
        method: 'POST',
        headers: { ...headers, ...extra },
        body: JSON.stringify(data),
      });
      if (!response.ok) fail(`seed ${path} returned HTTP ${response.status}`);
      return response.json();
    };
    const registry = await call('/admin/api/operator/service-registry');
    await post('/admin/api/operator/services', {
      id: 'capture-engine',
      name: 'Local test engine',
      base_url: `http://127.0.0.1:${options.port + 1}`,
      protocol: 'openai-compatible',
      capabilities: ['chat', 'completions'],
      health_endpoint: '/health',
      models: [{ public: 'demo-chat', upstream: 'demo-chat' }],
      model_policy_schema_version: 1,
      enabled: true,
      note: 'Isolated deterministic browser-test engine.',
    }, { 'if-match': registry.headers.get('etag') ?? '' });
    await post('/admin/api/config/reload', {});
    const { access_plan: plan } = await post('/admin/api/access-plans', {
      name: 'Local chat',
      can_use: { chat: { items: [{ model: 'demo-chat' }] } },
      direct_engine_access: { engines: [], operations: [] },
      paid_providers: [],
      provider_fallback: false,
      caps: { usd_per_request: null, usd_per_day: null, usd_per_month: null },
      can_load_models: true,
      receipt_detail: 'full',
      media_metadata: 'none',
    });
    const { users } = await (await call('/admin/api/users')).json();
    const seededOwner = users.find((user) => user.email === 'robin@example.test');
    if (!seededOwner) fail('the seeded owner is not in the user list');
    const { app } = await post('/admin/api/apps', {
      name: 'Browser test app',
      kind: 'personal',
      owner_user_id: seededOwner.id,
      access_plan: plan.id,
    });
    await post(`/admin/api/apps/${app.id}/keys`, { label: 'Seeded desktop key' });
    return [...jar].map(([name, value]) => ({
      name,
      value,
      domain: '127.0.0.1',
      path: '/',
      httpOnly: true,
      secure: false,
      sameSite: 'Lax',
    }));
  }

  // ---- The stand-ins for the picture job and the Library -----------------------
  const pictureDataUrl = `data:image/webp;base64,${(await readFile(picturePath)).toString('base64')}`;

  const made = JSON.parse(await readFile(join(siteRoot, 'src/data/made.json'), 'utf8'));
  const olderPictures = await Promise.all(made.pictures
    .filter((picture) => picture.file !== 'cat-bookshelf.webp')
    .map(async ({ file, prompt }) => ({
      prompt,
      url: `data:image/webp;base64,${(await readFile(join(siteRoot, 'public/media', file))).toString('base64')}`,
    })));

  async function standIns(page) {
    let orderedAt = 0;
    // Try picks only catalog models. If the fixture catalog has no picture
    // model, add the one named under this picture on the home page, in the
    // shape web/e2e/try.spec.ts adds its extra models in.
    await page.route('**/me/api/models/catalog*', async (route) => {
      const response = await route.fetch();
      const body = await response.json().catch(() => ({}));
      const models = body.models ?? [];
      // The fixture catalog's own picture model cannot take requests, and the
      // film must not show that warning, nor name a model that did not make
      // this picture. Replace the picture models with the one named under the
      // picture on the home page, ready to use.
      const others = models.filter((model) =>
        !(model.capabilities ?? []).some((capability) => capability.intent === 'image.generate'));
      return route.fulfill({
        response,
        contentType: 'application/json',
        body: JSON.stringify({
          ...body,
          models: [...others, {
            id: 'krea-2-turbo',
            name: MODEL,
            capability: 'image',
            capabilities: [{ intent: 'image.generate', input_modalities: ['text'] }],
            locality: 'local',
          }],
        }),
      });
    });
    await page.route('**/gateway/v1/media/jobs/image-generations', async (route) => {
      orderedAt = Date.now();
      await route.fulfill({
        status: 202,
        contentType: 'application/json',
        body: JSON.stringify({
          object: 'media.job',
          id: 'job_film_picture',
          status: 'queued',
        }),
      });
    });
    await page.route('**/gateway/v1/media/jobs/job_film_picture', async (route) => {
      // Hold the answer back so the film shows the picture being made.
      const making = Date.now() - orderedAt < MAKING_MS;
      await route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({
          job_id: 'job_film_picture',
          status: making ? 'running' : 'succeeded',
        }),
      });
    });
    await page.route('**/gateway/v1/media/jobs/job_film_picture/content', async (route) => {
      await route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({ data: [{ url: pictureDataUrl }] }),
      });
    });
    // The Library, in the shape web/e2e/library.spec.ts serves: the picture
    // that was just made, and the other pictures of the home page from the days before.
    await page.route('**/me/api/media**', async (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname.endsWith('/download')) {
        return route.fulfill({
          contentType: 'application/json',
          body: JSON.stringify({ download_url: pictureDataUrl }),
        });
      }
      if (pathname !== '/me/api/media') return route.fallback();
      return route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({
          assets: [{ prompt: PROMPT, url: pictureDataUrl }, ...olderPictures].map(({ prompt, url }, day) => ({
            asset_id: `asset_film_picture_${day}`,
            kind: 'image',
            prompt,
            model: MODEL,
            created_at: Math.floor(Date.now() / 1000) - day * 86_400,
            download_url: url,
            width: 640,
            height: 640,
          })),
          models: [MODEL],
          kinds: [
            { kind: 'image', label: 'Image', plural: 'Images', untitled: 'Picture', input: 'picture' },
            { kind: 'video', label: 'Video', plural: 'Video', untitled: 'Video', input: 'clip' },
            { kind: 'audio', label: 'Audio', plural: 'Audio', untitled: 'Audio', input: 'recording' },
          ],
          next_cursor: null,
        }),
      });
    });
  }

  // A visible pointer, so the film reads as somebody using the app.
  const POINTER = `
    addEventListener('DOMContentLoaded', () => {
      const dot = document.createElement('div');
      dot.style.cssText = 'position:fixed;left:0;top:0;width:20px;height:20px;margin:-10px 0 0 -10px;' +
        'border:2px solid #fff;border-radius:50%;background:rgb(181 72 32 / .55);' +
        'box-shadow:0 1px 6px rgb(0 0 0 / .45);pointer-events:none;z-index:2147483647;opacity:0';
      document.body.append(dot);
      addEventListener('mousemove', (event) => {
        dot.style.opacity = '1';
        dot.style.transform = 'translate(' + event.clientX + 'px,' + event.clientY + 'px)';
      }, true);
      addEventListener('mousedown', () => { dot.style.background = 'rgb(181 72 32 / .95)'; }, true);
      addEventListener('mouseup', () => { dot.style.background = 'rgb(181 72 32 / .55)'; }, true);
    });
  `;

  async function moveTo(page, locator) {
    const box = await locator.boundingBox();
    if (!box) fail('a control the film needs was not on the screen');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 18 });
    await sleep(160);
  }

  // One pass of the story. Returns the raw recording and the moments to trim to.
  async function record(browser, cookies, viewport, label) {
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: 1,
      colorScheme: 'light',
      reducedMotion: 'no-preference',
      storageState: { cookies, origins: [] },
      recordVideo: { dir: join(work, label), size: viewport },
    });
    const page = await context.newPage();
    await page.addInitScript(POINTER);
    await standIns(page);
    const started = Date.now();
    const at = () => (Date.now() - started) / 1000;
    const step = (name) => console.log(`${label}: ${name} at ${at().toFixed(1)}s`);

    await page.goto(`${base}/try/`, { waitUntil: 'domcontentloaded' });
    const pictureTab = page.getByRole('tab', { name: 'Make a picture' });
    const taskSelect = page.locator('xpath=//label[span[normalize-space()="Task"]]/select');
    await Promise.race([
      pictureTab.waitFor({ state: 'visible', timeout: 30_000 }),
      taskSelect.waitFor({ state: 'visible', timeout: 30_000 }),
    ])
      .catch(async (error) => {
        const shot = join(process.cwd(), `record-film-debug-${label}.png`);
        await page.screenshot({ path: shot }).catch(() => {});
        const text = await page.locator('body').innerText().catch(() => '');
        fail(`Try did not show its tasks at ${viewport.width}x${viewport.height} (${page.url()}). ` +
          `Screenshot: ${shot}. Page says: ${text.slice(0, 300).replace(/\s+/g, ' ')}`);
      });
    await sleep(600);
    const storyStart = at();

    if (await pictureTab.isVisible()) {
      await moveTo(page, pictureTab);
      await pictureTab.click();
    } else {
      // A phone lists the tasks in a select instead of tabs.
      await moveTo(page, taskSelect);
      await taskSelect.selectOption('image');
    } step('picture tab');
    await sleep(700);

    const promptBox = page.getByRole('textbox', { name: /^Prompt$/ });
    await promptBox.waitFor({ state: 'visible', timeout: 15_000 });
    await moveTo(page, promptBox);
    await promptBox.click();
    await promptBox.pressSequentially(PROMPT, { delay: 34 });
    await sleep(550); step('typed');

    const runButton = page.getByRole('button', { name: 'Run', exact: true });
    await moveTo(page, runButton);
    await runButton.click(); step('run');

    // The picture being made, then the picture.
    await page.getByText(/Making your picture/).waitFor({ state: 'visible', timeout: 20_000 })
      .catch(() => console.warn('record-film: no "Making your picture" state was seen; ' +
        'the job answer may not have been delayed.'));
    const waitFrom = at();
    await page.getByText('Image result', { exact: true }).waitFor({ state: 'visible', timeout: 30_000 });
    const waited = at() - waitFrom;
    const cut = waited > WAIT_SHOWN ? [waitFrom + WAIT_SHOWN / 2, waitFrom + waited - WAIT_SHOWN / 2] : null;
    const result = page.locator('img[src^="data:image/webp"]').first();
    await result.waitFor({ state: 'visible', timeout: 15_000 }).catch(() => {});
    await result.scrollIntoViewIfNeeded().catch(() => {});
    await sleep(600);
    const posterAt = at(); step('picture made');
    await sleep(1200);

    const libraryLink = page.getByRole('link', { name: 'Library', exact: true }).first();
    if (await libraryLink.isVisible().catch(() => false)) {
      await moveTo(page, libraryLink);
      await libraryLink.click();
    } else {
      await page.goto(`${base}/library/`, { waitUntil: 'domcontentloaded' });
    }
    const tile = page.getByRole('button', { name: new RegExp(`Open ${PROMPT.slice(0, 24)}`) });
    await tile.waitFor({ state: 'visible', timeout: 20_000 }); step('in library');
    await sleep(900);
    await moveTo(page, tile);
    await tile.click(); step('opened');
    await sleep(1800);
    const storyEnd = at();

    const video = page.video();
    await context.close();
    const raw = join(work, `${label}.webm`);
    await video.saveAs(raw);
    console.log(`${label}: story ${(storyEnd - storyStart).toFixed(1)}s`);
    return { raw, storyStart, storyEnd, posterAt, cut };
  }

  // Encode to H.264/yuv420p/faststart, stepping the quality down until the
  // file is at most 1.5 MB. Silent: no audio track.
  async function encode(raw, { start, end, cut, width, height }, outFile) {
    // The film is 12 to 20 seconds. A slow machine stretches the waits in it,
    // so the whole story is gently sped up or slowed down to fit, rather than
    // cutting a step out.
    const [cutFrom, cutTo] = cut ? cut.map((time) => time - start) : [0, 0];
    const story = end - start - (cutTo - cutFrom);
    const speed = story > 19 ? story / 19 : story < 13 ? story / 13 : 1;
    if (speed !== 1) console.log(`${outFile}: story ${story.toFixed(1)}s, playing at ${speed.toFixed(2)}x to fit`);
    if (speed > 1.5) console.log('That is hurried. This machine was slow; running the script again on a quieter machine gives a calmer film.');
    for (const crf of [23, 26, 29, 32, 35]) {
      run('ffmpeg', [
        '-y', '-v', 'error',
        '-ss', start.toFixed(2), '-to', end.toFixed(2), '-i', raw,
        '-an', '-r', '30',
        '-vf', `fps=25${cut ? `,select='not(between(t,${cutFrom.toFixed(2)},${cutTo.toFixed(2)}))'` : ''},setpts=N/25/TB/${speed.toFixed(4)},scale=${width}:${height}:flags=lanczos,format=yuv420p`,
        '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf),
        '-movflags', '+faststart',
        outFile,
      ]);
      const { size } = await stat(outFile);
      if (size <= MAX_BYTES) {
        console.log(`${outFile}: ${(size / 1e6).toFixed(2)} MB at crf ${crf}`);
        return;
      }
      console.log(`${outFile}: ${(size / 1e6).toFixed(2)} MB at crf ${crf}, trying lower quality`);
    }
    fail(`${outFile} is still over 1.5 MB at the lowest quality tried`);
  }

  let browser;
  try {
    await waitForGateway();
    const cookies = await seed();
    browser = await chromium.launch({
      headless: true,
      ...(options.chrome ? { executablePath: options.chrome } : {}),
      args: ['--no-sandbox'],
    });
    await mkdir(options.out, { recursive: true });

    const wide = await record(browser, cookies, { width: 1280, height: 800 }, 'wide');
    await encode(wide.raw,
      { start: wide.storyStart, end: wide.storyEnd, cut: wide.cut, width: 1280, height: 800 },
      join(options.out, 'app-film.mp4'));
    // Poster: the finished picture in Try, from the wide film.
    run('ffmpeg', [
      '-y', '-v', 'error',
      '-ss', wide.posterAt.toFixed(2), '-i', wide.raw,
      '-frames:v', '1', '-vf', 'scale=1280:800:flags=lanczos',
      '-c:v', 'libwebp', '-quality', '82',
      join(options.out, 'app-film.webp'),
    ]);
    console.log(`${join(options.out, 'app-film.webp')}: poster`);

    const phone = await record(browser, cookies, { width: 390, height: 844 }, 'phone');
    await encode(phone.raw,
      { start: phone.storyStart, end: phone.storyEnd, cut: phone.cut, width: 390, height: 844 },
      join(options.out, 'app-film-phone.mp4'));
    run('ffmpeg', [
      '-y', '-v', 'error',
      '-ss', phone.posterAt.toFixed(2), '-i', phone.raw,
      '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82',
      join(options.out, 'app-film-phone.webp'),
    ]);
  } finally {
    await browser?.close().catch(() => {});
    // Stop the fixture and the servers it started; it needs a few seconds to
    // shut them down, and killing only the parent would leave them on the port.
    try { process.kill(-gateway.pid, 'SIGTERM'); } catch { gateway.kill('SIGTERM'); }
    for (let i = 0; i < 60 && !gatewayGone; i++) await sleep(250);
    if (!gatewayGone) {
      try { process.kill(-gateway.pid, 'SIGKILL'); } catch { gateway.kill('SIGKILL'); }
    }
    await rm(work, { recursive: true, force: true }).catch(() => {});
  }
  console.log('Done. The home page player reads app-film and app-film-phone, each as .mp4 and .webp.');
}

main().catch((error) => {
  console.error(`record-film: ${error.message}`);
  process.exit(1);
});
