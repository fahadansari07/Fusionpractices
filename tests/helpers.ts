import fs from 'node:fs';
import path from 'node:path';

export const DIST = path.resolve('dist');
export const read = (p: string) => fs.readFileSync(p, 'utf8');

function parseCsv(txt: string) {
  const rows: string[][] = []; let row: string[] = [], cell = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"' && txt[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [h, ...rest] = rows;
  return rest.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i] ?? ''])));
}
export const inventory = parseCsv(read('migration/data/url-inventory.csv'));
export const migrate = inventory.filter((r) => r.action.startsWith('MIGRATE'));
export const pending = inventory.filter((r) => r.action.startsWith('CONFIRM'));

/** Every built HTML page (excluding Astro's redirect stubs) as [urlPath, html]. */
export function builtPages(): [string, string][] {
  const out: [string, string][] = [];
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) { if (!['_astro', 'wp-content', 'Downloads', 'White-papers'].includes(e.name)) walk(f); }
      else if (e.name === 'index.html') {
        const html = read(f);
        if (!html.includes('http-equiv="refresh"')) out.push(['/' + path.relative(DIST, dir).split(path.sep).join('/') + (dir === DIST ? '' : '/'), html]);
      }
    }
  };
  walk(DIST);
  return out.map(([p, h]) => [p.replace(/^\/\/$/, '/'), h]);
}

/** Does a root-relative URL resolve to a built file? */
export function exists(url: string) {
  const p = decodeURIComponent(url.split(/[?#]/)[0]);
  const f = path.join(DIST, p);
  return fs.existsSync(p.endsWith('/') ? path.join(f, 'index.html') : f) || fs.existsSync(path.join(f, 'index.xml'));
}
