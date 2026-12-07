#!/usr/bin/env node
// Fusion Practices – read-only Playwright capture of the live WordPress site (reference for the Astro rebuild).
// Run from the Astro project root after `npm i -D playwright` (or use an existing install):
//   node migration/scripts/capture-wp.mjs                 # every MIGRATE / MIGRATE-NOINDEX / CONFIRM page in url-inventory.csv
//   node migration/scripts/capture-wp.mjs /about-us/ /    # specific paths
// Output per URL in migration/wp-capture/<name>/ :
//   desktop.png (1440 wide, full page), mobile.png (390 wide, full page), main.html (rendered #main-content with lazy images resolved),
//   info.json (title, meta, h1-h3 outline, links, images, forms, iframes, console errors, failed requests)
// Safety: GET navigation only. Never submits forms, never clicks consent/chat/popup buttons, never logs in.
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const SITE = 'https://fusionpractices.com';
const MIG = path.join(process.cwd(), 'migration');

function parseCsv(txt) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"' && txt[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [h, ...rest] = rows; return rest.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]])));
}

let targets = process.argv.slice(2);
if (!targets.length) {
  const inv = parseCsv(await fs.readFile(path.join(MIG, 'data', 'url-inventory.csv'), 'utf8'));
  targets = inv.filter((r) => ['page', 'post'].includes(r.type) && /^(MIGRATE|CONFIRM$)/.test(r.action)).map((r) => r.path);
}

const browser = await chromium.launch();
for (const p of targets) {
  const name = p.replace(/^\/|\/$/g, '').replace(/\//g, '__') || 'home';
  const dir = path.join(MIG, 'wp-capture', name);
  await fs.mkdir(dir, { recursive: true });
  const info = { url: SITE + p, consoleErrors: [], failedRequests: [] };
  for (const vp of [{ w: 1440, h: 900, f: 'desktop.png' }, { w: 390, h: 844, f: 'mobile.png' }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') info.consoleErrors.push(`${vp.w}: ${m.text()}`); });
    page.on('response', (r) => { if (r.status() >= 400) info.failedRequests.push(`${r.status()} ${r.url().split('?')[0]}`); });
    try {
      const res = await page.goto(SITE + p, { waitUntil: 'networkidle', timeout: 60000 });
      info[`status_${vp.w}`] = res?.status();
      // scroll to trigger lazy-loaded images and Divi animations
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } window.scrollTo(0, 0); });
      await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(dir, vp.f), fullPage: true });
      if (vp.w === 1440) {
        Object.assign(info, await page.evaluate(() => {
          const main = document.querySelector('#main-content') || document.body;
          main.querySelectorAll('img').forEach((i) => { const s = i.getAttribute('data-lazy-src') || i.getAttribute('data-src'); if (s) i.setAttribute('src', s); });
          return {
            title: document.title,
            meta: [...document.querySelectorAll('head meta[name], head meta[property]')].map((m) => [m.getAttribute('name') || m.getAttribute('property'), m.content]),
            canonical: document.querySelector('link[rel=canonical]')?.href,
            outline: [...main.querySelectorAll('h1,h2,h3')].map((h) => `${h.tagName}: ${h.textContent.trim().replace(/\s+/g, ' ')}`),
            links: [...main.querySelectorAll('a[href]')].map((a) => [a.textContent.trim().replace(/\s+/g, ' ').slice(0, 80), a.getAttribute('href')]),
            images: [...main.querySelectorAll('img')].map((i) => [i.getAttribute('src'), i.alt]),
            forms: [...main.querySelectorAll('form')].map((f) => ({ action: f.getAttribute('action'), fields: [...f.querySelectorAll('input,select,textarea')].map((i) => `${i.type}:${i.name}`) })),
            iframes: [...main.querySelectorAll('iframe')].map((f) => f.getAttribute('src') || f.getAttribute('data-src') || f.getAttribute('data-lazy-src')),
            mainHtml: main.innerHTML,
          };
        }));
        await fs.writeFile(path.join(dir, 'main.html'), info.mainHtml); delete info.mainHtml;
      }
    } catch (e) { info[`error_${vp.w}`] = String(e); }
    await ctx.close();
  }
  await fs.writeFile(path.join(dir, 'info.json'), JSON.stringify(info, null, 2));
  console.log('captured', p);
}
await browser.close();
