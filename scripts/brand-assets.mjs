// Renders public/og.png (1200x630) and public/apple-touch-icon.png (180x180) from the curl mark.
// Run: node scripts/brand-assets.mjs   (needs Chrome at /usr/bin/google-chrome)
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';

const mark = readFileSync(new URL('../src/components/Mark.astro', import.meta.url), 'utf8').match(/<path d="([^"]+)"/)[1];
const small = readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8').match(/<path d="([^"]+)"/)[1];
const svg = (d, size, color) => `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="${color}"><path d="${d}"/></svg>`;

const font = readFileSync(new URL('../public/fonts/hanken-grotesk-latin-wght-normal.woff2', import.meta.url)).toString('base64');
const shot = readFileSync(new URL('../public/images/app/home-light.webp', import.meta.url)).toString('base64');
const og = `<html><style>@font-face{font-family:H;src:url(data:font/woff2;base64,${font});font-weight:100 900}</style><body style="margin:0;width:1200px;height:630px;background:#b54820;color:#fff;font-family:H;overflow:hidden;position:relative">
<div style="position:absolute;left:72px;top:64px;display:flex;align-items:center;gap:14px;font-size:36px;font-weight:650">${svg(mark, 56, '#fff')}Azizam</div>
<div style="position:absolute;left:72px;top:176px;width:540px;font-size:68px;line-height:1.03;font-weight:750;letter-spacing:-.028em">AI from your own computer, for the whole household</div>
<img src="data:image/webp;base64,${shot}" style="position:absolute;left:660px;top:92px;height:560px;border-radius:14px 0 0 0">
</body></html>`;
const touch = `<html><body style="margin:0;width:180px;height:180px;background:#b54820;display:grid;place-items:center">${svg(small, 140, '#fff')}</body></html>`;

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
try {
  mkdirSync(new URL('../public', import.meta.url), { recursive: true });
  for (const [html, width, height, file] of [[og, 1200, 630, 'og.png'], [touch, 180, 180, 'apple-touch-icon.png']]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: new URL(`../public/${file}`, import.meta.url).pathname });
    await page.close();
  }
} finally { await browser.close(); }
