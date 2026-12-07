import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { posts, decode } from '../../lib/content';

// Latest 20 posts, like the WordPress /feed/. Hosts must serve feed/index.xml for /feed/ (see migration/OUTSTANDING.md).
export const GET = (context: APIContext) =>
  rss({
    title: 'Fusion Practices',
    description: 'Oracle Cloud ERP, HCM and EPM insights from Fusion Practices',
    site: context.site!,
    trailingSlash: true,
    items: posts.slice(0, 20).map((p) => ({
      title: decode(p.wpTitle).trim(),
      link: p.path,
      pubDate: new Date(`${p.date}Z`),
      description: p.description,
      categories: p.categories.map(decode),
    })),
  });
