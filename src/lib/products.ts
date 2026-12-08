// The ten products as published on /products-and-accelerators/ (one section per product, keyed by its anchor id).
// The home product showcase and the header mega menu read this, so their copy always matches that page.
import { records, local } from './content';

export type Product = { id: string; name: string; tagline: string; bullets: string[]; image?: string; href: string };

const strip = (s = '') => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const page = records.find((r) => r.path === '/products-and-accelerators/');

export const products: Product[] = (page ? local(page.html).split('<section').slice(1) : []).flatMap((s) => {
  const id = s.match(/^[^>]*\sid="([^"]+)"/)?.[1];
  const name = strip(s.match(/<h3[^>]*>([\s\S]*?)<\/h3>/)?.[1]);
  if (!id || !name) return [];
  return [{
    id, name,
    tagline: strip(s.match(/<i>([\s\S]*?)<\/i>/)?.[1]),
    bullets: [...s.matchAll(/<li>\s*<div>([\s\S]*?)<\/div>/g)].map((m) => strip(m[1])),
    image: s.match(/class="m image"[\s\S]*?<img[^>]*src="([^"]+)"/)?.[1],
    href: `/products-and-accelerators/#${id}`,
  }];
});
