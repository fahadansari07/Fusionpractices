# Claude Code Prompt – Complete the Fusion Practices WordPress → Astro Migration

You are working in the **existing Astro project** for the Fusion Practices website, on the local machine. Your job is to finish rebuilding https://fusionpractices.com/ (WordPress + Divi) as a **standalone static Astro site** that reproduces all of its content, URLs, design, functionality and SEO.

An audit has already been done. Its outputs are in a folder called `migration/` (copy this whole pack into the project root as `migration/` if it isn't there yet). Read these before you start:

- `migration/FUSION_PRACTICES_WEBSITE_AUDIT.md` – the full audit (sections referenced below as "Audit §n")
- `migration/data/url-inventory.csv` – **the source of truth for which URLs must exist** (450 rows: pages, posts, categories, tags, with SEO fields and an `action` column)
- `migration/data/navigation.json` – header menu tree and footer links
- `migration/data/redirects-proposed.csv` – 301s to configure
- `migration/data/assets-images.txt`, `migration/data/assets-pdfs.txt` – every media path to copy
- `migration/data/wp-metadata.json` – full Yoast/SEO metadata per post/page
- `migration/content/blog/*.md` – all 109 blog posts, already converted to Markdown with frontmatter
- `migration/content/pages-html/*.html` – cleaned WordPress page HTML (reference only; some contain Divi shortcode residue)
- `migration/scripts/wp-export.mjs` – read-only REST re-export + asset downloader
- `migration/scripts/capture-wp.mjs` – read-only Playwright capture of every live WP page (screenshots + rendered HTML)

---

## Ground rules (non-negotiable)

1. **Do not touch the live WordPress site.** Read-only GET requests only. Never submit a form on fusionpractices.com, never log in, never click "Accept" on its cookie banner in automation.
2. **Do not deploy or publish anything.** Work locally; commit only if the user asks, on a branch.
3. **Do not discard existing Astro work.** Inspect first, reuse what is right, modify what is close, add what is missing. Do not create a new project. Do not delete working files; if something must be replaced, say why in your report.
4. **No invented content.** Use only text, images, links and data from the WordPress site / this pack. No placeholder copy, no stock or AI-generated images. If something is missing, list it in `migration/OUTSTANDING.md`.
5. **Identical URLs** with trailing slashes. Any URL that cannot be kept gets a 301 recorded in the redirects file.
6. **No WordPress runtime dependency.** Content lives in the repo; WordPress is only a reference during the build.
7. **Do not hard-code analytics / tag IDs from memory.** Copy them from the live site's `<head>` or ask the user; keep them in one config file / env variable.
8. **Never claim a test passed unless you ran it.** Report exactly what you ran and the result.
9. Items marked "CONFIRM" in `url-inventory.csv` and the list in Audit §9 need the user's decision – ask once, in a single consolidated question, and carry on with everything else meanwhile.

---

## Phase 0 – Understand the existing Astro project (do this first, change nothing)

The audit could **not** see the Astro project, so you must assess it.

1. Inspect: folder structure, `astro.config.*`, `package.json` (Astro version, integrations, scripts), `tsconfig`, `src/pages`, `src/layouts`, `src/components`, `src/content` + collection config (`src/content.config.ts` or `src/content/config.ts`), styles (global CSS, Tailwind or not, CSS variables), client JS, `public/` assets and fonts, SEO handling, any existing blog implementation and routing, redirects, sitemap/RSS integrations.
2. Run `npm install` (if needed) and `npm run build`; note errors/warnings. Start `npm run dev` and note the local URL.
3. Write `migration/ASTRO_STATUS.md` containing:
   - Architecture summary (how pages/layouts/components/content are organised).
   - A table of every `MIGRATE`, `MIGRATE-NOINDEX` and `CONFIRM` URL from `url-inventory.csv` with status: **Done / Partial / Missing**, comparing against the live page.
   - Existing components → which WordPress template (Audit §6) they correspond to, and whether they are correct, need changes, or are missing.
   - Completed the gap table from Audit §13 (fill the "Existing Astro website" and "Required action" columns).
   - Design inconsistencies versus Audit §7, technical issues, build errors.
4. Then proceed. Keep the existing architecture unless it blocks a requirement; if you change structure, explain why in `ASTRO_STATUS.md`.

## Phase 1 – Reference material and assets

1. Copy the pack into `migration/` (if not already).
2. Run `node migration/scripts/wp-export.mjs --assets` → downloads all 1,021 images and 18 PDFs into `public/` **with their original paths** (`public/wp-content/uploads/...`, `public/White-papers/...`, `public/Downloads/...`). Review `migration/data/assets-download-report.csv`; list failures in `OUTSTANDING.md` (the CloudTestMate whitepaper PDF is already 404 on WP).
   - Keeping `/wp-content/uploads/...` paths is deliberate: 1,000+ content references and image-search URLs stay valid. You may additionally optimise via `astro:assets`, but the original public URLs must keep resolving.
3. Run `node migration/scripts/wp-export.mjs --content` → raw REST JSON in `migration/wp-raw/`. Use it to check posts that contain code blocks (OIC, BIP, JWT, Power Apps, SFTP, sub-ledger accounting posts) and fix any whitespace/formatting lost in the Markdown conversion.
4. Install Playwright if absent (`npm i -D playwright @playwright/test`) and run `node migration/scripts/capture-wp.mjs` → for every WP URL: `desktop.png`, `mobile.png`, rendered `main.html`, `info.json` (outline, links, images, forms, iframes, console errors). **The rendered `main.html` is the content reference for pages** (it reflects what visitors see; the REST HTML for 13 Divi pages contains shortcode residue). This also captures pop-up 8094 if visible – inspect the post captures and record its content.

## Phase 2 – Design system and global layout

Implement or align with these tokens (Audit §7) as CSS custom properties (or the project's existing token system):

```
--fp-navy: #1B2750;        /* dropdowns, headings, meta tiles */
--fp-footer: #09122B;      /* footer */
--fp-footer-bottom: #0A1330;
--fp-hero-overlay: rgba(0, 13, 71, .55);
--fp-gold: #E09900;        /* accents, active filter, bullets */
--fp-yellow: #FFCC00;      /* header Contact button */
--fp-link: #2EA3F2;
--fp-text: #666666;  --fp-heading: #333333;  --fp-dark: #212529;
--fp-bg-soft: #F3F5F7;  --fp-bg-tint: rgba(0, 69, 122, .06);
--fp-radius-btn: 8px;  --fp-container: 1200px;  --fp-header-h: 90px;
```

- **Font:** Poppins 300/400/400i/500/600/700, self-hosted (`@fontsource/poppins`). Body 14px/500/1.7, `#666`. Section H2 ≈48px/700 navy; card H3 18px/700 `#333`; slider titles 32px/600 white.
- **Breakpoints:** 980px, 767px, 479px (match Divi).
- **Header** (`Header.astro`): fixed; transparent with white logo/links over the hero, white background + shadow + dark links after scrolling; logo with Oracle/Microsoft partner lock-up (white `/wp-content/uploads/2026/07/FP_logo_W.png`, use the dark logo variant for the scrolled state – find it in the captures). Menu built **from `navigation.json`** (3 levels, navy dropdown panels, chevrons, hover + keyboard focus). Yellow "Contact" button → `/contact-us/`.
- **Mobile menu:** hamburger < 981px, each parent item has its own expand/collapse toggle; accessible (`aria-expanded`, focus trap optional, Esc closes).
- **Footer** (`Footer.astro`): exactly the three columns in Audit §4.2 with these fixes: "Oracle EPM Cloud Transformation" → `/oracle-cloud-epm-implementation/`; "IF35 Regulation" → "IR35 Regulation"; LinkedIn → the public company page URL (ask the user for it if not found on the site); copyright line.
- **Certification strip** component (ISO 9001/14001/27001, Net-Zero 2050, Cyber Essentials Plus, Living Wage, Modern Slavery – with their existing PDF links).
- **Base layout** with the SEO head component (Phase 6), skip link, `<main>`, consent-gated third-party loader (Phase 5).

## Phase 3 – Reusable components

Build/align these (reuse existing ones where Phase 0 found equivalents):

| Component | Behaviour |
|---|---|
| `PageHero` | Full-width photo + navy overlay, H1, optional subtitle + CTA (replaces 55 Divi fullwidth headers) |
| `HeroSlider` | 4 slides, autoplay with pause on hover/focus, dot navigation, swipe on touch, reduced-motion = no autoplay |
| `LogoCarousel` | Infinite marquee of client logos (CSS animation, pause on hover) |
| `ServiceCard` / `CardGrid` | Image, H3, bullet list, optional link; entrance fade-up on scroll (IntersectionObserver) |
| `VideoEmbed` | Vimeo/YouTube/SoundCloud, click-to-load facade (thumbnail + play button) to avoid loading players up-front |
| `StatsCounter` | Count-up when visible; parallax-style fixed background (disable on mobile/reduced motion) |
| `TestimonialSlider` | Quote, name, role, company, logo; dots |
| `PostCard` | Image, title, date, categories, excerpt |
| `CTABand` | "Get in touch with us" style band |
| `Accordion` / `Toggle` | Native `<details>` styled like Divi toggles |
| `ZohoForm` | Renders an opt-in form with the **exact** action URL, hidden inputs and field names copied from the rendered WP page (see captures `info.json → forms` and `main.html`). Never submit during testing |
| `Countdown` | For the one event page that has it |
| `Breadcrumbs` | Visual optional; JSON-LD `BreadcrumbList` always |
| `ConsentBanner` | Bottom-left banner ("Cookie Settings" / "Accept All") with the same text as WP; stores choice; gates non-essential scripts |

Vanilla TS/JS or the project's existing approach – no jQuery, no heavy slider libraries unless already used.

## Phase 4 – Pages

Build every row of `url-inventory.csv` where `type=page` and `action` is `MIGRATE` or `MIGRATE-NOINDEX`, at exactly that path (nested folders under `src/pages/`, e.g. `src/pages/case-studies/pension-insurance-corporation-pic.astro` or a collection + dynamic route). For each page:

- Use the rendered capture (`migration/wp-capture/<name>/main.html` + `desktop.png` + `mobile.png`) for **section order, headings, copy, images, buttons and link destinations**.
- Same text (fix only obvious typos already listed in the audit), same images (from `public/wp-content/...` with existing alt text), same CTA targets, same anchor IDs (e.g. `/products-and-accelerators/#cloudDmate` … `#grantsnow`, `/azure/#the-need` … `#our-clients`, whitepaper anchors `#fp-summary` etc.).
- Exactly one H1 per page, styled as the current visual heading.

Groups (full lists in Audit Appendix A):

- **Homepage `/`** – 8 sections exactly as Audit §5 (hero slider 4 slides; logo carousel; Our Services 5 cards with intro + button – point the button to `/contact-us/` per Audit §9 #5 unless the user says otherwise; Products and Accelerators video + 10-item list; stats band; testimonials 4 slides; 3 latest posts from the blog collection + "View All Posts →" `/blogs/`; certification strip). Add a single H1 (ask the user for wording if none is obvious; otherwise make "Who We Are" slide title the H1).
- **Services:** `/independent-erp-business-change-advisory/`, `/oracle-cloud-implementation/`, `/oracle-hcm-cloud-implementation/`, `/data-hub-azure-oracle/`, `/data-hub-platforms/`, `/oracle-cloud-managed-support-services/`, `/oracle-cloud-epm-implementation/`, `/automated-reconciliation/`, `/oracle-cloud-erp-automated-testing/`, `/data-migration-ebs-oracle-cloud-erp/`, `/oracle-ebs-to-erp-cloud/`, `/cloud-consultancy-services/`, `/azure/`.
- **Industries:** `/insurance-expertise/`, `/ifrs-17-testing-application/`, `/ifrs-17-think-beyond-csm/`, `/ir35-regulation-compliance/`, `/ifrs-16/`, `/higher-education-transformation/`, `/financial-services-sector-expertise/`, `/expertise-engineering-construction-industry/`.
- **Products:** `/products-and-accelerators/`, `/clouddmate-ai-data-migration/`, `/fusion-practices-cloudtestmate/`, `/oracle-cloud-chatbot-oda-hcm-erp/`, `/ormb/`.
- **Insights hubs & children:** `/insights/` + 7 children; `/case-studies/` + 16; `/whitepapers/` + 3; `/learning-videos/` + 5; `/news-room/` + 3; `/podcast/`; `/infographics/`; `/blogs/oracle-cloud-managed-support-what-we-cover/`.
- **Company:** `/about-us/`, `/careers/` + 5 job pages, `/customers/`, `/awards/`, `/contact-us/`.
- **Events/webinars/landing:** `/oracle-ai-webinar/`, `/oracle-cloud-chatbot-oda-hcm-erp-webinar/`, `/finance-transformation-webinar/`, `/ifrs-17-webinar-with-oracle/`, `/hr-what-good-looks-like-workshop/`, `/erp-mastermind-forum/`, `/oracle-erp-mastermind-forum/`, `/oracle-cloud-erp-forum/`, `/upcoming-events/`, `/london-office-opening-get-together/`, `/bpn-healthnow-release/`, `/oracle-partner-release/`, `/fusion-practices-launches-new-oracle-hcm-cloud/`, `/form-fill/`.
- **Noindex pages (keep `noindex`):** `/event-flyer-commercial-sector-2026/`, `/event-flyer-public-sector-2026/`, `/thank-you-ifrs-transition/`, `/thank-you-oracle-cloud-implementation/`.
- **Legal:** `/privacy-policy/`, `/cookie-policy/`, `/terms-of-website-use/`, `/acceptable-use-policy/`.
- **Redirect only:** `/pre-awards/` → `https://grantsnow.co.uk/` (301).
- **Awaiting decision (CONFIRM / CONFIRM-EXCLUDE):** do not build until the user answers; configure the proposed 301s from `redirects-proposed.csv` once confirmed.

If the user prefers, long text pages (legal, case studies, news, jobs) can be content-collection entries rendered by one layout – but their URLs must not change.

## Phase 5 – Blog, archives, forms, third parties

### Blog collection
- Define a `blog` collection (Astro 5 `glob()` loader or the project's existing setup) using `migration/content/blog/*.md` copied to `src/content/blog/`. Schema (match frontmatter):

```ts
z.object({
  title: z.string(), slug: z.string(),
  pubDate: z.coerce.date(), updatedDate: z.coerce.date().optional(),
  author: z.string().default('Fusion Practices'),
  categories: z.array(z.string()), tags: z.array(z.string()),
  heroImage: z.string().optional(),            // public path, e.g. /wp-content/uploads/...
  seoTitle: z.string().optional(), description: z.string().optional(),
  canonical: z.string(), draft: z.boolean().default(false), wpUrl: z.string(),
})
```
- Route: `src/pages/blog/[slug].astro` → `/blog/<slug>/` (exclude `draft: true` unless the user publishes them). Use `slug` from frontmatter, never derive it from the title.
- Post template (Audit §6): hero with title over image; 4 meta tiles (author → show "Fusion Practices" where WP shows "admin"; date "Apr 16, 2025" format; categories as links; drop the "Comments (0)" tile since comments are not migrated, or keep it static if the user wants exact parity); content with prose styling (tables, images, figure captions, code blocks with horizontal scroll); "Get in touch with us" CTA; "Related Posts" – 3 posts sharing a category (fallback latest); share links (LinkedIn, X, Facebook, email – plain URLs, no SDKs).
- Replace leftover absolute `https://fusionpractices.com/` / `https://www.fusionpractices.com/` internal links in content with root-relative paths. Replace `/contact/` with `/contact-us/` and `/oracle-cloud-epm/` with `/oracle-cloud-epm-implementation/`.
- `/blogs/` listing: hero "BLOGS", filter tabs "All" (default) / "For Business Users" (`blogs-business-users`) / "Knowledge Articles" (`knowledge-articles`), 3-column cards; must show posts on first load (WP bug). Paginate at 12 per page (`/blogs/page/2/` …) or show all with client filtering – keep it crawlable.
- Category archives at the exact WP paths, including hierarchy, e.g. `/blog/category/blogs/cloud-transformation/`, `/blog/category/blogs-business-users/` (paths are in `url-inventory.csv`, type=category). Only categories with posts.
- Tag archives at `/blog/tag/<slug>/` for the 180 tags with posts.
- RSS at `/feed/` via `@astrojs/rss` (latest 20 posts).
- No `/blog/` index exists on WP: 301 `/blog/` → `/blogs/`.

### Forms
- Zoho Campaigns forms (≈22 pages, Audit §8): reproduce with `ZohoForm`, copying action URL, hidden fields and field names from the captured rendered HTML. Keep the reCAPTCHA/Zoho scripts they need. Test **rendering and client-side validation only**.
- Careers Ninja Forms (4 pages): wait for the user's decision (Audit §9 #4). Until then render the role content and a "Apply by email" link only if an address is shown on the WP page; otherwise leave a clearly marked TODO in `OUTSTANDING.md` (not on the page).
- Password-protected items (Audit §9 #3): ask; default to `draft: true` (not built).

### Third-party scripts
- Central `src/config/site.ts` (or existing equivalent) for: site URL, social URLs, tag IDs (filled from the live site's head or by the user – never guessed).
- Load GTM/GA4, Clarity, SalesIQ chat, and any other trackers the user keeps **only after consent** via the `ConsentBanner`. Do not carry over the malformed tracker tag noted in Audit §8. Popup 8094: reproduce only once its content is known (from captures/user).

## Phase 6 – SEO

- `Seo.astro` in the base layout, fed per page from frontmatter / page props, with values from `url-inventory.csv`/`wp-metadata.json`: `<title>` = `seo_title`; meta description; canonical (`https://fusionpractices.com` + path, trailing slash); robots (`noindex` where the inventory says so); OG (`og:type` website|article, title, description, url, image – default `/wp-content/uploads/2023/01/FP_Logo_MS_O_blk.png`, `og:site_name` "Fusion Practices", `og:locale` en_US, `article:published_time` / `modified_time` for posts); Twitter `summary_large_image`.
- JSON-LD: `Organization` (name, url, logo, sameAs socials), `WebSite`, `WebPage`, `BreadcrumbList`; posts add `Article`/`BlogPosting` with author, dates, image.
- `astro.config`: `site: 'https://fusionpractices.com'`, `trailingSlash: 'always'`, `build.format: 'directory'`; `@astrojs/sitemap` excluding noindex/draft URLs; `public/robots.txt` pointing to the new sitemap.
- Redirects: generate from `redirects-proposed.csv` (confirmed rows) + legacy sitemap names (`/sitemap_index.xml`, `/post-sitemap.xml`, `/page-sitemap.xml`, `/category-sitemap.xml`, `/post_tag-sitemap.xml` → `/sitemap-index.xml`). Use Astro `redirects` config for internal ones and **also** emit the host-specific file once the user names the host (Audit §9 #10).
- Favicons/apple-touch icons from the existing WP icon files.
- Image `alt` text preserved from WP; add meaningful alt where WP had none only if the image's meaning is clear from context – otherwise `alt=""` for decorative.

## Phase 7 – Testing with Playwright (actually run these)

Create `tests/` with `@playwright/test`, run against `npm run build && npm run preview` (state the URL used):

1. **URL parity** – read `url-inventory.csv`; every `MIGRATE*` page/post and every category/tag with posts returns 200 at the same path; every redirect returns 301 to the expected target; `CONFIRM-EXCLUDE` rows follow the user's decision.
2. **Content parity** – per page, compare H1/H2/H3 outline and visible text length to `wp-capture/<name>/info.json`; flag pages where text differs by > 5 % or headings are missing.
3. **Links & assets** – crawl the built site: no internal 404s, no broken images/PDFs, no `fusionpractices.com/wp-` absolute references left in HTML (other than `/wp-content/uploads` paths served locally), no links to `/contact/` or `/oracle-cloud-epm/`.
4. **SEO** – each page has exactly one H1, a title, description (where WP had one), canonical, OG tags; sitemap includes all indexable URLs and excludes noindex/drafts; robots.txt valid; RSS valid.
5. **Navigation & interactions** – desktop dropdowns (hover + keyboard), mobile menu toggles at 390px, hero/testimonial sliders advance and dots work, logo carousel animates, counters count, video facades load the player on click, accordions toggle, blog filter tabs filter, consent banner gates scripts (no GTM/Clarity requests before consent).
6. **Forms** – Zoho forms render with the correct `action` and field names; validation messages appear on empty submit; **intercept and abort any request to Zoho endpoints – never send a real submission**.
7. **Responsive & visual** – screenshots at 1440, 1024, 768, 390 for the homepage, one page of each template, `/blogs/`, one post, one category archive; compare side-by-side with `wp-capture` (write a small HTML report `migration/visual-report/index.html` showing WP vs Astro images). Check no horizontal overflow (`document.documentElement.scrollWidth <= innerWidth`).
8. **Console & network** – zero console errors and zero failed requests on every page.
9. `npm run build` has no errors; run `astro check` if TypeScript is used.

## Phase 8 – Report back

Update `migration/ASTRO_STATUS.md` with: what was reused, modified, added; per-URL status table; test commands and results (pass/fail counts, failures listed); open questions; and `migration/OUTSTANDING.md` with missing assets/content and items awaiting decisions. Do not say "complete" while any `MIGRATE*` URL is missing or any test fails.

---

## Final checklist

- [ ] Phase 0 status report written before any change
- [ ] All images/PDFs downloaded to identical public paths (report reviewed)
- [ ] Design tokens, Poppins, header (transparent → solid), mega menu, mobile menu, footer (with fixes), certification strip
- [ ] Homepage: 8 sections, sliders, carousel, counters, testimonials, latest posts
- [ ] Every `MIGRATE` / `MIGRATE-NOINDEX` page at its exact URL with WP content and anchors
- [ ] 109 posts in the content collection (drafts handled per user decision), `/blogs/` listing, category + tag archives, RSS `/feed/`
- [ ] Zoho forms re-embedded; careers form decision applied
- [ ] Consent-gated third-party scripts; malformed tracker not carried over
- [ ] SEO head per page, JSON-LD, sitemap, robots, redirects (incl. legacy sitemap names, `/blog/`, `/contact/`, `/oracle-cloud-epm/`)
- [ ] Playwright suites 1–9 run, results recorded
- [ ] `ASTRO_STATUS.md` + `OUTSTANDING.md` up to date; nothing deployed
