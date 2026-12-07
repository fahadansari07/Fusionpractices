# Outstanding items – Fusion Practices Astro migration

Last updated 2026-12-07. Nothing has been deployed or committed. Owner answers so far: host = Cloudflare Pages; LinkedIn = company page; everything else stays on the defaults below.

## A. Decisions needed from the site owner

| # | Decision | Current state in the build | Recommendation |
|---|---|---|---|
| 1 | **Test / draft / duplicate pages** (13 CONFIRM-EXCLUDE rows, Audit §9 #1–2): `/blank-test-page/`, `/sample-page/`, `/ai-reporting-for-oracle-test-1/`, `/hr-and-payroll-test/`, `/fp-homepage-redesign/`, `/user-login/`, 5 duplicate case studies, 2 `*-drafted/` pages | Not built (404). Listed in `src/lib/noindex.mjs` → `excluded` | Enable the 301s in `data/redirects-proposed.csv`. Two content links currently point at excluded duplicates (on `/oracle-ebs-to-erp-cloud/`) – the 301s fix them |
| 2 | **Password-protected items** (Audit §9 #3): posts `configuring-oracle-saas-jwt-authentication`, `oracle-fusion-hcm-phased-implementation-approach`, `reconciling-prepaid-expenses` (empty), `gain-confidence-in-oracle-account-reconciliation-cloud-service-arcs` (empty); page `/unit4-oracle-migration-webinar/` | Not built (404) – the default `draft` handling. Four other posts link to these four posts | Publish (remove from `excluded`), keep unpublished + 301/410, or protect at the host |
| 3 | **Careers application form** (Ninja Forms on 4 job pages, Audit §9 #4) | Role text rendered; no form (Ninja Forms rendered client-side and was not captured). The 4 job pages with the form show no e-mail address, so no "Apply by email" link was added (the `/careers/` hub does show careers@fusionpractices.com for speculative CVs; the BA role shows its own contact) | Zoho form, `mailto:`, or a host form handler – and confirm which roles are still open (most date from 2021–22) |
| 4 | ~~Hosting platform~~ **Decided: Cloudflare Pages** | `public/_redirects` holds real 301s for every row in `migration/redirects-host.csv` (incl. `/contact`, the Yoast sitemap names) and serves `/feed/` from `feed/index.xml`; `public/_headers` sets the RSS content type | Verify on a Pages preview deployment |
| 5 | **Trackers** (Audit §9 #7) | GTM `GTM-5PGSPC3`, GA4 `G-3X4V7WP8KF` and Zoho SalesIQ (IDs copied from the live `<head>`) load only after consent. Jetpack stats, StatCounter, Factors.ai, Leadfeeder, ZoomInfo, iptrack.io and the Facebook SDK are not carried over; the malformed `secure,smart24astute.com` tag is dropped | Confirm the list (`src/config/site.ts`). Clarity runs inside GTM on the live site, so check that the GTM container respects consent |
| 6 | ~~LinkedIn URL~~ **Decided** | Footer and Organization `sameAs` use `https://www.linkedin.com/company/fusion-practices/` | – |
| 7 | **Homepage H1** | "Who We Are" (first slide title) is the H1, styled as before | Confirm wording, or supply a different H1 |
| 8 | **Meta descriptions / homepage `og:title`** (Audit §9 #9) | Reproduced as on WP (≈30 pages without a description) | Owner may supply new copy |
| 9 | **Comments tile on posts** | Dropped (comments not migrated) | Say if exact parity (static "Comments (0)") is wanted |

## B. Missing assets / content

| Item | Detail |
|---|---|
| `/wp-content/uploads/cloudtestmate-white-paper.pdf` | 404 on WordPress too; linked from `/whitepapers/automated-oracle-quarterly-patch-testing-cloudtestmate/`. Needs the PDF from the owner |
| `/wp-content/uploads/2022/07/Planning-and-accounting-capital-expenditure-using-Oracle-Cloud-ERP-and-EPM -400x250.jpg` | 404 on WordPress (filename with a space); the full-size image exists and is used |
| Pop-up 8094 (Popup Maker, slug `login-popup`) | Captured from the live post HTML: "Login with LinkedIn to continue reading the full article of this blog…", auto-opens after 60 s on every post, and passes the LinkedIn profile to Zoho SalesIQ. It depends on the Super Socializer WP plugin's LinkedIn login, which cannot run on a static site, so it is **not reproduced**. Rebuilding it would need a LinkedIn OAuth backend (e.g. a Cloudflare Worker) – owner's call |
| Zoho Campaigns forms | Action URLs, list keys and field names copied from the rendered WP pages. Hidden fields `lD`, `zcld`, `zctd` are empty in the captured markup (Zoho's script may fill them at runtime). **One real test submission per form list should be done by the owner after deployment** – tests here never submit |
| Video facades | Not built: Vimeo/YouTube/SoundCloud iframes load lazily (`loading="lazy"`) instead. A thumbnail facade needs poster images, which WP does not have locally |
| Parallax on the stats band | Not reproduced (static background) |
| Mobile-only Divi modules | `scripts/import.mjs` captured pages at desktop width and skipped modules hidden there, so modules WP shows only on phones are absent (e.g. the "Challenge" / "Benefit" labels on `/oracle-cloud-erp-automated-testing/`). Fix: re-import with a 390 px pass. Affected pages show up in `migration/content-parity.csv` as "missing headings" |
| Post card excerpts | Cards use each post's meta description; WP cards show an auto-excerpt of the post body |

## C. Tests failing today (see ASTRO_STATUS.md, Phase 8)

- `3 Links and assets`: 6 content links to items not built under A1/A2, plus the missing CloudTestMate PDF (B).
- `2 Content parity`: 19 of 202 compared pages flagged, all explained in ASTRO_STATUS.md Phase 8. None is visible desktop content missing; 1 is the mobile-only labels (B).
