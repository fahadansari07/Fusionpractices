// Shared access to the imported pages/posts and the blog card markup.
export type Rec = {
  path: string; type: 'page' | 'post'; wpTitle: string; date: string; modified: string; categories: string[];
  html: string; title: string; description: string; ogImage: string; h1: string;
};

import { excluded } from './noindex.mjs';
import categories from '../data/categories.json';

// Items awaiting an owner decision (password-protected, test, duplicate) are not built.
export const records = Object.values(import.meta.glob<Rec>('../data/pages/*.json', { eager: true, import: 'default' }))
  .filter((r) => !excluded.has(r.path));
export const posts = records.filter((r) => r.type === 'post').sort((a, b) => b.date.localeCompare(a.date));

export const decode = (s: string) =>
  s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&').replace(/&quot;/g, '"')
    .replace(/&#039;|&rsquo;|&lsquo;/g, "'").replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Images are served from public/wp-content/ (downloaded by scripts/assets.mjs). Internal links become
// root-relative, and the two dead WP targets (Audit §10) point at their working pages.
export const local = (s: string) => s
  .replaceAll('https://fusionpractices.com/wp-content/', '/wp-content/')
  .replace(/href="https?:\/\/(?:www\.)?fusionpractices\.com\//g, 'href="/')
  .replace(/href="\/contact(?:-us)?\/?"/g, 'href="/contact-us/"')
  .replace(/href="\/oracle-cloud-epm\/"/g, 'href="/oracle-cloud-epm-implementation/"');
// Card meta: date and first category only (UI/UX §9.3; the full list stays in data-cats for filtering).
const fmt = (d: string) => new Date(`${d}Z`).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const card = (p: Rec) =>
  `<article class="card" data-cats="${esc(p.categories.map(decode).join('|'))}">${p.ogImage ? `<a href="${p.path}" tabindex="-1" aria-hidden="true"><img src="${esc(local(p.ogImage))}" alt="" loading="lazy" width="400" height="225"></a>` : ''}<div class="body"><p class="meta"><time datetime="${p.date}">${fmt(p.date)}</time>${p.categories[0] ? ` | ${esc(decode(p.categories[0]))}` : ''}</p><h3><a href="${p.path}">${esc(decode(p.wpTitle))}</a></h3><p>${esc(p.description)}</p></div></article>`;

// Three posts sharing the most categories with this one, newest first (falls back to the latest posts).
export const related = (p: Rec) => posts
  .filter((x) => x.path !== p.path)
  .map((x) => ({ x, n: x.categories.filter((c) => p.categories.includes(c)).length }))
  .sort((a, b) => b.n - a.n || b.x.date.localeCompare(a.x.date))
  .slice(0, 3).map(({ x }) => x);

// Posts in a category archive; a parent category also lists its sub-categories' posts, as on WordPress.
export const postsIn = (path: string) => {
  const names = new Set(categories.filter((c) => c.path.startsWith(path)).map((c) => c.name));
  return posts.filter((p) => p.categories.some((c) => names.has(c)));
};
