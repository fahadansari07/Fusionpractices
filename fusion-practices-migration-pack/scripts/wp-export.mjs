#!/usr/bin/env node
// Fusion Practices – WordPress read-only export helper for the Astro migration.
// Run from the Astro project root:  node migration/scripts/wp-export.mjs [--content] [--assets]
// Read-only: only GET requests against the public site. Never writes to WordPress.
//   --content : re-pulls every post/page from the public REST API (raw rendered HTML + Yoast head JSON)
//               into migration/wp-raw/{posts,pages}/<slug>.json  (use to verify code blocks / whitespace)
//   --assets  : downloads every URL in migration/data/assets-images.txt and assets-pdfs.txt into ./public,
//               preserving the original path (e.g. /wp-content/uploads/2025/04/x.jpg -> public/wp-content/uploads/2025/04/x.jpg)
//               and writes migration/data/assets-download-report.csv (status per file).
import fs from 'node:fs/promises';
import path from 'node:path';

const SITE = 'https://fusionpractices.com';
const ROOT = process.cwd();
const MIG = path.join(ROOT, 'migration');
const args = new Set(process.argv.slice(2));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getAll(type, fields) {
  let page = 1, out = [];
  for (;;) {
    const url = `${SITE}/wp-json/wp/v2/${type}?per_page=100&page=${page}${fields ? `&_fields=${fields}` : ''}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    out = out.concat(await res.json());
    const total = Number(res.headers.get('X-WP-TotalPages') || 1);
    if (page >= total) break;
    page++;
    await sleep(300);
  }
  return out;
}

async function exportContent() {
  const fields = 'id,slug,link,status,title,date,modified,author,parent,menu_order,template,categories,tags,featured_media,excerpt,content,yoast_head_json';
  for (const type of ['posts', 'pages']) {
    const items = await getAll(type, fields);
    const dir = path.join(MIG, 'wp-raw', type);
    await fs.mkdir(dir, { recursive: true });
    for (const it of items) {
      const name = new URL(it.link).pathname.replace(/^\/|\/$/g, '').replace(/\//g, '__') || 'home';
      await fs.writeFile(path.join(dir, `${name}.json`), JSON.stringify(it, null, 2));
    }
    console.log(`${type}: ${items.length}`);
  }
  for (const t of ['categories', 'tags', 'media']) {
    const items = await getAll(t, t === 'media' ? 'id,source_url,alt_text,media_details,mime_type,post' : '');
    await fs.writeFile(path.join(MIG, 'wp-raw', `${t}.json`), JSON.stringify(items, null, 2));
    console.log(`${t}: ${items.length}`);
  }
}

async function exportAssets() {
  const lists = ['assets-images.txt', 'assets-pdfs.txt'];
  const report = ['path,status,bytes'];
  for (const l of lists) {
    const txt = await fs.readFile(path.join(MIG, 'data', l), 'utf8').catch(() => '');
    const paths = txt.split('\n').map((s) => s.trim()).filter((s) => s.startsWith('/'));
    for (const p of paths) {
      const dest = path.join(ROOT, 'public', decodeURIComponent(p));
      try {
        await fs.access(dest);
        report.push(`${p},exists,`);
        continue;
      } catch {}
      try {
        const res = await fetch(SITE + p);
        if (!res.ok) { report.push(`${p},${res.status},`); continue; }
        const buf = Buffer.from(await res.arrayBuffer());
        await fs.mkdir(path.dirname(dest), { recursive: true });
        await fs.writeFile(dest, buf);
        report.push(`${p},200,${buf.length}`);
      } catch (e) {
        report.push(`${p},ERROR ${String(e.message).replace(/,/g, ' ')},`);
      }
      await sleep(100);
    }
  }
  await fs.writeFile(path.join(MIG, 'data', 'assets-download-report.csv'), report.join('\n'));
  console.log(`assets processed: ${report.length - 1}`);
}

if (args.has('--content')) await exportContent();
if (args.has('--assets')) await exportAssets();
if (!args.has('--content') && !args.has('--assets')) console.log('Usage: node migration/scripts/wp-export.mjs --content --assets');
