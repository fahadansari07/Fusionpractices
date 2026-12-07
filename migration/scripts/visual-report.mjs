#!/usr/bin/env node
// Builds migration/visual-report/index.html: WordPress capture (wp-capture/<name>/desktop.png, mobile.png) next to the
// Astro screenshots written by the Playwright "7 Responsive and visual" suite (visual-report/astro/<name>/<width>.png).
import fs from 'node:fs';

const OUT = 'migration/visual-report';
const names = fs.existsSync(`${OUT}/astro`) ? fs.readdirSync(`${OUT}/astro`) : [];
const img = (src, label) => (fs.existsSync(src.replace(/^\.\.\//, 'migration/')) || fs.existsSync(`${OUT}/${src}`)
  ? `<figure><figcaption>${label}</figcaption><a href="${src}"><img src="${src}" loading="lazy" alt="${label}"></a></figure>`
  : `<figure><figcaption>${label}</figcaption><p>missing</p></figure>`);
const rows = names.map((n) => `<section><h2>/${n === 'home' ? '' : n.replaceAll('__', '/') + '/'}</h2><div class="grid">
${img(`../wp-capture/${n}/desktop.png`, 'WordPress 1440')}${img(`astro/${n}/1440.png`, 'Astro 1440')}
${img(`../wp-capture/${n}/mobile.png`, 'WordPress 390')}${img(`astro/${n}/390.png`, 'Astro 390')}
</div><p>Also: ${[1024, 768].map((w) => `<a href="astro/${n}/${w}.png">Astro ${w}</a>`).join(' · ')}</p></section>`);
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(`${OUT}/index.html`, `<!doctype html><meta charset="utf-8"><title>WP vs Astro – visual comparison</title>
<style>body{font:14px system-ui;margin:20px}.grid{display:grid;grid-template-columns:2fr 2fr 1fr 1fr;gap:12px;align-items:start}
figure{margin:0}img{width:100%;border:1px solid #ccc;max-height:1400px;object-fit:cover;object-position:top}h2{margin-top:40px}</style>
<h1>WordPress vs Astro – visual comparison</h1><p>Generated ${new Date().toISOString()}. Click an image for full size (full-page screenshots, cropped here).</p>
${rows.join('\n')}`);
console.log(`visual report: ${names.length} pages`);
