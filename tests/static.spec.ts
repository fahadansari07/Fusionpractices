// Suites 1, 3, 4 and 9: URL parity, links/assets, SEO — checked over HTTP (status codes) and the built files.
import { test, expect } from '@playwright/test';
import { migrate, pending, builtPages, exists, read } from './helpers';

const pages = builtPages();

test.describe('1 URL parity', () => {
  test('every MIGRATE* page, post, category and tag returns 200 at its WP path', async ({ request }) => {
    const failed: string[] = [];
    for (const r of migrate) {
      const res = await request.get(r.path, { maxRedirects: 0 });
      if (res.status() !== 200) failed.push(`${res.status()} ${r.path}`);
    }
    expect(failed).toEqual([]);
    expect(migrate.length).toBe(402);
  });

  test('items awaiting an owner decision (CONFIRM*) are not built', async ({ request }) => {
    const built: string[] = [];
    for (const r of pending) if ((await request.get(r.path, { maxRedirects: 0 })).status() === 200) built.push(r.path);
    expect(built).toEqual([]);
  });

  // `astro preview` serves redirects as meta-refresh pages; real 301s come from the host's redirect file.
  for (const [from, to] of [['/blog/', '/blogs/'], ['/contact/', '/contact-us/'], ['/oracle-cloud-epm/', '/oracle-cloud-epm-implementation/'], ['/pre-awards/', 'https://grantsnow.co.uk/']]) {
    test(`redirect ${from} → ${to}`, () => {
      expect(read(`dist${from}index.html`)).toContain(`url=${to}`);
    });
  }
});

test('Cloudflare _redirects has a real 301 for every host redirect', () => {
  const rules = read('dist/_redirects').split(/\r?\n/).filter((l) => l && !l.startsWith('#')).map((l) => l.trim().split(/\s+/).join(' '));
  for (const row of read('migration/redirects-host.csv').trim().split(/\r?\n/).slice(1)) {
    const [from, to, status] = row.split(',');
    expect(rules).toContain(`${from} ${to} ${status}`);
  }
});

test.describe('3 Links and assets', () => {
  test('no internal link, image or PDF in the built HTML points at a missing file', () => {
    const missing = new Map<string, string>();
    for (const [p, html] of pages) {
      for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"/][^"]*|\/)"/g)) if (!exists(url)) missing.set(url, p);
      for (const [, url] of html.matchAll(/url\(['"]?(\/[^'")]+)/g)) if (!exists(url)) missing.set(url, p);
    }
    expect([...missing].map(([u, p]) => `${u}  (on ${p})`)).toEqual([]);
  });

  test('no absolute fusionpractices.com/wp- references, no links to /contact/ or /oracle-cloud-epm/', () => {
    const bad: string[] = [];
    for (const [p, html] of pages) {
      const main = html.slice(html.indexOf('<main'));
      if (/(?:href|src)="https?:\/\/(?:www\.)?fusionpractices\.com\/wp-/.test(main)) bad.push(`absolute wp- ref on ${p}`);
      if (/href="\/contact\/?"|href="\/oracle-cloud-epm\/"/.test(html)) bad.push(`dead link on ${p}`);
    }
    expect(bad).toEqual([]);
  });
});

test.describe('4 SEO', () => {
  const byPath = new Map(migrate.map((r) => [r.path, r]));
  test('one H1, title, canonical and OG tags on every page; description where WP had one', () => {
    const bad: string[] = [];
    for (const [p, html] of pages) {
      if (p === '/404.html') continue;
      const h1 = (html.match(/<h1[\s>]/g) || []).length;
      if (h1 !== 1) bad.push(`${p}: ${h1} H1`);
      if (!/<title>[^<]+<\/title>/.test(html)) bad.push(`${p}: no title`);
      if (!html.includes(`<link rel="canonical" href="https://fusionpractices.com${p}"`)) bad.push(`${p}: canonical`);
      for (const og of ['og:title', 'og:url', 'og:image', 'og:type', 'og:site_name']) if (!html.includes(`property="${og}"`)) bad.push(`${p}: ${og}`);
      const inv = byPath.get(p);
      if (inv?.meta_description && !html.includes('<meta name="description"')) bad.push(`${p}: description`);
      if (inv && (inv.robots_index === 'noindex') !== html.includes('content="noindex')) bad.push(`${p}: robots`);
      for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) {
        try { JSON.parse(json); } catch { bad.push(`${p}: invalid JSON-LD`); }
      }
    }
    expect(bad).toEqual([]);
  });

  test('sitemap lists exactly the indexable MIGRATE URLs', () => {
    const locs = new Set([...read('dist/sitemap-0.xml').matchAll(/<loc>https:\/\/fusionpractices\.com([^<]+)<\/loc>/g)].map((m) => m[1]));
    const want = new Set(migrate.filter((r) => r.robots_index !== 'noindex').map((r) => r.path));
    expect([...want].filter((u) => !locs.has(u))).toEqual([]);
    expect([...locs].filter((u) => !want.has(u))).toEqual([]);
  });

  test('robots.txt allows crawling and points at the sitemap', () => {
    const robots = read('dist/robots.txt');
    expect(robots).toContain('Allow: /');
    expect(robots).not.toMatch(/Disallow: \/\s*$/m);
    expect(robots).toContain('Sitemap: https://fusionpractices.com/sitemap-index.xml');
  });

  test('RSS feed has the latest 20 posts', () => {
    const xml = read('dist/feed/index.xml');
    expect(xml).toMatch(/^<\?xml/);
    expect((xml.match(/<item>/g) || []).length).toBe(20);
    expect(xml).toContain('<link>https://fusionpractices.com/blog/');
  });
});
