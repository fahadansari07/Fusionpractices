import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { isNoindex } from './src/lib/noindex.mjs';

export default defineConfig({
  site: 'https://fusionpractices.com',
  trailingSlash: 'always',
  server: { port: 4480 },
  build: { format: 'directory' },
  // Confirmed 301s from migration/data/redirects-proposed.csv. Astro writes meta-refresh pages for them; real 301s,
  // `/contact` without a slash and the Yoast sitemap names (/sitemap_index.xml etc.) come from Cloudflare Pages'
  // public/_redirects (source list: migration/redirects-host.csv). The CONFIRM rows are added once the owner decides (migration/OUTSTANDING.md).
  redirects: {
    '/contact/': '/contact-us/',
    '/oracle-cloud-epm/': '/oracle-cloud-epm-implementation/',
    '/blog/': '/blogs/',
    '/pre-awards/': 'https://grantsnow.co.uk/',
  },
  vite: { server: { strictPort: true } },
  integrations: [sitemap({ filter: (url) => !isNoindex(new URL(url).pathname) })],
});
