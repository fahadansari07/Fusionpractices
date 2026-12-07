// Downloads every /wp-content/uploads/ file referenced by the imported pages into public/, keeping the same paths,
// so the site serves its own images. Run after `npm run import`. Skips files already downloaded.
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://fusionpractices.com';
const urls = new Set([
  `${SITE}/wp-content/uploads/2026/07/FP_logo_W.png`,
  `${SITE}/wp-content/uploads/2020/07/cropped-FP_logo_Rubik_black-32x32.png`,
]);
for (const f of fs.readdirSync('src/data/pages')) {
  const d = JSON.parse(fs.readFileSync(path.join('src/data/pages', f), 'utf8'));
  for (const m of (d.html + ' ' + d.ogImage).matchAll(/https:\/\/fusionpractices\.com\/wp-content\/uploads\/[^"')\s]+/g)) urls.add(m[0].replace(/&amp;/g, '&'));
}

const queue = [...urls];
const failed = [];
let done = 0;
async function worker() {
  while (queue.length) {
    const u = queue.shift();
    const rel = decodeURIComponent(new URL(u).pathname);
    const out = path.join('public', rel);
    if (fs.existsSync(out)) { done++; continue; }
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const r = await fetch(u);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        fs.mkdirSync(path.dirname(out), { recursive: true });
        fs.writeFileSync(out, Buffer.from(await r.arrayBuffer()));
        done++;
        break;
      } catch (e) {
        if (attempt === 3) failed.push(`${u} ${e.message}`);
        else await new Promise((r) => setTimeout(r, 3000 * attempt));
      }
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
console.log(`${done} of ${urls.size} files present, ${failed.length} failed`);
if (failed.length) console.log(failed.join('\n'));
