// Suite 2: content parity against the read-only WordPress capture (node migration/scripts/capture-wp.mjs).
// For each captured page: every WP H1–H3 heading text must appear as a heading on the Astro page, and the visible
// text length of <main> must be within 5 % of WP's #main-content. Results: migration/content-parity.csv.
import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { v3 } from '../src/data/content-v3';

const CAP = 'migration/wp-capture';
const dirs = fs.existsSync(CAP) ? fs.readdirSync(CAP).filter((d) => fs.existsSync(`${CAP}/${d}/main.html`)) : [];
// Headings compared without whitespace (WP joins <br> lines) and without HTML that WP printed as text.
const norm = (s: string) => s.replace(/<[^>]*>/g, '').replace(/\s+/g, '').toLowerCase();
// textContent (not innerText): closed accordions count on both sides; scripts, styles and decorative copies don't.
const textLen = () => {
  const m = document.querySelector('main')!.cloneNode(true) as HTMLElement;
  // Blog card listings differ by design (Related Posts by category, full /blogs/ list), so both sides drop them.
  m.querySelectorAll('script, style, noscript, template, [aria-hidden="true"], .dots, .card, article.et_pb_post').forEach((e) => e.remove());
  return m.textContent!.replace(/\s+/g, ' ').trim().length;
};

test('content parity with the WordPress capture', async ({ page, request }) => {
  test.skip(!dirs.length, 'run migration/scripts/capture-wp.mjs first');
  test.setTimeout(1_800_000);
  await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
  const rows = ['path,wp_chars,astro_chars,diff_pct,missing_headings,status'];
  const flagged: string[] = [];
  for (const d of dirs) {
    const info = JSON.parse(fs.readFileSync(`${CAP}/${d}/info.json`, 'utf8'));
    const path = new URL(info.url).pathname;
    if ((await request.get(path, { maxRedirects: 0 })).status() !== 200) { rows.push(`${path},,,,,not built (awaiting decision)`); continue; }
    // Pages rewritten from Website content v3 (SEO and GEO) differ from WordPress on purpose.
    if (v3[path]) { rows.push(`${path},,,,,rewritten (content v3)`); continue; }
    await page.setContent(`<main>${fs.readFileSync(`${CAP}/${d}/main.html`, 'utf8')}</main>`, { waitUntil: 'domcontentloaded' });
    const wpChars = await page.evaluate(textLen);
    const wpCardTitles = new Set((await page.locator('article.et_pb_post :is(h2,h3)').allTextContents()).map(norm));
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const astro = { chars: await page.evaluate(textLen), headings: await page.locator('main :is(h1,h2,h3,h4,h5,h6)').allTextContents() };
    const have = new Set(astro.headings.map(norm));
    const missing = (info.outline as string[]).map((h) => norm(h.replace(/^H\d: /, ''))).filter((h) => h && !have.has(h) && !wpCardTitles.has(h));
    const diff = wpChars ? Math.abs(astro.chars - wpChars) / wpChars * 100 : 0;
    const bad = diff > 5 || missing.length > 0;
    rows.push(`${path},${wpChars},${astro.chars},${diff.toFixed(1)},"${missing.join(' | ').replace(/"/g, "'")}",${bad ? 'FLAG' : 'ok'}`);
    if (bad) flagged.push(`${path}: text ${diff.toFixed(1)}%, missing headings ${missing.length}`);
  }
  fs.writeFileSync('migration/content-parity.csv', rows.join('\n'));
  expect(flagged).toEqual([]);
});
