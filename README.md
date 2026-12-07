# Fusion Practices – Astro

Astro rebuild of https://fusionpractices.com/ (WordPress + Divi). Content and layout are captured from the live site with Playwright.

## Run

```sh
npm install
npm run dev        # http://localhost:4480/
npm run build      # static site in dist/
```

## Refresh content from the live site

```sh
npm run import                                   # pages, posts, blog categories and images (about 25 minutes)
node scripts/import.mjs /about-us/ /azure/       # selected URLs only (in Git Bash, prefix with MSYS_NO_PATHCONV=1)
```

`scripts/import.mjs` lists every published page and post from the WordPress REST API, renders each in Chromium, and converts the Divi markup to clean HTML. It keeps section backgrounds, column widths, heading colours and buttons. Each URL is saved as a JSON file in `src/data/pages/`. `scripts/categories.mjs` saves the blog category tree, and `scripts/assets.mjs` downloads every referenced image into `public/wp-content/uploads/` under its original path.

## Structure

- `src/pages/[...slug].astro` builds one route for each imported page, at the same path as on the live site.
- `src/layouts/Base.astro` holds the SEO meta, canonical URL, Open Graph tags and JSON-LD (Organization, WebSite, WebPage or BlogPosting).
- `src/components/Header.astro` and `Footer.astro` are the menu and footer. Their links are in `src/data/nav.ts`.
- `src/pages/blog/category/[...slug].astro` builds the blog category archives.
- `src/lib/noindex.mjs` lists the test, draft and duplicate pages. They are still built, but marked `noindex` and left out of the sitemap.

## Tests

```sh
npm run build && npm test        # Playwright suites in tests/ against `astro preview` (http://localhost:4480)
npm run check                    # astro check (TypeScript)
node migration/scripts/visual-report.mjs   # WP vs Astro screenshots → migration/visual-report/index.html
```

`tests/parity.spec.ts` needs the read-only WordPress capture first: `node migration/scripts/capture-wp.mjs`.

## Migration status

See `migration/ASTRO_STATUS.md` (what was built and test results) and `migration/OUTSTANDING.md` (owner decisions, missing assets).
Third-party tags (GTM, GA4, SalesIQ) are in `src/config/site.ts` and load only after cookie consent.
