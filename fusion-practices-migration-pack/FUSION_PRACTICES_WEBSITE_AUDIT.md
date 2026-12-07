# Fusion Practices – WordPress → Astro Website Audit

**Source site:** https://fusionpractices.com/ (WordPress, live production)
**Target:** standalone Astro site (existing project, to be completed – not replaced)
**Audit date:** 7 December 2026
**Prepared by:** Claude (Cowork), for the Fusion Practices IT team

---

## 0. How this audit was done, and what it does NOT cover

| Item | Status | Method |
|---|---|---|
| WordPress page / post / taxonomy inventory | **Verified** | Public WordPress REST API (`/wp-json/wp/v2/*`) and the Yoast sitemaps, read from a browser session on the live site |
| Full content of all 109 posts and 112 pages | **Exported** | REST API `content.rendered`, cleaned and saved in this pack |
| Rendered-page crawl (H1s, forms, embeds, images, links, redirects) | **Verified** | Same-origin fetch + DOM parse of all 221 page/post URLs plus archive samples; 160 additional internal link targets status-checked |
| Homepage section-by-section structure, typography, colours, header/footer, menus | **Verified** | Live DOM + computed styles + screenshots at desktop width |
| Blog listing (`/blogs/`) and single-post template behaviour | **Verified** | Live browser interaction (filter tabs clicked, post template inspected) |
| Mobile / tablet rendering | **Partially verified** | Breakpoints and mobile-menu code read from CSS/JS; **no visual mobile screenshots were taken** (did not resize the user's browser). `scripts/capture-wp.mjs` captures 390 px screenshots of every page – run it before building |
| Visual inspection of every internal page | **Not done individually** | Content/structure captured for all pages via DOM; only homepage, `/blogs/` and a post template were inspected visually. `capture-wp.mjs` produces full-page screenshots of every page |
| Pop-up 8094 (Popup Maker) contents | **Not captured** | Present on all blog posts and archives; its contents could not be read in this session – capture it with `capture-wp.mjs` or from WP admin |
| **Existing Astro project** | **NOT INSPECTED** | The Astro project was not reachable from this session (not in the workspace, and no computer was linked). Every "existing Astro" statement in this report is therefore **unknown**, and the implementation prompt makes Claude Code inspect the project first (Phase 0) |
| Playwright testing of the Astro build | **Not performed** | Depends on the local project – specified in the implementation prompt |
| Live forms | **Not submitted** | By design; no production data was touched |

> Nothing was changed on the live WordPress site. All requests were read-only GETs.

**Known export caveat:** content was transferred through the browser in chunks; whitespace inside a few blocks may have been normalised. For posts containing code samples (e.g. OIC, BIP, JWT, Power Apps posts) Claude Code should re-pull the raw HTML with `scripts/wp-export.mjs --content` and diff before publishing. 13 page exports still contain raw Divi shortcode residue – for pages, the **rendered** capture (`capture-wp.mjs → main.html`) is the authoritative reference, not `content/pages-html/`.

---

## 1. Headline numbers

| Metric | Count | Notes |
|---|---|---|
| WordPress pages (published) | **112** | 105 in Yoast page sitemap; 7 excluded (noindex or password-protected) |
| Blog posts (published) | **109** | 107 in Yoast post sitemap; all under `/blog/<slug>/` |
| Categories | **24** | 20 with posts (in sitemap), 4 empty |
| Tags | **205** | 180 with posts, 25 empty |
| Media library items | **1,522** | |
| Unique image URLs referenced by pages/posts | **1,021** | `data/assets-images.txt` |
| PDFs linked | **18** | `data/assets-pdfs.txt` (1 already 404 on WP) |
| Words of content | ~85,800 (posts) + ~91,200 (pages) | |
| Password-protected items | **6** | 4 posts, 2 pages (see §9) |
| Proposed pages NOT to rebuild (tests/duplicates) | **13** | owner confirmation needed (§9) |
| Broken internal links found on WP today | **3 targets / 10 references** | §10 |

### Recommended migration scope (pending owner confirmation of §9)

- **Rebuild at identical URLs:** 198 pages/posts (`MIGRATE`) + 4 noindex landing/flyer pages (`MIGRATE-NOINDEX`).
- **Decide:** 5 password-protected items (`CONFIRM`).
- **301 instead of rebuild:** 13 test/draft/duplicate pages (`CONFIRM-EXCLUDE`) + `/pre-awards/` (already redirects to grantsnow.co.uk).
- **Archives:** 20 category archives + 180 tag archives at identical URLs, `/blogs/` listing, RSS feed.

---

## 2. Platform & plugin footprint (what Astro must replace)

| WordPress component | Role on the site | Astro replacement |
|---|---|---|
| Divi 4.27.x theme + Theme Builder | All layouts; post template; header/footer | Astro layouts + components (no Divi markup) |
| Yoast SEO | Titles, meta descriptions, canonicals, OG/Twitter, JSON-LD graph, XML sitemaps | Per-page SEO component + `@astrojs/sitemap` + JSON-LD component |
| WP Rocket | Caching, lazy-load, delayed JS | Static output, native `loading="lazy"`, `astro:assets` |
| Jetpack / Site Kit | Stats, GA wiring | Analytics snippet in layout (see §8) |
| Popup Maker | Pop-up 8094 on blog posts/archives | Small Astro/JS modal (content to be captured) |
| Ninja Forms | Application form on 4 job pages (submits to WordPress) | **Needs a non-WP backend** – decision required (§9) |
| Zoho Campaigns opt-in forms | ~20 lead/whitepaper/webinar forms (submit to Zoho, not WP) | Re-embed same Zoho form markup/action |
| Zoho SalesIQ | "Talk to an Expert" chat widget, floating avatar | Same embed script |
| CookieLawInfo (cookie banner) | Consent banner "Cookie Settings / Accept All" | Consent component or CMP script; trackers must be consent-gated |
| Super Socializer | Share buttons / social login scripts | Static share links (no SDK) |
| Filter for Divi | Client-side category filter on `/blogs/` | Astro listing with category tabs (server-rendered) |
| Wow Carousel for Divi, Supreme Modules | Logo carousel, extra modules | Lightweight carousel component |
| Sticky menu plugin | Fixed header | CSS `position: sticky/fixed` |
| Wordfence, Really Simple Security, Code Snippets, Broken Link Checker, All-in-One WP Migration, Zoho Flow | Admin/security tooling | Not needed on a static site |

---

## 3. URL structure (preserve exactly)

| Content | Pattern | Example | Notes |
|---|---|---|---|
| Homepage | `/` | | |
| Pages | `/<slug>/`, nested `/<parent>/<slug>/` | `/case-studies/pension-insurance-corporation-pic/` | Trailing slash everywhere |
| Posts | `/blog/<slug>/` | `/blog/oracle-global-payroll-25c-updates/` | `/blog/` itself returns **404** today |
| Blog listing | `/blogs/` | | A *page* (not the WP posts index) |
| Long-form page under blogs | `/blogs/oracle-cloud-managed-support-what-we-cover/` | | Page, not post |
| Category archive | `/blog/category/<parent>/<child>/` or `/blog/category/<slug>/` | `/blog/category/blogs/cloud-transformation/` | Hierarchical; parent `blogs` |
| Tag archive | `/blog/tag/<slug>/` | `/blog/tag/oracle-cloud/` | |
| Archive pagination | `/blogs/page/2/` style (WP default) | | Many posts render `…/page/2/` links that redirect back to the post – drop them |
| Static PDFs | `/White-papers/*.pdf`, `/Downloads/*.pdf`, `/wp-content/uploads/...pdf` | | Folders outside WordPress – must be copied to `public/` with identical paths |
| Media | `/wp-content/uploads/YYYY/MM/*` | | Keeping this path in `public/` avoids rewriting 1,000+ references and keeps image search rankings |
| Feed | `/feed/` | | Recreate with `@astrojs/rss` |
| Sitemaps | `/sitemap_index.xml`, `/post-sitemap.xml`, `/page-sitemap.xml`, `/category-sitemap.xml`, `/post_tag-sitemap.xml` | | Astro will emit `/sitemap-index.xml`; add 301s from the Yoast names (§11) |
| robots.txt | Disallows `/wp-admin/`, `/wp-includes/`; allows `/pdf/`; points at `sitemap_index.xml` | | Rewrite for Astro |
| Author / date archives | `/author/admin/`, `/2022/` | | 404 today – do not create |
| www host | 6 internal links use `https://www.fusionpractices.com/...` | | Normalise to apex in content |

---

## 4. Navigation

### 4.1 Header (fixed, transparent over hero → solid white on scroll; 90 px tall at desktop)

Logo (white version `/wp-content/uploads/2026/07/FP_logo_W.png`, 244×36; dark variant used on white header) with Oracle Partner + Microsoft Solutions Partner lock-up. Menu, left → right:

- **Services** (`#`)
  - Independent ERP Business Change Advisory → `/independent-erp-business-change-advisory/`
  - ERP Cloud Implementation → `/oracle-cloud-implementation/`
    - HCM Cloud Implementation → `/oracle-hcm-cloud-implementation/`
  - Oracle Data Hub Cloud Service → `/data-hub-azure-oracle/`
  - Managed Support Services → `/oracle-cloud-managed-support-services/`
  - Oracle EPM Cloud Transformation → `/oracle-cloud-epm-implementation/`
    - Automated Reconciliation → `/automated-reconciliation/`
- **Industry Solutions** (`#`)
  - Expertise in Insurance (`#`)
    - Insurance → `/insurance-expertise/` · IFRS 17 Testing → `/ifrs-17-testing-application/` · IFRS 17 Transition → `/ifrs-17-think-beyond-csm/` · IR35 Regulation → `/ir35-regulation-compliance/` · Transition from IAS 17 to IFRS 16 → `/ifrs-16/`
  - Expertise in Education (`#`)
    - Higher Education → `/higher-education-transformation/` · Grants Now → `https://grantsnow.co.uk/`
  - Expertise in Financial Services Sector → `/financial-services-sector-expertise/`
- **Products and Accelerators** → `/products-and-accelerators/`
  - CloudDMate `#cloudDmate` · Cloud Test Mate `#cloudtestmate` · Cloud Report Mate `#cloudreportmate` · Fusion IQ `#fusioniq` · Fusion Change Intelligence `#fusionchangeintelligence` · Fusion Align `#fusionalign` · Fusion DayOne `#fusiondayone` · Impact IQ `#impactiq` · Fusion Horizon `#fusionhorizon` · GrantsNow `#grantsnow` (all anchors on `/products-and-accelerators/` – anchor IDs must exist on the Astro page, note the mixed-case `cloudDmate`)
- **Azure** → `/azure/`
  - The Need `#the-need` · Why Now? `#why-now` · Our Solution `#our-solution` · Our Approach `#our-approach` · Our Accelerators `#our-accelerators` · Our Clients `#our-clients`
- **Insights** (`#`)
  - Blogs `/blogs/` · Case Studies `/case-studies/` · Podcast `/podcast/` · White papers `/whitepapers/` · Learning Videos `/learning-videos/` · FinovaAI Webinar `/oracle-cloud-chatbot-oda-hcm-erp-webinar/`
- **Discover FP** (`#`)
  - About Us `/about-us/` · Join Our Team `/careers/` · Customers `/customers/` · Awards `/awards/` · News Room `/news-room/`
- **Contact** (yellow button) → `/contact-us/`

Dropdowns: navy panel (`#1B2750`), white 14 px/600 links, 6 px 20 px padding, subtle shadow; third level flies out. Hover opens; chevron icons on parents.
Mobile (< 981 px): Divi hamburger; custom script adds a toggle to each parent item so sub-menus expand/collapse on tap (`li.dt-open`, `ul.sub-menu.visible`). Reproduce as an accessible disclosure menu.

Machine-readable copy: `data/navigation.json`.

### 4.2 Footer (navy `#09122B`, bottom bar `#0A1330`)

Three columns + social + copyright:

- **Service Offerings:** Independent ERP Business Change Advisory · ERP Cloud Implementation · Oracle and Microsoft Data Hub Platform (`/data-hub-azure-oracle/`) · Managed Support Services · Oracle EPM Cloud Transformation (**links to `/oracle-cloud-epm/` – 404**) · Automated Testing (`/oracle-cloud-erp-automated-testing/`) · Data Migration (`/data-migration-ebs-oracle-cloud-erp/`)
- **Industry Solutions:** IFRS17 Transition · IFRS 17 Testing · "IF35 Regulation" (**typo for IR35**) · Transition From IAS 17 to IFRS 16 · GrantsNow (external)
- **FUSION PRACTICES:** About Us · Privacy Policy · Cookie Policy · Terms of Use (`/terms-of-website-use/`) · Acceptable Use Policy
- **Social:** LinkedIn (**current URL points at the company's LinkedIn *admin* page – use the public company page URL**), YouTube `@fusionpractices`, Twitter/X `FusionPractices`, Instagram `fusionpractices`
- Copyright: "Copyright © Fusion Practices LTD"

Above the footer on the homepage: certification strip – ISO 9001:2015, ISO 14001:2015, ISO 27001:2013, Net-Zero Emission by 2050, Cyber Essentials Plus, Living Wage Employer, Modern Slavery Act Statement (the latter three link to PDFs under `/wp-content/uploads/2026/10/`).

---

## 5. Homepage (section by section, verified on the live site)

| # | Section | Content (verbatim headings) | Components / behaviour |
|---|---|---|---|
| 1 | Hero slider (full-width, navy overlay on photo background) | 4 slides: "Who We Are" (+ "A leading Oracle Cloud consultancy and implementation partner specialising in cloud transformation…", "Trusted by Leading Organisations Worldwide", **Get in touch** → `/contact-us/`); "Transforming Enterprises with AI-Powered Cloud Solutions" (**Get in touch**); "AI-Powered Data Migration for Oracle Cloud" (**Know More** → `/data-migration-ebs-oracle-cloud-erp/`); "Automated Oracle Patch Testing with CloudTestMate" (**Know More** → `/oracle-cloud-erp-automated-testing/`) | Auto-rotating slider with dot pagination; ghost buttons (8 px radius, white 36 % border) |
| 2 | Client logo strip | Liberty Global, Akamai, EY, Stanford University, MUFG/Financial etc. (images `/wp-content/uploads/2026/03/49.png`–`57.png` + lazy items) | Infinite horizontal carousel |
| 3 | Our Services | H2 "Our Services" + intro "Fusion Practices delivers Oracle Cloud implementation, managed support, and intelligent automation…" + **Contact Us** button (**links to `/about-us/` – likely should be `/contact-us/`**). Five cards with photo + H3 + bullets: Independent ERP Business Change Advisory; ERP Cloud Transformation; Oracle EPM Cloud Transformation; Oracle Data Hub Cloud Service; Managed Support Services | White cards, soft shadow; Divi entrance animations on cards |
| 4 | Products and Accelerators | Video thumbnail "Explore Fusion Practices" (Vimeo embed with play overlay) + H2 list with arrow icons: CloudDMate, Cloud Test Mate, Cloud Report Mate, FusionIQ, Fusion Change Intelligence, Fusion Align, Fusion DayOne, Impact IQ, Fusion Horizon, GrantsNow | Video lightbox/inline player |
| 5 | Stats (parallax navy image background) | "300 + Cloud transformation projects delivered" · "200+ Highly experienced Oracle consultants" · "4 weeks for full regression testing of Oracle Fusion ERP for a UK-based insurer" · "2 weeks to complete the data migration for a large bank" | Animated number counters on scroll; parallax bg |
| 6 | Testimonials | H2 "What our clients have to say" + 4-slide testimonial slider (logos: PIC, MUFG, Initial, Han House). Slide 1: Pension Insurance Corporation – Suzy Colins, Head of Support Services | Slider with dots; quote icon |
| 7 | Our Recent Blogs | 3 latest posts (image, title, date, categories, excerpt) + **View All Posts →** `/blogs/` | Light blue-grey bg `rgba(0,69,122,.06)` |
| 8 | Certifications | 7 badges (see §4.2) | Static images |

Global overlays on every page: cookie consent banner (bottom-left), Zoho SalesIQ "Talk to an Expert" launcher (bottom-left), floating avatar widget (bottom-right), reCAPTCHA badge.

**SEO note:** homepage has **no H1** (slider titles are H2) and `og:title` is just "Home". Recommend one visually-equivalent H1 – flag to owner rather than silently change copy.

---

## 6. Templates found (reusable component inventory)

| Template | Used by | Key elements |
|---|---|---|
| **Page hero** (`et_pb_fullwidth_header`, 55 uses) | Most service/industry/hub pages | Full-width photo + navy overlay, white H1/H2, optional CTA |
| **Service / solution landing page** | Services, industry, product pages | Hero → intro text → blurb grids (icon/photo + heading + bullets) → accordions/toggles → CTA band → Zoho opt-in form |
| **Insights "whitepaper" landing page** | 7 pages under `/insights/` + `/whitepapers/automated-oracle-quarterly-patch-testing-cloudtestmate/` + `/blogs/oracle-cloud-managed-support-what-we-cover/` | Custom HTML (Divi Code module): "Whitepaper" eyebrow, contents anchors (`#fp-summary` etc.), challenge/solution sections, Zoho gated-download form, PDF in `/White-papers/` |
| **Case study** | 16 pages under `/case-studies/` | Hero, client/challenge/solution/results blocks, images, PDF download in some |
| **Case-study / whitepaper / news / learning-video hubs** | `/case-studies/`, `/whitepapers/`, `/news-room/`, `/learning-videos/`, `/insights/` | Card grids linking to children |
| **Learning video page** | 5 pages | Vimeo embed + presenter text |
| **Job posting** | 5 pages under `/careers/` | Role details + Ninja Form application (4 pages) |
| **Webinar / event landing** | `/oracle-ai-webinar/`, `/oracle-cloud-chatbot-oda-hcm-erp-webinar/`, `/finance-transformation-webinar/`, `/ifrs-17-webinar-with-oracle/`, `/unit4-oracle-migration-webinar/`, `/hr-what-good-looks-like-workshop/`, forum pages | Hero, agenda, Zoho registration form, countdown timer (1 page) |
| **Legal page** | 4 pages | Plain long-form text |
| **Blog post** (Divi Theme Builder) | 109 posts | Hero with title over image → 4 meta tiles (author · date · "Comments (0)" · categories, alternating gold `#E09900` / navy) → content (many posts embed a "Get in touch with us" CTA block) → "Read More / Related Posts" (latest 3 posts) → popup 8094 |
| **Blog listing** `/blogs/` | 1 | Hero "BLOGS" → two filter tabs "For Business Users" / "Knowledge Articles" → 3-col card grid (80 posts in DOM). **Bug on WP:** grid is empty until a tab is clicked; no visible pagination |
| **Category / tag archive** | 24 + 205 | Divi default archive (sidebar + list) – inconsistent with the rest of the site |
| Other components | Site-wide | Header + mega dropdown, mobile menu, footer, certification strip, testimonial slider, logo carousel, number counters, video module (Vimeo/YouTube/SoundCloud), accordion/toggle (8 uses), gallery (2), countdown (1), CTA band, cookie banner, chat widget |

---

## 7. Design system (computed from the live site)

### Colours

| Token | Value | Where |
|---|---|---|
| Navy (primary dark) | `#1B2750` (rgb 27,39,80) | Dropdowns, headings ("Our Services" uses dark navy), meta tiles |
| Footer navy | `#09122B` / bottom bar `#0A1330` | Footer |
| Hero overlay | `rgba(0,13,71,.55)` / `rgba(0,8,71,.55)` | Hero/slider overlays |
| Accent gold | `#E09900` (rgb 224,153,0) | Post meta tiles, active filter, bullets in footer |
| CTA yellow | `#FFCC00` (rgb 255,204,0) | Header "Contact" button |
| Link blue (Divi default) | `#2EA3F2` | In-content links |
| Body text | `#666666`; headings `#333333` / `#000000`; dark text `#212529` | |
| Light backgrounds | `#F3F5F7`, `#F2F2F2`, `rgba(0,69,122,.06)` | Section bands |

### Typography

- **Poppins** (300, 400, 400 italic, 500, 600, 700) – every element. Body 14 px / weight 500 / line-height 1.7 (23.8 px). Paragraphs in hero 15 px / 300.
- **DM Sans 400** is also loaded (minor usage).
- Headings: slider H2 32 px/600; section H2 ~48 px/700 navy ("Our Services", "Products and Accelerators"); "What our clients have to say" ~40 px/700 black; card H3 18 px/700 `#333`.
- Nav links 14 px/600 white (transparent header) → dark on scrolled header.
- Self-host Poppins with `@fontsource/poppins` (avoids Google Fonts tracking and a third-party request).

### Layout & shape

- Content row max-width 1200 px, Divi rows at 80 % viewport width (≈1000 px at 1266 px viewport); container 1200 px.
- Breakpoints (Divi): ≤ 980 px (tablet), ≤ 767 px (mobile), ≤ 479 px (small mobile).
- Buttons: 8 px radius, 16 px/500, padding 8 px 25 px; ghost style on dark, yellow solid for header CTA, outlined light-grey "Contact Us" on white.
- Cards: white, soft shadow, ~4 px radius, image top.
- Fixed header 90 px, transparent → white with shadow on scroll.

### Motion

- Hero & testimonial sliders (auto-rotate, dots), logo carousel, number counters (count-up on enter), Divi entrance animations on service cards (fade/slide), parallax on stats band, button/link colour transitions (0.3 s), dropdown fade. Respect `prefers-reduced-motion`.

---

## 8. Third-party scripts, forms and embeds

**Forms**
- **Zoho Campaigns opt-in forms** (POST to Zoho's `maillist-manage.in` endpoints) on ~22 pages: `/contact-us/`, all `/insights/*` pages, `/azure/`, `/products-and-accelerators/`, `/form-fill/`, service pages (`/oracle-cloud-implementation/`, `/oracle-hcm-cloud-implementation/`, `/independent-erp-business-change-advisory/`, `/automated-reconciliation/` ×2), insurance pages (`/ifrs-17-*`, `/ir35-regulation-compliance/`), webinar pages, `/whitepapers/ifrs-17-transformation-thinking-beyond-csm/`. These are WordPress-independent: copy the exact form markup (action, hidden list keys, field names) from the rendered page.
- **Ninja Forms** on 4 job pages (`/careers/*`) – submits to WordPress; **will stop working** once WP is gone. Needs a decision (§9).
- **reCAPTCHA** loaded site-wide (Divi contact module).
- Search form only on Divi archive/404 templates; no site search in the main UI.

**Embeds:** Vimeo (homepage, About Us ×8, Podcast ×4, 5 learning videos, Finova AI ×3), YouTube (`/oracle-cloud-implementation/`, `/oracle-cloud-managed-support-services/`, one blog post ×2), SoundCloud (Podcast), inline PDF iframe (one duplicate case study).

**Trackers / widgets loaded on the live site** (IDs deliberately not reproduced here – copy them from the live site's `<head>` or ask the marketing owner): Google Tag Manager, Google Analytics 4 (via Site Kit), Microsoft Clarity, Jetpack/WordPress.com stats, StatCounter, Factors.ai, Leadfeeder, ZoomInfo, iptrack.io, Facebook SDK, Zoho SalesIQ (chat), Google reCAPTCHA.

**Security / privacy observations for the IT Security team**
1. One tracking script is referenced with commas in place of dots in its hostname (`secure,smart24astute.com/js/…,js`), so it never loads. Confirm whether this tracker is still wanted; do not carry a broken tag across.
2. Many marketing trackers appear to be injected regardless of consent state; the Astro build should load non-essential tags only after consent.
3. Four posts and two pages show a WordPress password form on the page, yet the public REST API returned their body content during this audit. If those items are meant to be private, their content is currently exposed via `/wp-json/` – worth checking on WP now, independent of the migration.
4. The REST users endpoint correctly returns 401.

---

## 9. Decisions needed from the site owner (before/while building)

| # | Decision | Recommendation |
|---|---|---|
| 1 | Test/draft pages that are publicly indexed: `/blank-test-page/`, `/sample-page/`, `/ai-reporting-for-oracle-test-1/`, `/hr-and-payroll-test/`, `/fp-homepage-redesign/`, `/user-login/` | Don't rebuild; 301 to the live equivalent (`/insights/oracle-ai-reporting/`, `/insights/hr-and-payroll/`) or `/` |
| 2 | Duplicate case studies: `…-leading-insurer-2/`, `…-leading-insurer-draft/`, `sap-to-oracle-cloud-erp-2/`, `managed-support-services-for-a-global-bank-2/`, `ifrs17-leading-uk-insurer-finance-transformation-case-study/`, two `*-drafted/` pages | 301 to the canonical version (see `data/redirects-proposed.csv`) |
| 3 | Password-protected: posts `/blog/configuring-oracle-saas-jwt-authentication/`, `/blog/oracle-fusion-hcm-phased-implementation-approach/`, `/blog/reconciling-prepaid-expenses/` (empty), `/blog/gain-confidence-in-oracle-account-reconciliation-cloud-service-arcs/` (empty); pages `/unit4-oracle-migration-webinar/`, `/fp-homepage-redesign/` | Static Astro cannot password-protect pages. Either publish, keep unpublished (`draft: true`, 404/410), or protect at the hosting layer |
| 4 | Job application forms (Ninja Forms) on 4 `/careers/*` pages | Replace with a Zoho form / mailto / hosting-provider form handler; confirm which roles are still open (most date from 2021–2022) |
| 5 | Homepage "Contact Us" button currently → `/about-us/` | Point to `/contact-us/` |
| 6 | Footer "IF35" typo, LinkedIn admin URL, `/oracle-cloud-epm/` 404 link | Fix in Astro |
| 7 | Which trackers to keep (§8) and which consent tool | Keep GTM + GA4 + SalesIQ at minimum; gate all behind consent |
| 8 | Empty categories (Articles, Artificial Intelligence, GenAI, Higher Education under Articles) and 25 empty tags | Don't generate archive pages for empty terms (matches the Yoast sitemap) |
| 9 | Homepage H1, generic homepage `og:title` "Home", ~30 pages without meta description | Improve, or reproduce as-is for parity – owner's call |
| 10 | Hosting platform (decides redirect file format: `_redirects`, `vercel.json`, `staticwebapp.config.json`, nginx) | Tell Claude Code which host |

---

## 10. Defects on the current WordPress site (do not reproduce)

| Issue | Where | Fix in Astro |
|---|---|---|
| `/oracle-cloud-epm/` → 404 | Footer (site-wide), `/blogs/oracle-cloud-managed-support-what-we-cover/` | Link to `/oracle-cloud-epm-implementation/` + 301 |
| `/contact/` and `/contact` → 404 | 8 references incl. 3 blog posts | Link to `/contact-us/` + 301 |
| `/wp-content/uploads/cloudtestmate-white-paper.pdf` → 404 | `/whitepapers/automated-oracle-quarterly-patch-testing-cloudtestmate/` | Obtain the PDF from the owner |
| `/blog/` → 404 | — | 301 to `/blogs/` |
| `…/page/2/` links on every post (redirect to self) | Post template | Don't output |
| No H1 on 17 pages; multiple H1s on ~25 pages | e.g. `/`, `/customers/`, `/whitepapers/`, `/financial-services-sector-expertise/` (11 H1s) | One H1 per page, visual style unchanged |
| `/blogs/` grid empty until a filter is clicked | `/blogs/` | Show all posts by default, tabs filter |
| Divi `modules.ttf` 404 | Every page | N/A (no Divi) |
| 6 links to `www.` host | Content | Normalise |
| Broken/odd tracker tag | `<head>` | §8 |

---

## 11. SEO migration requirements

- Reproduce for every URL: `<title>` (Yoast `seo_title`), meta description, canonical (self, apex, trailing slash), `robots` (index/noindex as per inventory), OG (`og:type` website/article, title, description, url, image, site_name "Fusion Practices", `og:locale` en_US, `article:modified_time`), Twitter `summary_large_image`. All values are per-URL in `data/url-inventory.csv`.
- Default OG image when none set: `/wp-content/uploads/2023/01/FP_Logo_MS_O_blk.png`.
- JSON-LD (Yoast graph): `WebSite` (with `SearchAction` – drop unless site search is built), `WebPage`, `BreadcrumbList`, `ImageObject`; posts add `Article` + `Person` (author). Add an `Organization` node with logo and social profiles.
- XML sitemap of all indexable URLs; 301s from `/sitemap_index.xml`, `/post-sitemap.xml`, `/page-sitemap.xml`, `/category-sitemap.xml`, `/post_tag-sitemap.xml` to the Astro sitemap; resubmit in Search Console after launch.
- `robots.txt`: allow all, reference the new sitemap; keep `/pdf/` allowed.
- RSS at `/feed/`.
- Favicons: `/wp-content/uploads/2020/07/cropped-FP_logo_Rubik_black-*.png` (32, 180, 192, 270).
- Keep image file paths and alt text unchanged (image search).
- `trailingSlash: 'always'` in Astro config.
- Redirect list: `data/redirects-proposed.csv`.

---

## 12. Existing Astro project – assessment

**Not assessed in this audit.** The Astro project was not accessible from this session. The following were therefore **not verified**: folder structure, `astro.config`, dependencies, existing pages/layouts/components, styling approach, content collections, blog implementation, routing, SEO setup, integrations, and progress to date.

The implementation prompt instructs Claude Code to perform this assessment first (Phase 0) and to fill in the gap table below before changing anything.

## 13. WordPress vs Astro gap analysis (WordPress side complete; Astro side to be filled by Claude Code in Phase 0)

| Area | WordPress website (verified) | Existing Astro website | Required action |
|---|---|---|---|
| Homepage | 8 sections (§5), slider, carousel, counters, testimonials, recent posts | *Unknown – Phase 0* | Match §5 exactly |
| Internal pages | 112 (198 page/post URLs to migrate + 4 noindex) | *Unknown* | Build every `MIGRATE*` URL |
| Blog | 109 posts, full content exported as Markdown | *Unknown* | Load `content/blog/*.md` into a collection |
| Navigation | 3-level header menu + 3-column footer (§4) | *Unknown* | Data-driven from `navigation.json` |
| Images | 1,021 referenced image URLs + 18 PDFs | *Unknown* | Download to `public/` preserving paths |
| Components | 12 templates (§6) | *Unknown* | Reuse existing equivalents, add the missing ones |
| Animations | Sliders, carousel, counters, entrance, parallax (§7) | *Unknown* | Lightweight vanilla JS/CSS |
| Responsive | Divi breakpoints 980/767/479; custom mobile menu | *Unknown* | Verify at 1440/1024/768/390 |
| SEO | Yoast per-URL metadata, JSON-LD, sitemaps (§11) | *Unknown* | SEO component + sitemap + redirects |
| URL structure | §3 | *Unknown* | Identical paths, trailing slash |
| Forms | Zoho (WP-independent) ×22, Ninja ×4 | *Unknown* | Re-embed Zoho; decide Ninja replacement |
| Third-party | §8 | *Unknown* | Consent-gated loader |

---

## 14. Files in this migration pack

| Path | Contents |
|---|---|
| `FUSION_PRACTICES_WEBSITE_AUDIT.md` | This report |
| `FUSION_PRACTICES_ASTRO_IMPLEMENTATION_PROMPT.md` | Instructions for Claude Code |
| `data/url-inventory.csv` | 450 rows: every page, post, category, tag with title, dates, parent, word/image counts, forms, embeds, H1, SEO title, meta description, canonical, OG image, robots, schema, categories, tags, action, notes |
| `data/redirects-proposed.csv` | Proposed 301s (some need confirmation) |
| `data/navigation.json` | Header menu tree + footer links |
| `data/assets-images.txt` / `data/assets-pdfs.txt` | Every image / PDF path to copy |
| `data/wp-metadata.json` | Full metadata for posts, pages, categories, tags (incl. Yoast fields, schema types) |
| `content/blog/*.md` | 109 posts as Markdown with frontmatter (title, slug, dates, author, categories, tags, hero image, SEO title, description, canonical, draft flag) |
| `content/pages-html/*.html` | 112 pages – cleaned WordPress HTML, reference only |
| `scripts/wp-export.mjs` | Read-only re-export of raw REST content and download of all assets into `public/` |
| `scripts/capture-wp.mjs` | Read-only Playwright capture (desktop + mobile screenshots, rendered HTML, outline, links, forms, console errors) of every WP URL |

Analytics/tag-manager IDs and WordPress database IDs are intentionally not stored in these files.

---
## Appendix A – Complete WordPress page inventory (112 pages)

Legend – Action: MIGRATE = rebuild in Astro at the same URL; MIGRATE-NOINDEX = rebuild, keep `noindex`; CONFIRM = owner decision needed; CONFIRM-EXCLUDE = proposed not to rebuild (301 instead) pending owner confirmation; REDIRECT-EXTERNAL = keep as redirect. Words/images are counts from the rendered WordPress content. Full metadata (SEO title, meta description, canonical, OG image, schema, H1) is in `data/url-inventory.csv`.


### Top-level pages (61)

| URL | Title | Words | Imgs | Forms / embeds | Action | Notes |
|---|---|---|---|---|---|---|
| `/` | Home | 3749 | 8 | player.vimeo.com | MIGRATE |  |
| `/about-us/` | Discover Fusion Practices | 853 | 4 | player.vimeo.com | MIGRATE |  |
| `/ai-reporting-for-oracle-test-1/` | AI Reporting for Oracle | 2965 | 0 |  | CONFIRM-EXCLUDE | Test/draft page publicly indexed on WP; propose 301 to closest live page or 410 - confirm with owner |
| `/automated-reconciliation/` | Automated Reconciliation | 851 | 33 | tezqwe-zc1.maillist-manage.in | MIGRATE |  |
| `/awards/` | Awards | 450 | 7 |  | MIGRATE |  |
| `/azure/` | Azure | 4261 | 26 | tezqwe-zgpm.maillist-manage.in | MIGRATE |  |
| `/blank-test-page/` | Blank test page | 6 | 0 |  | CONFIRM-EXCLUDE | Test/draft page publicly indexed on WP; propose 301 to closest live page or 410 - confirm with owner |
| `/bpn-healthnow-release/` | BPN HealthNow Release | 195 | 1 |  | MIGRATE |  |
| `/cloud-consultancy-services/` | Consultancy Services | 812 | 0 |  | MIGRATE |  |
| `/clouddmate-ai-data-migration/` | CloudDMate | 417 | 9 |  | MIGRATE |  |
| `/contact-us/` | Contact | 774 | 4 | tezqwe-zc1.maillist-manage.in | MIGRATE |  |
| `/customers/` | Customers | 469 | 0 |  | MIGRATE |  |
| `/data-hub-azure-oracle/` | Oracle / Azure Data Hub Platform | 813 | 4 |  | MIGRATE |  |
| `/data-hub-platforms/` | Data Hub Platforms | 298 | 6 |  | MIGRATE |  |
| `/data-migration-ebs-oracle-cloud-erp/` | Data Migration | 2043 | 0 |  | MIGRATE |  |
| `/erp-mastermind-forum/` | ERP Mastermind Forum | 142 | 6 |  | MIGRATE |  |
| `/event-flyer-commercial-sector-2026/` | Event Flyer Commercial 2026 | 0 | 1 |  | MIGRATE-NOINDEX | Keep URL, keep noindex |
| `/event-flyer-public-sector-2026/` | Event Flyer Public Sector 2026 | 0 | 1 |  | MIGRATE-NOINDEX | Keep URL, keep noindex |
| `/expertise-engineering-construction-industry/` | Expertise in Engineering and Construction | 795 | 14 |  | MIGRATE |  |
| `/finance-transformation-webinar/` | Finance Transformation Webinar | 165 | 1 |  | MIGRATE |  |
| `/financial-services-sector-expertise/` | Expertise in Financial Services Sector | 2193 | 13 |  | MIGRATE |  |
| `/form-fill/` | Fusion Practices Form | 404 | 5 | tezqwe-zgpm.maillist-manage.in | MIGRATE |  |
| `/fp-homepage-redesign/` | FP Homepage Redesign | 0 | 0 | fusionpractices.com | CONFIRM-EXCLUDE | Test/draft page publicly indexed on WP; propose 301 to closest live page or 410 - confirm with owner |
| `/fusion-practices-cloudtestmate/` | Fusion Practices CloudTestMate | 107 | 7 |  | MIGRATE |  |
| `/fusion-practices-launches-new-oracle-hcm-cloud/` | Fusion Practices Launches New Oracle HCM Cloud | 425 | 0 |  | MIGRATE |  |
| `/higher-education-transformation/` | Transformation within Higher Education | 291 | 6 |  | MIGRATE |  |
| `/hr-and-payroll-test/` | HR and Payroll – Test | 7019 | 0 | tezqwe-zgpm.maillist-manage.in | CONFIRM-EXCLUDE | Test/draft page publicly indexed on WP; propose 301 to closest live page or 410 - confirm with owner |
| `/hr-what-good-looks-like-workshop/` | HR: What Good Looks Like / Fusion Practices Workshop | 239 | 8 | tezqwe-zgpm.maillist-manage.in | MIGRATE |  |
| `/ifrs-16/` | Transition from IAS 17 to IFRS 16 | 788 | 2 |  | MIGRATE |  |
| `/ifrs-17-testing-application/` | IFRS 17 Testing Application | 919 | 22 | tezqwe-zc1.maillist-manage.in | MIGRATE |  |
| `/ifrs-17-think-beyond-csm/` | IFRS-17 Think Beyond CSM | 561 | 28 | tezqwe-zc1.maillist-manage.in | MIGRATE |  |
| `/ifrs-17-webinar-with-oracle/` | IFRS 17 Webinar with Oracle | 273 | 4 |  | MIGRATE |  |
| `/independent-erp-business-change-advisory/` | Independent ERP Business Change Advisory | 326 | 8 | tezqwe-zc1.maillist-manage.in | MIGRATE |  |
| `/infographics/` | Infographics | 1 | 2 |  | MIGRATE |  |
| `/insurance-expertise/` | Insurance Expertise | 851 | 8 |  | MIGRATE |  |
| `/ir35-regulation-compliance/` | IR35 Regulation Compliance | 284 | 10 | tezqwe-zc1.maillist-manage.in | MIGRATE |  |
| `/london-office-opening-get-together/` | London Office Opening | 49 | 0 |  | MIGRATE |  |
| `/oracle-ai-webinar/` | Learn how to enhance HR and Finance operations with Oracle AI | 575 | 6 | tezqwe-zc1.maillist-manage.in | MIGRATE |  |
| `/oracle-cloud-chatbot-oda-hcm-erp-webinar/` | FinovaAI Webinar | 168 | 5 | tezqwe-zc1.maillist-manage.in | MIGRATE |  |
| `/oracle-cloud-chatbot-oda-hcm-erp/` | Finova AI | 391 | 5 | player.vimeo.com | MIGRATE |  |
| `/oracle-cloud-epm-implementation/` | Oracle EPM Cloud | 495 | 6 |  | MIGRATE |  |
| `/oracle-cloud-erp-automated-testing/` | Automated Testing | 2046 | 1 |  | MIGRATE |  |
| `/oracle-cloud-erp-forum/` | UK Local Authority Oracle Cloud ERP Forum | 87 | 3 |  | MIGRATE |  |
| `/oracle-cloud-financials-implementation-for-a-leading-uk-bank-drafted/` | Oracle Cloud Financials implementation for a leading UK Bank | 162 | 0 |  | CONFIRM-EXCLUDE | Duplicate/draft of /case-studies/oracle-cloud-financials-implementation-for-a-leading-uk-bank/ - propose 301 |
| `/oracle-cloud-hcm-implementation-for-a-leading-uk-bulk-annuity-market-firm-drafted/` | Oracle Cloud HCM implementation for a leading UK bulk annuity market firm | 44 | 1 |  | CONFIRM-EXCLUDE | Duplicate/draft of /case-studies/oracle-cloud-hcm-implementation-for-a-leading-uk-bulk-annuity-market-firm/ - propose 301 |
| `/oracle-cloud-implementation/` | Oracle Cloud Implementation | 1460 | 8 | tezqwe-zc1.maillist-manage.in; www.youtube.com | MIGRATE |  |
| `/oracle-cloud-managed-support-services/` | Managed Support Services | 3534 | 4 | www.youtube.com | MIGRATE |  |
| `/oracle-ebs-to-erp-cloud/` | Oracle EBS to ERP Cloud | 551 | 13 |  | MIGRATE |  |
| `/oracle-erp-mastermind-forum/` | ERP Mastermind Forum | 306 | 6 |  | MIGRATE |  |
| `/oracle-hcm-cloud-implementation/` | Oracle HCM Cloud Implementation | 1179 | 9 | tezqwe-zc1.maillist-manage.in | MIGRATE |  |
| `/oracle-partner-release/` | Oracle Partner Release | 252 | 1 |  | MIGRATE |  |
| `/ormb/` | ORMB | 439 | 5 |  | MIGRATE |  |
| `/podcast/` | Podcast | 377 | 0 | player.vimeo.com;w.soundcloud.com | MIGRATE |  |
| `/pre-awards/` | Pre-Awards | 585 | 15 |  | REDIRECT-EXTERNAL | Currently redirects to https://grantsnow.co.uk/ - keep as redirect |
| `/products-and-accelerators/` | Products and Accelerators | 1044 | 15 | tezqwe-zc1.maillist-manage.in | MIGRATE |  |
| `/sample-page/` | Sample Page | 155 | 0 |  | CONFIRM-EXCLUDE | Test/draft page publicly indexed on WP; propose 301 to closest live page or 410 - confirm with owner |
| `/thank-you-ifrs-transition/` | Thank you IFRS Transition | 72 | 2 |  | MIGRATE-NOINDEX | Keep URL, keep noindex |
| `/thank-you-oracle-cloud-implementation/` | Thank you Oracle Cloud Implementation | 102 | 3 |  | MIGRATE-NOINDEX | Keep URL, keep noindex |
| `/unit4-oracle-migration-webinar/` | Unit4 to Oracle Webinar | 0 | 0 | fusionpractices.com | CONFIRM | Password-protected on WP; content not visible publicly - confirm whether to migrate |
| `/upcoming-events/` | Upcoming events | 44 | 1 |  | MIGRATE |  |
| `/user-login/` | User Login | 0 | 0 |  | CONFIRM-EXCLUDE | WP login template page; no Astro equivalent - propose 301 to / |

### Hub / listing pages (7)

| URL | Title | Words | Imgs | Forms / embeds | Action | Notes |
|---|---|---|---|---|---|---|
| `/blogs/` | Blogs | 183 | 0 |  | MIGRATE |  |
| `/careers/` | Careers | 665 | 6 |  | MIGRATE |  |
| `/case-studies/` | Case Studies | 780 | 0 |  | MIGRATE |  |
| `/insights/` | Insights | 0 | 0 |  | MIGRATE |  |
| `/learning-videos/` | Learning Videos | 210 | 5 |  | MIGRATE |  |
| `/news-room/` | News Room | 217 | 6 |  | MIGRATE |  |
| `/whitepapers/` | Whitepapers | 343 | 10 |  | MIGRATE |  |

### Case studies (16)

| URL | Title | Words | Imgs | Forms / embeds | Action | Notes |
|---|---|---|---|---|---|---|
| `/case-studies/azure-data-hub-with-oracle-erp-implementation/` | Azure Data Hub​ Implementation​ for a large UK Construction company​ | 524 | 9 |  | MIGRATE |  |
| `/case-studies/finance-transformation-and-ifrs17-implementation-for-a-leading-uk-insurer/` | Scoping a Finance Transformation and IFRS17 Implementation for a leading UK Insurer | 550 | 7 |  | MIGRATE |  |
| `/case-studies/ifrs17-leading-uk-insurer-finance-transformation-case-study/` | Leading UK Insurer Finance Transformation and IFRS17 Implementation Case Study v2 | 35 | 0 | fusionpractices.com; fusionpractices.com | CONFIRM-EXCLUDE | Duplicate/draft of /case-studies/finance-transformation-and-ifrs17-implementation-for-a-leading-uk-insurer/ - propose 301 |
| `/case-studies/managed-support-services-for-a-global-bank-2/` | Managed Support Services for a Global Bank | 43 | 0 |  | CONFIRM-EXCLUDE | Duplicate/draft of /case-studies/managed-support-services-for-a-global-bank/ - propose 301 |
| `/case-studies/managed-support-services-for-a-global-bank/` | Managed Support Services for a global bank | 693 | 18 |  | MIGRATE |  |
| `/case-studies/oracle-cloud-erp-and-hcm-implementation-for-a-leading-insurer-2/` | Oracle Cloud ERP and HCM Implementation for a leading insurer | 567 | 2 |  | CONFIRM-EXCLUDE | Duplicate/draft of /case-studies/oracle-cloud-erp-and-hcm-implementation-for-a-leading-insurer/ - propose 301 |
| `/case-studies/oracle-cloud-erp-and-hcm-implementation-for-a-leading-insurer-draft/` | Oracle Cloud ERP and HCM implementation for a leading insurer -2 | 39 | 1 |  | CONFIRM-EXCLUDE | Duplicate/draft of /case-studies/oracle-cloud-erp-and-hcm-implementation-for-a-leading-insurer/ - propose 301 |
| `/case-studies/oracle-cloud-erp-and-hcm-implementation-for-a-leading-insurer/` | Oracle Cloud ERP and HCM implementation for a leading insurer | 573 | 7 |  | MIGRATE |  |
| `/case-studies/oracle-cloud-financials-ar-modernisation-vale-glamorgan-council/` | Elevate Accounts Receivable Performance with Oracle Financials cloud | 438 | 4 |  | MIGRATE |  |
| `/case-studies/oracle-cloud-financials-implementation-for-a-leading-uk-bank/` | Oracle EPM Cloud Implementation for a large Middle Eastern Bank | 307 | 1 |  | MIGRATE |  |
| `/case-studies/oracle-cloud-hcm-implementation-for-a-leading-uk-bulk-annuity-market-firm/` | Oracle Cloud HCM Implementation for a Leading UK Bulk Annuity Market Firm | 636 | 10 |  | MIGRATE |  |
| `/case-studies/oracle-erp-cloud-solution-for-higher-education/` | Business and technology readiness programme for a UK university before embarking on Oracle ERP and HCM implementation | 469 | 13 |  | MIGRATE |  |
| `/case-studies/oracle-financials-implementation-for-insurance/` | Enhancing Financial Reporting for a Leading UK Insurer using Oracle FCCS | 676 | 6 |  | MIGRATE |  |
| `/case-studies/pension-insurance-corporation-pic/` | How a UK Insurer Modernised Payroll and HR with Oracle Cloud | 942 | 0 |  | MIGRATE |  |
| `/case-studies/sap-to-oracle-cloud-erp-2/` | Legacy ERP to Oracle Cloud ERP: The challenges and benefits | 1476 | 4 |  | CONFIRM-EXCLUDE | Duplicate/draft of /case-studies/sap-to-oracle-cloud-erp/ - propose 301 |
| `/case-studies/sap-to-oracle-cloud-erp/` | Legacy ERP to Oracle Cloud ERP: The challenges and benefits | 1562 | 4 |  | MIGRATE |  |

### Insights (whitepaper landing pages) (7)

| URL | Title | Words | Imgs | Forms / embeds | Action | Notes |
|---|---|---|---|---|---|---|
| `/insights/hesa-reporting-tool/` | A HESA reporting tool built around the staff return itself | 905 | 0 | tezqwe-zgpm.maillist-manage.in | MIGRATE |  |
| `/insights/hr-and-payroll/` | HR and Payroll: Six challenges, and how we solve them | 7206 | 0 | tezqwe-zgpm.maillist-manage.in | MIGRATE |  |
| `/insights/hr-transformation-uk-higher-education-oracle-cloud-hcm/` | HR Transformation for UK Higher Education — Powered by Oracle Cloud HCM  | 888 | 0 | tezqwe-zgpm.maillist-manage.in | MIGRATE |  |
| `/insights/oracle-ai-reporting/` | AI Reporting for Oracle  | 778 | 0 | tezqwe-zgpm.maillist-manage.in | MIGRATE |  |
| `/insights/oracle-cloud-hcm-process-improvement/` | Helping You Improve​ Your HR Processes in Oracle Cloud HCM | 978 | 0 | tezqwe-zgpm.maillist-manage.in | MIGRATE |  |
| `/insights/oracle-cloud-optimisation-after-go-live/` | Oracle Phase X | 593 | 0 | tezqwe-zgpm.maillist-manage.in | MIGRATE |  |
| `/insights/oracle-ppm-research-funding/` | Helping you get more from Oracle PPM | 769 | 0 | tezqwe-zgpm.maillist-manage.in | MIGRATE |  |

### Whitepapers (3)

| URL | Title | Words | Imgs | Forms / embeds | Action | Notes |
|---|---|---|---|---|---|---|
| `/whitepapers/automated-oracle-quarterly-patch-testing-cloudtestmate/` | Oracle Quarterly Patch testing in hours, not days, with CloudTestMate | 3486 | 0 |  | MIGRATE |  |
| `/whitepapers/ifrs-17-transformation-thinking-beyond-csm/` | IFRS 17 Transformation – Thinking Beyond CSM | 153 | 5 | tezqwe-zc1.maillist-manage.in | MIGRATE |  |
| `/whitepapers/modernise-uk-higher-education-with-oracle-cloud-erp-hcm-financials/` | UK Higher Education Institutions | 143 | 0 |  | MIGRATE |  |

### Learning videos (5)

| URL | Title | Words | Imgs | Forms / embeds | Action | Notes |
|---|---|---|---|---|---|---|
| `/learning-videos/developing-a-business-case/` | Developing a business case | 250 | 1 | player.vimeo.com | MIGRATE |  |
| `/learning-videos/how-we-use-agile-to-develop-our-product-offerings/` | How we use Agile to develop our product offerings | 205 | 0 | player.vimeo.com | MIGRATE |  |
| `/learning-videos/ifrs-17-implementation-learnings-and-best-practices/` | IFRS 17 implementation learnings and best practices | 350 | 0 | player.vimeo.com | MIGRATE |  |
| `/learning-videos/migrating-from-unit4-wellcome-trust/` |  | 79 | 0 | player.vimeo.com | MIGRATE |  |
| `/learning-videos/oracle-financials-cloud-standard-processes-fusion-general-ledger/` | Oracle Financials Cloud – Standard Processes – Fusion General Ledger | 180 | 0 | player.vimeo.com | MIGRATE |  |

### News room (3)

| URL | Title | Words | Imgs | Forms / embeds | Action | Notes |
|---|---|---|---|---|---|---|
| `/news-room/g-cloud-13-framework-uk/` | Fusion Practices appointed as a UK Government G-Cloud 13 Supplier | 308 | 0 |  | MIGRATE |  |
| `/news-room/paul-roberts-business-advisor-for-grantsnow/` | Fusion Practices Appoints Dr. Paul Roberts as Business Advisor | 309 | 0 |  | MIGRATE |  |
| `/news-room/raytech-and-fusion-practices/` | RayTech and Fusion Practices | 305 | 1 |  | MIGRATE |  |

### Careers (5)

| URL | Title | Words | Imgs | Forms / embeds | Action | Notes |
|---|---|---|---|---|---|---|
| `/careers/business-analyst-and-account-manager/` | Business Analyst and Account Manager | 436 | 0 |  | MIGRATE |  |
| `/careers/job-fresher-chartered-accountant-ca/` | Job / Fresher Chartered Accountant CA | 1120 | 0 |  | MIGRATE |  |
| `/careers/oracle-cloud-technical-fresher/` | ORACLE CLOUD – TECHNICAL FRESHER | 1139 | 0 |  | MIGRATE |  |
| `/careers/oracle-fusion-financials-gl-fah/` | Oracle Fusion Financials GL & FAH | 1013 | 0 |  | MIGRATE |  |
| `/careers/oracle-plsql-expert-with-banking-and-regulatory-reporting/` | Oracle PLSQL Expert with Banking and Regulatory Reporting | 1002 | 0 |  | MIGRATE |  |

### Blog landing & long-form pages (1)

| URL | Title | Words | Imgs | Forms / embeds | Action | Notes |
|---|---|---|---|---|---|---|
| `/blogs/oracle-cloud-managed-support-what-we-cover/` | What Oracle Cloud Managed Support Covers / Fusion Practices | 2749 | 0 |  | MIGRATE |  |

### Legal (4)

| URL | Title | Words | Imgs | Forms / embeds | Action | Notes |
|---|---|---|---|---|---|---|
| `/acceptable-use-policy/` | Acceptable Use Policy | 727 | 0 |  | MIGRATE |  |
| `/cookie-policy/` | Cookie Policy | 502 | 0 |  | MIGRATE |  |
| `/privacy-policy/` | Privacy Policy | 2601 | 0 |  | MIGRATE |  |
| `/terms-of-website-use/` | Terms Of Website Use | 1275 | 0 |  | MIGRATE |  |

## Appendix B – Complete blog post inventory (109 posts)

All posts live at `/blog/<slug>/`. Full content is in `content/blog/<slug>.md`; SEO fields are in `data/url-inventory.csv`.

| # | Date | URL | Title | Words | Categories | Action |
|---|---|---|---|---|---|---|
| 1 | 2026-09-24 | `/blog/26d-core-hr-release-highlights/` | 26D Core HR Release Highlights | 1076 | blogs, cloud-transformation, erp-epm-transformation, blogs-business-users, oracle-cloud-ai, oracle-hcm | MIGRATE |
| 2 | 2026-05-13 | `/blog/uk-higher-education-sector-reflections-2026/` | Reflections from the Universities UK Event | 417 | blogs, higher-education-blogs, informative, knowledge-articles | MIGRATE |
| 3 | 2026-04-10 | `/blog/ifrs-18-and-oracle-fusion-erp-impact-on-financial-services/` | IFRS 18 and Oracle Fusion ERP The Real Impact on Financial Services | 742 | blogs, financial-expertise, blogs-business-users | MIGRATE |
| 4 | 2026-04-08 | `/blog/learning-culture-fusion-practices-cloud-erp/` | Built to Grow: The Learning Culture Behind Fusion Practices | 635 | blogs, knowledge-articles | MIGRATE |
| 5 | 2025-08-28 | `/blog/gen-ai-innovation-champion-vladimir-ajvaz-fusionpractices/` | Vladimir Ajvaz named Gen AI & Innovation Champion of the Year | 1638 | blogs, cloud-transformation, informative | MIGRATE |
| 6 | 2025-07-10 | `/blog/oracle-global-payroll-25c-updates/` | Oracle Global Payroll – 25C Updates: Comprehensive Enhancements for Enhanced Payroll Management | 536 | blogs, cloud-transformation, blogs-business-users, informative, oracle-hcm, uncategorized | MIGRATE |
| 7 | 2025-04-16 | `/blog/oracle-fusion-hcm-25b-payroll-enhancements/` | Oracle Fusion HCM 25B Payroll: Smart Enhancements You Shouldn’t Miss | 1072 | blogs, blogs-business-users, oracle-hcm | MIGRATE |
| 8 | 2024-07-02 | `/blog/oracle-fusion-hcm-phased-implementation-approach/` | Oracle Fusion HCM: Phased Implementation Approach  | 664 | uncategorized | CONFIRM |
| 9 | 2024-06-13 | `/blog/redwood-oracle-cloud-hcm-financials-impact-roadmap/` | Enhance your user experience with Oracle Redwood | 2209 | blogs, blogs-business-users, oracle-hcm | MIGRATE |
| 10 | 2023-07-17 | `/blog/oracle-hcm-cloud-journeys-how-it-is-benefiting-employees-and-employers/` | Oracle HCM Cloud Journeys: How it is benefiting employees and employers  | 924 | blogs, informative, oracle-hcm | MIGRATE |
| 11 | 2023-07-04 | `/blog/oracle-erp-forum-highlight-1/` | Highlights from the Oracle ERP Mastermind Forum dated 23rd May 2023 | 952 | erp-mastermind-forum | MIGRATE |
| 12 | 2023-04-12 | `/blog/hyperion-to-oracle-epm-cloud-roadmap/` | What is a good upgrade option if currently using Oracle Hyperion? | 740 | blogs, cloud-transformation, blogs-business-users | MIGRATE |
| 13 | 2023-04-10 | `/blog/hyperion-to-oracle-epm-cloud/` | Planning Your Oracle Hyperion Journey  | 571 | blogs, cloud-transformation, blogs-business-users | MIGRATE |
| 14 | 2023-04-05 | `/blog/erp-end-user-training/` | The Importance of Training in ERP Implementation Success  | 610 | blogs, cloud-transformation, blogs-business-users | MIGRATE |
| 15 | 2023-03-28 | `/blog/oracle-erp-hcm-sessions/` | Maximising Business Readiness: Key Outcomes of our Oracle ERP and HCM Cloud Introductory Sessions  | 1616 | blogs, cloud-transformation, blogs-business-users, informative, oracle-hcm | MIGRATE |
| 16 | 2023-03-27 | `/blog/change-management-in-oracle-erp-cloud-implementation/` | Revolutionising Business Through Cloud ERP: Mastering Change Management and Seamless Integration | 925 | blogs, cloud-transformation, blogs-business-users | MIGRATE |
| 17 | 2023-03-07 | `/blog/oracle-erp-cloud-benefits-legacy-erp-systems-challenges/` | Challenges of Legacy ERP Systems and Why Companies are Moving to Oracle ERP Cloud: Insights and Benefits  | 513 | blogs, cloud-transformation, knowledge-articles | MIGRATE |
| 18 | 2023-02-28 | `/blog/uk-higher-education-challenges-oracle-erp-hcm-financials/` | Challenges faced by UK higher education sector that lead them to transform their ERP Systems across Finance and HR | 563 | blogs, cloud-transformation, financial-expertise, knowledge-articles | MIGRATE |
| 19 | 2023-02-15 | `/blog/implementation-best-practices-oracle-cloud-erp-sap-workday/` | Common Reasons for ERP Implementation Failure and How to Avoid Them  | 1731 | blogs, cloud-transformation, informative | MIGRATE |
| 20 | 2023-02-15 | `/blog/oracle-cloud-planning-for-global-erp-rollout/` | Top 10 Tips for Global ERP planning | 387 | blogs, cloud-transformation, informative | MIGRATE |
| 21 | 2023-02-10 | `/blog/oracle-erp-cloud-future-of-erp-cloud-the-next-decade/` | The Next Decade of Cloud ERP: What to Expect? | 749 | blogs, cloud-transformation | MIGRATE |
| 22 | 2023-02-01 | `/blog/six-important-factors-for-choosing-an-oracle-cloud-erp-managed-service-partner-for-your-business/` | 6 important factors for choosing an Oracle Cloud ERP Managed Service Partner for your business  | 378 | blogs, managed-support-services | MIGRATE |
| 23 | 2023-01-24 | `/blog/13-reasons-to-migrate-erp-system-from-on-premises-to-cloud/` | 13 Reasons to change an ERP system from on-premises to the cloud | 462 | blogs, cloud-transformation | MIGRATE |
| 24 | 2022-12-06 | `/blog/configuring-oracle-saas-jwt-authentication/` | Oracle SaaS JWT Authentication – Usage and Configuration  | 884 | uncategorized | CONFIRM |
| 25 | 2022-12-05 | `/blog/automated-hesa-staff-submission-with-oracle-cloud-hcm-higher-education-uk/` | HESA staff submission automated by Fusion Practices using Oracle Cloud HCM | 659 | blogs, blogs-business-users | MIGRATE |
| 26 | 2022-11-29 | `/blog/key-considerations-when-deploying-global-erp-template-solution-for-roll-out/` | Key considerations when deploying Global ERP Template Solution for roll out | 949 | blogs, blogs-business-users | MIGRATE |
| 27 | 2022-11-25 | `/blog/accounts-payable-invoicing-process-for-payments/` | Accounts Payable – Invoicing Process for payments | 475 | blogs, knowledge-articles | MIGRATE |
| 28 | 2022-10-13 | `/blog/benefits-of-having-a-robust-oracle-saas-managed-service-agreement/` | Benefits of having a robust Oracle SaaS Managed Service Agreement | 455 | blogs, blogs-business-users, how-to, managed-support-services | MIGRATE |
| 29 | 2022-10-07 | `/blog/role-of-business-users-consultant-in-a-successful-erp-implementation/` | Role of Business Users & Consultant in a Successful ERP Implementation | 342 | blogs, blogs-business-users | MIGRATE |
| 30 | 2022-10-01 | `/blog/six-major-reasons-for-an-erp-implementation-failure/` | Six Major reasons for an ERP Implementation failure | 509 | blogs, erp-mastermind-forum, blogs-business-users | MIGRATE |
| 31 | 2022-09-20 | `/blog/importance-of-knowledge-management-in-managed-support-services/` | Importance of Knowledge Management in Managed Support Services | 538 | blogs, blogs-business-users, managed-support-services | MIGRATE |
| 32 | 2022-09-16 | `/blog/oracle-fusion-cloud-procurement-improving-sourcing-efficiency/` | Oracle Fusion Cloud Procurement: Improving Sourcing Efficiency | 895 | blogs, blogs-business-users, how-to, informative | MIGRATE |
| 33 | 2022-09-09 | `/blog/why-transition-to-fusion-practices-managed-support/` | Why transition to Fusion Practices Managed Support? | 731 | blogs, blogs-business-users, managed-support-services | MIGRATE |
| 34 | 2022-09-06 | `/blog/archiving-oracle-ebs-data-when-moving-to-cloud/` | Archiving Oracle EBS data when moving to cloud  | 569 | blogs, blogs-business-users | MIGRATE |
| 35 | 2022-09-01 | `/blog/data-migration-approach-scope-oracle-ebs-to-cloud-erp/` | Data migration approach and scope from Oracle EBS to Cloud ERP  | 839 | blogs, blogs-business-users | MIGRATE |
| 36 | 2022-08-25 | `/blog/bank-reconciliation-oracle-cloud-cash-management/` | Bank reconciliation using cash management in Oracle Cloud ERP  | 347 | blogs, blogs-business-users | MIGRATE |
| 37 | 2022-08-23 | `/blog/debt-management-and-recovery-using-oracle-cloud-receivables/` | Debt management and recovery using Oracle Cloud receivables | 570 | blogs, blogs-business-users | MIGRATE |
| 38 | 2022-08-18 | `/blog/automating-your-procure-to-pay-processes-using-oracle-cloud-erp/` | Automating your procure to pay processes using Oracle Cloud ERP  | 603 | blogs, blogs-business-users | MIGRATE |
| 39 | 2022-08-16 | `/blog/planning-and-accounting-capital-expenditure-using-oracle-cloud-erp-and-epm/` | Planning and accounting capital expenditure using Oracle Cloud ERP and EPM  | 572 | blogs, blogs-business-users | MIGRATE |
| 40 | 2022-08-11 | `/blog/automate-support-ticket-data-warehouse/` | Integrate Automate support ticket creation in a Data Warehouse Environment | 843 | blogs, blogs-business-users | MIGRATE |
| 41 | 2022-08-09 | `/blog/how-to-deliver-statement-of-accounts-using-oracle-cloud-financials-gl/` | How to deliver statement of accounts using Oracle Cloud Financials  | 539 | arcs-blogs, blogs, blogs-business-users | MIGRATE |
| 42 | 2022-08-05 | `/blog/fusion-practices-shortlisted-as-finalists-at-the-erp-tech-innovation-award-uk/` | Why GrantsNow got selected as an ERP Innovation Awards finalist | 346 | blogs | MIGRATE |
| 43 | 2022-08-03 | `/blog/medium-term-planning-using-oracle-planning-and-budgeting-cloud-services-pbcs/` | Medium-term planning using Oracle Planning and Budgeting Cloud Services (PBCS) | 892 | blogs, blogs-business-users | MIGRATE |
| 44 | 2022-08-02 | `/blog/inter-company-account-reconciliations/` | Inter Company Account Reconciliations | 650 | arcs-blogs, blogs, blogs-business-users | MIGRATE |
| 45 | 2022-08-02 | `/blog/automate-account-reconciliation-oracle-arcs/` | Oracle ARCS to Automate your Account Reconciliation process | 691 | arcs-blogs, blogs, blogs-business-users | MIGRATE |
| 46 | 2022-07-25 | `/blog/what-is-an-e-learning-kit-what-will-the-customer-gain-from-these-kits/` | What is our e-learning kit & what will the customer gain from these kits?  | 710 | blogs, blogs-business-users | MIGRATE |
| 47 | 2022-07-21 | `/blog/how-to-overcome-bip-report-payload-limitation-for-data-larger-than-10-mb/` | How to overcome BIP Report Payload limitation for data larger than 10 MB  | 702 | blogs, blogs-business-users | MIGRATE |
| 48 | 2022-07-19 | `/blog/monitor-oracle-erp-hcm-epm-financials/` | Proactive monitoring of your Oracle Cloud ERP, HCM, and EPM | 395 | blogs, blogs-business-users, managed-support-services | MIGRATE |
| 49 | 2022-07-15 | `/blog/fusion-practices-testing-strategy/` | Fusion Practices’ Testing Strategy for Oracle ERP Cloud Implementation | 458 | blogs, blogs-business-users | MIGRATE |
| 50 | 2022-07-08 | `/blog/fusion-practices-training-for-oracle-cloud-solution/` | Fusion Practices’ Training for Oracle Cloud Solution | 502 | blogs, knowledge-articles | MIGRATE |
| 51 | 2022-07-08 | `/blog/approach-to-workshops-oracle-cloud-scm-procurement-implementation/` | Our approach to workshops in Oracle Cloud SCM & Procurement implementation | 490 | blogs, blogs-business-users | MIGRATE |
| 52 | 2022-07-06 | `/blog/testing-as-a-service-oracle-cloud-hcm-financials-epm/` | Our Testing as a service for Oracle Cloud HCM and Financials | 476 | blogs, blogs-business-users | MIGRATE |
| 53 | 2022-07-06 | `/blog/fusion-practices-implementation-approach-to-oracle-cloud-scm-procurement/` | Fusion Practices Implementation approach to Oracle ERP/HCM and SCM Cloud | 598 | blogs, blogs-business-users | MIGRATE |
| 54 | 2022-07-04 | `/blog/oracle-financials-regulatory-reporting-banking/` | Regulatory Reporting in the ever-evolving Banking Sector | 783 | blogs, financial-expertise, blogs-business-users | MIGRATE |
| 55 | 2022-07-04 | `/blog/why-fusion-practices-is-your-ideal-oracle-scm-cloud-implementation-partner/` | Why Fusion Practices is your ideal Oracle SCM Cloud implementation partner? | 660 | blogs, blogs-business-users | MIGRATE |
| 56 | 2022-07-01 | `/blog/key-design-decisions-while-implementing-oracle-cloud-erp/` | Key Design Decisions while implementing Oracle Cloud ERP | 1405 | blogs, blogs-business-users | MIGRATE |
| 57 | 2022-06-29 | `/blog/entry-exit-criteria-oracle-erp-implementation/` | Entry and Exit Acceptance Criteria for each phase while implementing Oracle Cloud ERP | 696 | blogs, blogs-business-users | MIGRATE |
| 58 | 2022-06-23 | `/blog/how-to-call-bip-report-in-oracle-integration-cloud/` | How to call BIP report in Oracle Integration Cloud  | 813 | blogs, knowledge-articles | MIGRATE |
| 59 | 2022-06-08 | `/blog/oracle-hcm-rest-api-audit-reports/` | Oracle HCM Sign in/Sign out REST API for Yearly Audit Reports  | 370 | blogs, knowledge-articles, oracle-hcm | MIGRATE |
| 60 | 2022-06-06 | `/blog/automation-oracle-cloud-scm-procurement-solution-automobile-industry/` | How automation can be achieved through Oracle Cloud SCM & Procurement solution for Automobile Industry | 605 | blogs, blogs-business-users | MIGRATE |
| 61 | 2022-05-30 | `/blog/oracle-cloud-erp-managed-support-governance-structure/` | Oracle Cloud ERP Managed Support Governance Structure | 537 | blogs, blogs-business-users, managed-support-services | MIGRATE |
| 62 | 2022-05-30 | `/blog/mitigating-risks-during-oracle-cloud-erp-implementation/` | Mitigating Risks during Oracle Cloud ERP Implementation | 952 | blogs, erp-mastermind-forum, blogs-business-users | MIGRATE |
| 63 | 2022-05-30 | `/blog/chips-microsoft-power-apps-error-message/` | Customising Success and Error Messages in Power Apps | 800 | blogs, knowledge-articles | MIGRATE |
| 64 | 2022-05-26 | `/blog/data-protection-during-covid-19-norms-for-disease-surveillance-and-contact-tracing/` | Data protection during COVID-19: Norms for disease surveillance and contact tracing  | 1045 | blogs | MIGRATE |
| 65 | 2022-05-25 | `/blog/fusion-practices-support-model-our-structure-and-how-we-ensure-quality/` | Fusion Practices Support Model: Our Structure and how we ensure quality  | 291 | blogs, managed-support-services | MIGRATE |
| 66 | 2022-05-23 | `/blog/optimizing-incident-management-process-in-implementing-oracle-cloud-erp/` | Optimizing Incident Management Process while Implementing Oracle Cloud ERP | 718 | blogs, managed-support-services | MIGRATE |
| 67 | 2022-05-23 | `/blog/knowledge-database-oracle-cloud-saas-support/` | Fusion Practices’ knowledge database for Managed Support in Oracle Cloud ERP | 587 | blogs, managed-support-services | MIGRATE |
| 68 | 2022-05-23 | `/blog/oracle-erp-cloud-managed-support-services/` | Our Oracle Cloud ERP Managed Support Service Level Agreement (SLA) and Approach | 682 | blogs, managed-support-services | MIGRATE |
| 69 | 2022-05-19 | `/blog/annual-report-oracle-erp-cloud-financials/` | How an annual report can be pivotal in Oracle Cloud ERP implementation | 527 | blogs | MIGRATE |
| 70 | 2022-04-20 | `/blog/oracle-intelligent-document-recognition-idr/` | Oracle Intelligent Document Recognition (IDR) | 686 | blogs, oracle-idr | MIGRATE |
| 71 | 2021-12-20 | `/blog/fusion-practices-ormb-banking/` | Digital transformation in Billing and Revenue Management  | 777 | ormb | MIGRATE |
| 72 | 2021-07-23 | `/blog/using-ormb-to-increase-automation-transparency-controls-accuracy-and-flexibility-in-asset-management-companies/` | Using ORMB to increase automation, transparency, controls, accuracy, and flexibility in asset management companies | 1715 | ormb | MIGRATE |
| 73 | 2021-07-22 | `/blog/delinquency-control-management-through-oracle-revenue-management-and-billing-ormb/` | Delinquency Control Management through Oracle Revenue Management and Billing (ORMB) | 561 | ormb | MIGRATE |
| 74 | 2021-07-02 | `/blog/introduction-to-the-multi-currency-module-in-oracle-revenue-management-and-billing-ormb/` | Introduction to the Multi-currency module in Oracle Revenue Management and Billing (ORMB) | 683 | informative, ormb | MIGRATE |
| 75 | 2021-06-11 | `/blog/an-introduction-to-oracle-property-manager-opm/` | An introduction to Oracle Property Manager (OPM) | 461 | blogs, informative | MIGRATE |
| 76 | 2021-05-22 | `/blog/how-does-oracle-revenue-management-and-billing-ormb-help-organisations-improve-efficiency/` | How does Oracle Revenue Management and Billing (ORMB) help organisations improve efficiency | 701 | informative | MIGRATE |
| 77 | 2021-05-11 | `/blog/the-10-laws-of-on-premises-to-cloud-migration-projects/` | The 10 Laws of On-Premises to Cloud Migration Projects | 331 | blogs | MIGRATE |
| 78 | 2021-05-02 | `/blog/oracle-revenue-management-and-billing-ormb-in-healthcare-services/` | Oracle Revenue Management and Billing (ORMB) in Healthcare Services | 787 | blogs, informative | MIGRATE |
| 79 | 2021-04-16 | `/blog/oracle-revenue-management-and-billing-ormb/` | Oracle Revenue Management and Billing (ORMB) | 847 | informative | MIGRATE |
| 80 | 2021-03-22 | `/blog/how-oracle-digital-assistant-can-enhance-the-work-experience-of-your-employees/` | How Oracle Digital Assistant can enhance the work experience of your employees | 1243 | informative, oracle-hcm | MIGRATE |
| 81 | 2021-02-23 | `/blog/supplier-invoice-to-payments-flow/` | Supplier Invoice to Payments Flow | 848 | how-to, informative | MIGRATE |
| 82 | 2021-02-15 | `/blog/the-importance-of-csm-calculation-in-the-ifrs-17/` | The importance of CSM calculation in the IFRS 17 | 941 | ifrs-17 | MIGRATE |
| 83 | 2021-02-11 | `/blog/roadmap-to-convert-data-in-payroll-batch-loader-to-hcm-data-loader/` | Roadmap to convert data in Payroll Batch Loader to HCM Data Loader | 554 | informative, oracle-hcm | MIGRATE |
| 84 | 2021-01-28 | `/blog/oracle-fusion-invoking-bi-as-webservice/` | Oracle Fusion invoking BI as webservice: | 602 | informative | MIGRATE |
| 85 | 2021-01-25 | `/blog/workday-hcm-vs-oracle-hcm-a-comparison-of-technical-capabilities/` | Workday HCM vs Oracle HCM A comparison of technical capabilities | 562 | informative, oracle-hcm | MIGRATE |
| 86 | 2021-01-20 | `/blog/ifrs-17-insurance-contracts-discloure-requirements/` | IFRS 17 – INSURANCE CONTRACTS DISCLOURE REQUIREMENTS | 746 | ifrs-17, informative | MIGRATE |
| 87 | 2021-01-12 | `/blog/reconciling-prepaid-expenses/` | Reconciling Prepaid Expenses | 0 | uncategorized | CONFIRM |
| 88 | 2021-01-08 | `/blog/coexistence-model-oracle-ebs-payroll-integration-with-hcm-cloud/` | Coexistence Model: Oracle EBS Payroll Integration with HCM Cloud | 610 | how-to, oracle-hcm | MIGRATE |
| 89 | 2021-01-06 | `/blog/ifrs-17-insurance-contracts-level-of-aggregation/` | IFRS 17 – Insurance Contracts Level of Aggregation | 1489 | ifrs-17, informative, uncategorized | MIGRATE |
| 90 | 2020-12-30 | `/blog/all-you-need-to-know-about-ifrs-17/` | All you need to know about IFRS 17 | 2016 | ifrs-17, informative | MIGRATE |
| 91 | 2020-12-30 | `/blog/introduction-to-oracle-integration-cloud-oic/` | Introduction to Oracle Integration Cloud (OIC) | 472 | informative | MIGRATE |
| 92 | 2020-12-30 | `/blog/oracle-integration-cloud-read-file-from-sftp-server/` | Oracle Integration Cloud – Read file from SFTP Server | 1559 | how-to, informative | MIGRATE |
| 93 | 2020-12-30 | `/blog/reporting-tools-in-oracle-fusion/` | Reporting Tools in Oracle Fusion | 2211 | blogs | MIGRATE |
| 94 | 2020-12-30 | `/blog/oracle-fusion-accounting-hub/` | Oracle Fusion Accounting Hub | 2292 | blogs | MIGRATE |
| 95 | 2020-12-30 | `/blog/oracle-financial-reporting-compliance-cloud/` | Financial Reporting Compliance Cloud | 1439 | blogs | MIGRATE |
| 96 | 2020-12-21 | `/blog/an-introduction-to-absence-plan-carryover-feature-in-oracle-hcm-cloud-application/` | An Introduction to Absence Plan Carryover Feature In Oracle HCM Cloud Application | 699 | informative, oracle-hcm | MIGRATE |
| 97 | 2020-12-15 | `/blog/microsoft-azure-purview-is-it-the-unified-data-governance-solution-that-is-best-for-your-organisation/` | Microsoft Azure Purview – Is it the unified data governance solution that is best for your organisation? | 2249 | informative, microsoft-azure-purview | MIGRATE |
| 98 | 2020-12-08 | `/blog/payroll-reversal-process-in-oracle-hcm-cloud/` | Payroll Reversal Process in Oracle HCM Cloud | 600 | how-to, oracle-hcm | MIGRATE |
| 99 | 2020-12-02 | `/blog/how-to-secure-subject-area-access-for-specific-users-in-oracle-cloud-hcm/` | How to secure subject area access for specific users in Oracle Cloud HCM | 422 | how-to, oracle-hcm | MIGRATE |
| 100 | 2020-11-09 | `/blog/how-to-solve-incorrect-calculation-of-pre-tax-amount-in-oracle-advanced-benefits/` | How to solve incorrect calculation of pre-tax amount in Oracle Advanced Benefits | 589 | blogs, how-to, oracle-hcm, taxation | MIGRATE |
| 101 | 2020-11-04 | `/blog/expedite-internal-material-transfer-flow-using-purchase-requisition/` | Expedite Internal Material Transfer flow using Purchase Requisition | 764 | blogs, how-to, informative | MIGRATE |
| 102 | 2020-11-02 | `/blog/fusion-tax-regime-to-rate-flow/` | Fusion Tax – Regime to Rate Flow | 934 | blogs, taxation | MIGRATE |
| 103 | 2020-10-13 | `/blog/oracle-cloud-epm-narrative-reporting/` | Oracle Cloud EPM Narrative Reporting | 880 | blogs, informative | MIGRATE |
| 104 | 2020-10-13 | `/blog/oracle-fusion-tax-centralised-solution-for-global-tax-needs/` | Oracle Fusion Tax: A centralised solution for global tax needs | 780 | blogs, taxation | MIGRATE |
| 105 | 2020-09-30 | `/blog/azure-data-factory-low-code-data-driven-platform-in-azure-cloud/` | Azure Data Factory – Low code data driven platform in Azure Cloud | 834 | blogs, informative | MIGRATE |
| 106 | 2020-09-29 | `/blog/how-to-configure-sub-ledger-accounting-for-journal-description-changes/` | How to configure Sub Ledger Accounting for Journal Description Changes | 860 | how-to, informative | MIGRATE |
| 107 | 2020-09-02 | `/blog/oracle-fusion-hcm-for-better-human-resources-management/` | Oracle Fusion Human Capital Management (HCM) for better human resources management | 770 | informative | MIGRATE |
| 108 | 2020-07-23 | `/blog/is-technical-debt-hindering-your-enterprise-growth/` | Is technical debt hindering your enterprise growth? | 507 | informative | MIGRATE |
| 109 | 2019-05-01 | `/blog/gain-confidence-in-oracle-account-reconciliation-cloud-service-arcs/` | Gain Confidence in Oracle Account Reconciliation Cloud Service (ARCS) | 0 | uncategorized | CONFIRM |

## Appendix C – Category archives (24)

| URL | Name | Parent | Posts | Action |
|---|---|---|---|---|
| `/blog/category/articles/` | Articles |  | 0 | CONFIRM-EXCLUDE |
| `/blog/category/articles/higher-education/` | Higher Education | articles | 0 | CONFIRM-EXCLUDE |
| `/blog/category/blogs-business-users/` | For Business Users |  | 43 | MIGRATE |
| `/blog/category/blogs/` | Blogs |  | 79 | MIGRATE |
| `/blog/category/blogs/arcs-blogs/` | ARCS | blogs | 3 | MIGRATE |
| `/blog/category/blogs/artificial-intelligence/` | Artificial Intelligence | blogs | 0 | CONFIRM-EXCLUDE |
| `/blog/category/blogs/cloud-transformation/` | Cloud Transformation | blogs | 14 | MIGRATE |
| `/blog/category/blogs/erp-epm-transformation/` | ERP & EPM Transformation | blogs | 1 | MIGRATE |
| `/blog/category/blogs/financial-expertise/` | Financial Expertise | blogs | 3 | MIGRATE |
| `/blog/category/blogs/genai/` | GenAI | blogs | 0 | CONFIRM-EXCLUDE |
| `/blog/category/blogs/higher-education-blogs/` | Higher Education | blogs | 1 | MIGRATE |
| `/blog/category/blogs/oracle-cloud-ai/` | Oracle Cloud & AI | blogs | 1 | MIGRATE |
| `/blog/category/blogs/oracle-idr/` | Oracle IDR | blogs | 1 | MIGRATE |
| `/blog/category/erp-mastermind-forum/` | ERP Mastermind Forum |  | 3 | MIGRATE |
| `/blog/category/how-to/` | How-to |  | 10 | MIGRATE |
| `/blog/category/ifrs-17/` | IFRS 17 |  | 4 | MIGRATE |
| `/blog/category/informative/` | Informative |  | 31 | MIGRATE |
| `/blog/category/knowledge-articles/` | Knowledge Articles |  | 9 | MIGRATE |
| `/blog/category/managed-support-services/` | Managed Support Services |  | 10 | MIGRATE |
| `/blog/category/microsoft-azure-purview/` | Microsoft Azure Purview |  | 1 | MIGRATE |
| `/blog/category/oracle-hcm/` | Oracle HCM |  | 15 | MIGRATE |
| `/blog/category/ormb/` | ORMB |  | 4 | MIGRATE |
| `/blog/category/taxation/` | Taxation |  | 3 | MIGRATE |
| `/blog/category/uncategorized/` | Uncategorized |  | 6 | MIGRATE |

## Appendix D – Tag archives

205 tags exist (180 with posts, 25 empty). Pattern: `/blog/tag/<slug>/`. Full list in `data/url-inventory.csv` (type = tag).

