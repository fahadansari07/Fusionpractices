# Astro project status – Fusion Practices migration

Phase 0 assessment written on 2026-12-07, before any code change. Phase 8 results are appended at the end.

## 1. Architecture (as found)

| Item | Finding |
|---|---|
| Astro | 7.4.x, `output: static`, `site: https://fusionpractices.com`, `trailingSlash: 'always'`, dev port 4480 |
| Integrations | `@astrojs/sitemap` only (filter drops noindex paths). No RSS, no fonts package, no UI framework |
| TypeScript | `astro/tsconfigs/strict` |
| Content model | **No content collection.** `scripts/import.mjs` rendered every live WP page/post in Chromium, converted the Divi DOM to compact markup (`.s` section, `.r` row, `.c` column, `.m <module>`) with inline computed styles, and saved one JSON per URL in `src/data/pages/` (221 files: 112 pages + 109 posts, incl. the WP post template: hero, meta tiles, content, prev/next, Related Posts) |
| Routing | `src/pages/[...slug].astro` builds every JSON record at its WP path. `src/pages/blog/category/[...slug].astro` builds 24 category archives from `src/data/categories.json`. `404.astro` |
| Layout / SEO | `src/layouts/Base.astro`: title, description, canonical, robots, OG, Twitter, JSON-LD graph (Organization, WebSite + WebPage or BlogPosting) |
| Header / footer | `Header.astro` (sticky navy bar, 3-level dropdown, hover + focus-within, burger < 981 px opens the whole tree), `Footer.astro` (3 columns + socials + copyright). Data in `src/data/nav.ts` (same tree as `navigation.json`, footer typo and EPM link already fixed) |
| Styles | `src/styles/global.css` – plain CSS, no tokens; Poppins from Google Fonts CDN |
| Client JS | Burger toggle only. Sliders are CSS scroll-snap strips; logo carousels are a static logo wall; counters are static numbers |
| Assets | `public/wp-content/uploads/...` with original paths (907 of 1,037 listed files present before Phase 1) |
| Noindex | `src/lib/noindex.mjs` – regex list (test, `-2/`, `-draft`, `user-login`, `form-fill`, `pre-awards`, `thank-you`) |
| Redirects | `/contact/` and `/oracle-cloud-epm/` only |
| Build | `npm run build` → exit 0, 221 + 24 + 404 pages, no warnings of note |

**Decision:** keep this architecture. The captured markup already reproduces WP section order, copy, images, CTA targets and anchors for every page. Rewriting 112 pages into hand-built components would give no extra parity and would risk copy drift. Missing behaviour (sliders, counters, carousel, consent, header states) is added as progressive enhancement on the captured markup. The `blog` content collection from the pack is **not** introduced, because the posts already exist as rendered records. The pack's Markdown has whitespace caveats (Audit §0), while the captured HTML preserves code blocks as rendered. Tag archives use the pack's tag data.

## 2. URL status (MIGRATE / MIGRATE-NOINDEX / CONFIRM pages, posts, categories)

Summary: every page, post and category in the inventory has a built route. **All 180 tag archives (`/blog/tag/<slug>/`) are missing.** `/feed/` is missing. `/blog/` and the legacy Yoast sitemap names have no redirect. "Partial" below means the route exists but needs a fix: an H1 count other than 1, or, on posts, the Related Posts block. That block expands to all 109 posts, and the "Comments (0)" tile links to a non-existent `#respond`.

See table in Appendix 1.

## 3. Components vs WordPress templates (Audit §6)

| WP template | Existing Astro | Status | Action |
|---|---|---|---|
| Page hero (`fullwidth_header`, 55) | `.m.fullwidth_header` captured markup | Correct (static) | Keep |
| Service / solution landing | Captured markup | Correct | Keep |
| Insights whitepaper landing | Captured `.m.code` HTML incl. `#fp-summary` anchors | Correct | Keep |
| Case study / hubs / learning video / legal | Captured markup | Correct | Keep; fix H1 counts |
| Job posting + Ninja Form | Form markup not captured (Ninja renders client-side) | Missing form | Awaiting decision §9 #4 |
| Webinar / event + countdown | `.m.countdown_timer` static | Needs change | Add countdown script |
| Blog post (Theme Builder) | Captured | Needs change | Related = 3 by shared category; drop Comments tile; drop prev/next? (kept – WP shows them, they are not the `/page/2/` links) |
| Blog listing `/blogs/` | All posts rendered; filter buttons link to category archives | Needs change | Client-side tabs All / Business Users / Knowledge Articles over crawlable full list |
| Category archive | Custom navy hero + cards | Correct | Keep |
| Tag archive | — | **Missing** | Add `/blog/tag/[slug]/` |
| Header + mega menu | Sticky navy | Needs change | Transparent → white on scroll, dark logo, per-parent mobile toggles, Esc |
| Footer | Correct, fixes applied | LinkedIn URL to confirm | Keep |
| Certification strip | Captured on homepage only | Correct | Keep |
| Hero / testimonial slider | Scroll-snap, no autoplay/dots | Needs change | Add autoplay + dots + pause + reduced-motion |
| Logo carousel | Static wall | Needs change | CSS marquee |
| Number counters | Static | Needs change | Count-up on view |
| Video | Vimeo/YouTube iframes load up-front (`loading=lazy`) | Acceptable | Keep lazy iframes (facade skipped – no thumbnails without a third-party call) |
| Accordion / toggle | Native `<details>` | Correct | Keep |
| Zoho opt-in forms | 23 forms, live Zoho action + hidden fields preserved | Correct | Keep; never submit in tests |
| Cookie banner / consent loader | — | **Missing** | Add `ConsentBanner`, `src/config/site.ts` |
| Pop-up 8094 | — | Missing | Content unknown (not captured) |

## 4. Gap table (Audit §13 completed)

| Area | WordPress | Existing Astro | Required action |
|---|---|---|---|
| Homepage | 8 sections | All 8 sections captured; no H1; sliders static; "Contact Us" → `/about-us/` | H1 from "Who We Are"; button → `/contact-us/`; slider/counter/carousel JS |
| Internal pages | 112 | 112 built (incl. 13 CONFIRM-EXCLUDE + 1 CONFIRM still built) | Fix H1s; excluded items await decision |
| Blog | 109 posts | 109 built from rendered capture | Fix Related Posts + Comments tile; noindex/draft for password posts pending decision |
| Navigation | 3-level + footer | Data-driven from `nav.ts` | Header scroll states, mobile toggles |
| Images | 1,021 + 18 PDFs | 907 present | Phase 1 download (done: 3 still 404 on WP) |
| Components | 12 templates | Captured markup + CSS | See §3 |
| Animations | sliders, carousel, counters, entrance, parallax | None | Vanilla JS enhancement |
| Responsive | 980/767/479 | 980 only | Add 767/479 tweaks where needed |
| SEO | Yoast per URL | Title/description/canonical/OG/JSON-LD present; `og:locale en_GB`; default OG image = white logo; no BreadcrumbList; no `article:*` times; event flyers not noindex | Align with Audit §11 + inventory robots |
| URL structure | §3 | Identical paths | Add tags, `/feed/`, redirects |
| Forms | Zoho ×22, Ninja ×4 | Zoho preserved; Ninja absent | Decision §9 #4 |
| Third-party | §8 | None loaded | Consent-gated loader; IDs from owner |

## 5. Design / technical issues found

- No design tokens; colours hard-coded (values match Audit §7).
- Poppins loaded from Google Fonts (third-party request before consent).
- Header is always navy and sticky, not transparent → white.
- Default OG image is the white logo (invisible on white previews); Audit asks for `/wp-content/uploads/2023/01/FP_Logo_MS_O_blk.png`.
- 43 pages have 0 or >1 H1 (17 with none, 26 with several; `/financial-services-sector-expertise/` has 11).
- Internal links in content still use `https://fusionpractices.com/...` / `www.` absolute URLs and `/contact/`.
- `/event-flyer-*-2026/` pages are not noindexed (inventory says noindex).
- Password-protected items render a WP password form posting to `wp-login.php`.

## Appendix 1 – Phase 0 per-URL status

| Type | URL | Action | Phase 0 status | Note |
|---|---|---|---|---|
| page | `/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/about-us/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/acceptable-use-policy/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/ai-reporting-for-oracle-test-1/` | CONFIRM-EXCLUDE | Done | Rendered WP capture via catch-all route |
| page | `/automated-reconciliation/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| page | `/awards/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/azure/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| page | `/blank-test-page/` | CONFIRM-EXCLUDE | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/blogs/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/blogs/oracle-cloud-managed-support-what-we-cover/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/bpn-healthnow-release/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/careers/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 5 H1s |
| page | `/careers/business-analyst-and-account-manager/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/careers/job-fresher-chartered-accountant-ca/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/careers/oracle-cloud-technical-fresher/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/careers/oracle-fusion-financials-gl-fah/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/careers/oracle-plsql-expert-with-banking-and-regulatory-reporting/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/azure-data-hub-with-oracle-erp-implementation/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/finance-transformation-and-ifrs17-implementation-for-a-leading-uk-insurer/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/ifrs17-leading-uk-insurer-finance-transformation-case-study/` | CONFIRM-EXCLUDE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/managed-support-services-for-a-global-bank-2/` | CONFIRM-EXCLUDE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/managed-support-services-for-a-global-bank/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/oracle-cloud-erp-and-hcm-implementation-for-a-leading-insurer-2/` | CONFIRM-EXCLUDE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/oracle-cloud-erp-and-hcm-implementation-for-a-leading-insurer-draft/` | CONFIRM-EXCLUDE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/oracle-cloud-erp-and-hcm-implementation-for-a-leading-insurer/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/oracle-cloud-financials-ar-modernisation-vale-glamorgan-council/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| page | `/case-studies/oracle-cloud-financials-implementation-for-a-leading-uk-bank/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/oracle-cloud-hcm-implementation-for-a-leading-uk-bulk-annuity-market-firm/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/oracle-erp-cloud-solution-for-higher-education/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/oracle-financials-implementation-for-insurance/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/pension-insurance-corporation-pic/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/case-studies/sap-to-oracle-cloud-erp-2/` | CONFIRM-EXCLUDE | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/case-studies/sap-to-oracle-cloud-erp/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/cloud-consultancy-services/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| page | `/clouddmate-ai-data-migration/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/contact-us/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/cookie-policy/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/customers/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/data-hub-azure-oracle/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/data-hub-platforms/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| page | `/data-migration-ebs-oracle-cloud-erp/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 3 H1s |
| page | `/erp-mastermind-forum/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/event-flyer-commercial-sector-2026/` | MIGRATE-NOINDEX | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/event-flyer-public-sector-2026/` | MIGRATE-NOINDEX | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/expertise-engineering-construction-industry/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| page | `/finance-transformation-webinar/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 3 H1s |
| page | `/financial-services-sector-expertise/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 11 H1s |
| page | `/form-fill/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| page | `/fp-homepage-redesign/` | CONFIRM-EXCLUDE | Done | Rendered WP capture via catch-all route |
| page | `/fusion-practices-cloudtestmate/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| page | `/fusion-practices-launches-new-oracle-hcm-cloud/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/higher-education-transformation/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/hr-and-payroll-test/` | CONFIRM-EXCLUDE | Done | Rendered WP capture via catch-all route |
| page | `/hr-what-good-looks-like-workshop/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| page | `/ifrs-16/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/ifrs-17-testing-application/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/ifrs-17-think-beyond-csm/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| page | `/ifrs-17-webinar-with-oracle/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 4 H1s |
| page | `/independent-erp-business-change-advisory/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| page | `/infographics/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/insights/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/insights/hesa-reporting-tool/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/insights/hr-and-payroll/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/insights/hr-transformation-uk-higher-education-oracle-cloud-hcm/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/insights/oracle-ai-reporting/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/insights/oracle-cloud-hcm-process-improvement/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/insights/oracle-cloud-optimisation-after-go-live/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/insights/oracle-ppm-research-funding/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/insurance-expertise/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 4 H1s |
| page | `/ir35-regulation-compliance/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/learning-videos/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/learning-videos/developing-a-business-case/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| page | `/learning-videos/how-we-use-agile-to-develop-our-product-offerings/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/learning-videos/ifrs-17-implementation-learnings-and-best-practices/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/learning-videos/migrating-from-unit4-wellcome-trust/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/learning-videos/oracle-financials-cloud-standard-processes-fusion-general-ledger/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/london-office-opening-get-together/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/news-room/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/news-room/g-cloud-13-framework-uk/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/news-room/paul-roberts-business-advisor-for-grantsnow/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/news-room/raytech-and-fusion-practices/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/oracle-ai-webinar/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/oracle-cloud-chatbot-oda-hcm-erp-webinar/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/oracle-cloud-chatbot-oda-hcm-erp/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/oracle-cloud-epm-implementation/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/oracle-cloud-erp-automated-testing/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/oracle-cloud-erp-forum/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/oracle-cloud-financials-implementation-for-a-leading-uk-bank-drafted/` | CONFIRM-EXCLUDE | Done | Rendered WP capture via catch-all route |
| page | `/oracle-cloud-hcm-implementation-for-a-leading-uk-bulk-annuity-market-firm-drafted/` | CONFIRM-EXCLUDE | Done | Rendered WP capture via catch-all route |
| page | `/oracle-cloud-implementation/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/oracle-cloud-managed-support-services/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/oracle-ebs-to-erp-cloud/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| page | `/oracle-erp-mastermind-forum/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/oracle-hcm-cloud-implementation/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/oracle-partner-release/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/ormb/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/podcast/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/privacy-policy/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/products-and-accelerators/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/sample-page/` | CONFIRM-EXCLUDE | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/terms-of-website-use/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/thank-you-ifrs-transition/` | MIGRATE-NOINDEX | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/thank-you-oracle-cloud-implementation/` | MIGRATE-NOINDEX | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/unit4-oracle-migration-webinar/` | CONFIRM | Done | Rendered WP capture via catch-all route |
| page | `/upcoming-events/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/user-login/` | CONFIRM-EXCLUDE | Done | Rendered WP capture via catch-all route |
| page | `/whitepapers/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 0 H1s |
| page | `/whitepapers/automated-oracle-quarterly-patch-testing-cloudtestmate/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/whitepapers/ifrs-17-transformation-thinking-beyond-csm/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| page | `/whitepapers/modernise-uk-higher-education-with-oracle-cloud-erp-hcm-financials/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| post | `/blog/26d-core-hr-release-highlights/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 4 H1s |
| post | `/blog/uk-higher-education-sector-reflections-2026/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/ifrs-18-and-oracle-fusion-erp-impact-on-financial-services/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| post | `/blog/learning-culture-fusion-practices-cloud-erp/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 6 H1s |
| post | `/blog/gen-ai-innovation-champion-vladimir-ajvaz-fusionpractices/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| post | `/blog/oracle-global-payroll-25c-updates/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 6 H1s |
| post | `/blog/oracle-fusion-hcm-25b-payroll-enhancements/` | MIGRATE | Partial | Rendered WP capture via catch-all route; 2 H1s |
| post | `/blog/oracle-fusion-hcm-phased-implementation-approach/` | CONFIRM | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/redwood-oracle-cloud-hcm-financials-impact-roadmap/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-hcm-cloud-journeys-how-it-is-benefiting-employees-and-employers/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-erp-forum-highlight-1/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/hyperion-to-oracle-epm-cloud-roadmap/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/hyperion-to-oracle-epm-cloud/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/erp-end-user-training/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-erp-hcm-sessions/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/change-management-in-oracle-erp-cloud-implementation/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-erp-cloud-benefits-legacy-erp-systems-challenges/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/uk-higher-education-challenges-oracle-erp-hcm-financials/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/implementation-best-practices-oracle-cloud-erp-sap-workday/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-cloud-planning-for-global-erp-rollout/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-erp-cloud-future-of-erp-cloud-the-next-decade/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/six-important-factors-for-choosing-an-oracle-cloud-erp-managed-service-partner-for-your-business/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/13-reasons-to-migrate-erp-system-from-on-premises-to-cloud/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/configuring-oracle-saas-jwt-authentication/` | CONFIRM | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/automated-hesa-staff-submission-with-oracle-cloud-hcm-higher-education-uk/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/key-considerations-when-deploying-global-erp-template-solution-for-roll-out/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/accounts-payable-invoicing-process-for-payments/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/benefits-of-having-a-robust-oracle-saas-managed-service-agreement/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/role-of-business-users-consultant-in-a-successful-erp-implementation/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/six-major-reasons-for-an-erp-implementation-failure/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/importance-of-knowledge-management-in-managed-support-services/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-fusion-cloud-procurement-improving-sourcing-efficiency/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/why-transition-to-fusion-practices-managed-support/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/archiving-oracle-ebs-data-when-moving-to-cloud/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/data-migration-approach-scope-oracle-ebs-to-cloud-erp/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/bank-reconciliation-oracle-cloud-cash-management/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/debt-management-and-recovery-using-oracle-cloud-receivables/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/automating-your-procure-to-pay-processes-using-oracle-cloud-erp/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/planning-and-accounting-capital-expenditure-using-oracle-cloud-erp-and-epm/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/automate-support-ticket-data-warehouse/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/how-to-deliver-statement-of-accounts-using-oracle-cloud-financials-gl/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/fusion-practices-shortlisted-as-finalists-at-the-erp-tech-innovation-award-uk/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/medium-term-planning-using-oracle-planning-and-budgeting-cloud-services-pbcs/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/inter-company-account-reconciliations/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/automate-account-reconciliation-oracle-arcs/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/what-is-an-e-learning-kit-what-will-the-customer-gain-from-these-kits/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/how-to-overcome-bip-report-payload-limitation-for-data-larger-than-10-mb/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/monitor-oracle-erp-hcm-epm-financials/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/fusion-practices-testing-strategy/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/fusion-practices-training-for-oracle-cloud-solution/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/approach-to-workshops-oracle-cloud-scm-procurement-implementation/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/testing-as-a-service-oracle-cloud-hcm-financials-epm/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/fusion-practices-implementation-approach-to-oracle-cloud-scm-procurement/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-financials-regulatory-reporting-banking/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/why-fusion-practices-is-your-ideal-oracle-scm-cloud-implementation-partner/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/key-design-decisions-while-implementing-oracle-cloud-erp/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/entry-exit-criteria-oracle-erp-implementation/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/how-to-call-bip-report-in-oracle-integration-cloud/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-hcm-rest-api-audit-reports/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/automation-oracle-cloud-scm-procurement-solution-automobile-industry/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-cloud-erp-managed-support-governance-structure/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/mitigating-risks-during-oracle-cloud-erp-implementation/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/chips-microsoft-power-apps-error-message/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/data-protection-during-covid-19-norms-for-disease-surveillance-and-contact-tracing/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/fusion-practices-support-model-our-structure-and-how-we-ensure-quality/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/optimizing-incident-management-process-in-implementing-oracle-cloud-erp/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/knowledge-database-oracle-cloud-saas-support/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-erp-cloud-managed-support-services/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/annual-report-oracle-erp-cloud-financials/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-intelligent-document-recognition-idr/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/fusion-practices-ormb-banking/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/using-ormb-to-increase-automation-transparency-controls-accuracy-and-flexibility-in-asset-management-companies/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/delinquency-control-management-through-oracle-revenue-management-and-billing-ormb/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/introduction-to-the-multi-currency-module-in-oracle-revenue-management-and-billing-ormb/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/an-introduction-to-oracle-property-manager-opm/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/how-does-oracle-revenue-management-and-billing-ormb-help-organisations-improve-efficiency/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/the-10-laws-of-on-premises-to-cloud-migration-projects/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-revenue-management-and-billing-ormb-in-healthcare-services/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-revenue-management-and-billing-ormb/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/how-oracle-digital-assistant-can-enhance-the-work-experience-of-your-employees/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/supplier-invoice-to-payments-flow/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/the-importance-of-csm-calculation-in-the-ifrs-17/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/roadmap-to-convert-data-in-payroll-batch-loader-to-hcm-data-loader/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-fusion-invoking-bi-as-webservice/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/workday-hcm-vs-oracle-hcm-a-comparison-of-technical-capabilities/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/ifrs-17-insurance-contracts-discloure-requirements/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/reconciling-prepaid-expenses/` | CONFIRM | Partial | Rendered WP capture via catch-all route; 2 H1s |
| post | `/blog/coexistence-model-oracle-ebs-payroll-integration-with-hcm-cloud/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/ifrs-17-insurance-contracts-level-of-aggregation/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/all-you-need-to-know-about-ifrs-17/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/introduction-to-oracle-integration-cloud-oic/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-integration-cloud-read-file-from-sftp-server/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/reporting-tools-in-oracle-fusion/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-fusion-accounting-hub/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-financial-reporting-compliance-cloud/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/an-introduction-to-absence-plan-carryover-feature-in-oracle-hcm-cloud-application/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/microsoft-azure-purview-is-it-the-unified-data-governance-solution-that-is-best-for-your-organisation/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/payroll-reversal-process-in-oracle-hcm-cloud/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/how-to-secure-subject-area-access-for-specific-users-in-oracle-cloud-hcm/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/how-to-solve-incorrect-calculation-of-pre-tax-amount-in-oracle-advanced-benefits/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/expedite-internal-material-transfer-flow-using-purchase-requisition/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/fusion-tax-regime-to-rate-flow/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-cloud-epm-narrative-reporting/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-fusion-tax-centralised-solution-for-global-tax-needs/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/azure-data-factory-low-code-data-driven-platform-in-azure-cloud/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/how-to-configure-sub-ledger-accounting-for-journal-description-changes/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/oracle-fusion-hcm-for-better-human-resources-management/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/is-technical-debt-hindering-your-enterprise-growth/` | MIGRATE | Partial | Content done; Related Posts lists all posts, Comments tile links to #respond |
| post | `/blog/gain-confidence-in-oracle-account-reconciliation-cloud-service-arcs/` | CONFIRM | Partial | Rendered WP capture via catch-all route; 2 H1s |
| category | `/blog/category/blogs/arcs-blogs/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/articles/` | CONFIRM-EXCLUDE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/blogs/artificial-intelligence/` | CONFIRM-EXCLUDE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/blogs/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/blogs/cloud-transformation/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/blogs/erp-epm-transformation/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/erp-mastermind-forum/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/blogs/financial-expertise/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/blogs-business-users/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/blogs/genai/` | CONFIRM-EXCLUDE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/articles/higher-education/` | CONFIRM-EXCLUDE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/blogs/higher-education-blogs/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/how-to/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/ifrs-17/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/informative/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/knowledge-articles/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/managed-support-services/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/microsoft-azure-purview/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/blogs/oracle-cloud-ai/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/oracle-hcm/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/blogs/oracle-idr/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/ormb/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/taxation/` | MIGRATE | Done | Rendered WP capture via catch-all route |
| category | `/blog/category/uncategorized/` | MIGRATE | Done | Rendered WP capture via catch-all route |

---

# Phase 8 – Results (2026-12-07)

Owner answers: host = **Cloudflare Pages**, LinkedIn = `https://www.linkedin.com/company/fusion-practices/`; all other decisions stay on the defaults in `OUTSTANDING.md` (CONFIRM / CONFIRM-EXCLUDE items not built, no redirects for them yet).

## What was reused, modified, added

| | Files |
|---|---|
| **Reused unchanged** | `src/data/pages/*.json` (captured content), `src/data/categories.json`, `scripts/*.mjs`, `src/pages/404.astro`, `Footer.astro` (data only changed) |
| **Modified** | `src/pages/[...slug].astro`: excluded items, one H1 per page, Related Posts by category, Comments tile dropped, `/blogs/` tabs, homepage Contact Us → `/contact-us/`, homepage testimonial text colour, countdown end time, Zoho email `required`, breadcrumbs, post dates. `src/lib/content.ts`: link normalisation (`www.`/absolute → relative, `/contact/`, `/oracle-cloud-epm/`), card date + categories, `related()`, `postsIn()`. `src/lib/noindex.mjs`: regex list replaced by inventory lists; the old `/test/i` rule wrongly noindexed real "testing" pages and dropped them from the sitemap. `src/layouts/Base.astro`: SEO head (og:locale en_US, default OG image, `article:*` times, robots, favicons 32/180/192, RSS link, BreadcrumbList), self-hosted Poppins, consent banner, enhancement script. `Header.astro`: white + dark logo on scroll, per-parent mobile toggles, Esc, closed menus no longer widen the page. Category route: only categories with posts. `global.css`: tokens, dots, marquee, fade-up, tabs, 767/479 breakpoints. `astro.config.mjs`: `build.format`, redirects. `src/data/nav.ts`: LinkedIn URL |
| **Added** | `src/pages/blog/tag/[slug].astro` + `src/data/tags.json` (180 archives), `src/pages/feed/index.xml.ts` (RSS), `src/components/ConsentBanner.astro`, `src/config/site.ts`, `src/scripts/enhance.ts`, `public/_redirects`, `public/_headers`, logo `FP_logo_B.png`, favicons, 127 downloaded assets, `tests/*`, `playwright.config.ts`, `migration/redirects-host.csv`, `migration/scripts/visual-report.mjs` |
| **Removed** | Nothing deleted. 19 records are filtered out of the build (CONFIRM*, `/pre-awards/` is now a redirect) |
| **Dependencies added** | `@fontsource/poppins`, `@astrojs/rss`; dev: `@playwright/test`, `@astrojs/check`, `typescript` |

## URL status (all 450 inventory rows)

| Type | Inventory | Built at the same path (200) |
|---|---|---|
| page MIGRATE / MIGRATE-NOINDEX | 93 + 4 | 97 – **Done** (4 noindex, out of the sitemap) |
| post MIGRATE | 105 | 105 – **Done** |
| category MIGRATE | 20 | 20 – **Done** |
| tag MIGRATE | 180 | 180 – **Done** |
| CONFIRM / CONFIRM-EXCLUDE (pages, posts, empty terms) | 5 + 13 + 29 | Not built, awaiting decision |
| REDIRECT-EXTERNAL `/pre-awards/` | 1 | 301 → grantsnow.co.uk |

Sitemap: 398 URLs = exactly the indexable MIGRATE rows. The Phase 0 per-URL table (Appendix 1) is superseded: every MIGRATE* row is now Done (one H1 each, posts fixed).

## Commands and results

| Command | Result |
|---|---|
| `node migration/scripts/wp-export.mjs --assets --content` | 1,037 assets: 907 existed, 127 downloaded, 3 × 404 (also 404 on WP). Raw REST JSON for 109 posts / 112 pages |
| `node migration/scripts/capture-wp.mjs` | 207 URLs captured (desktop + 390 px), 0 errors |
| Code-block check (raw REST vs records, 7 technical posts) | No `<pre>`/`<code>` on either side; 0 WP words missing in any of the 7 |
| `npm run build` | Exit 0, 403 pages |
| `npx astro check` | 0 errors, 0 warnings |
| `npx playwright test` (against `astro preview`, http://localhost:4480) | Full run: 53 passed, 3 failed. The 390 px screenshot test timed out (no overflow found); its limit was raised and it **passed** on rerun. Final: **2 failing tests**, listed below |

Per suite:

1. URL parity – **pass**: 402/402 MIGRATE* return 200; CONFIRM* not built; `/blog/`, `/contact/`, `/oracle-cloud-epm/`, `/pre-awards/` redirect; `public/_redirects` has every host redirect. (Real 301 status codes need a Cloudflare preview deployment to verify; `astro preview` serves meta-refresh.)
2. Content parity – **fail (explained)**: 183 ok, 19 flagged, 5 not built. Blog-card listings are excluded on both sides because they differ by design. The flags:
   - 11 form pages (contact, insights, webinars, IR35, IFRS, automated-reconciliation, whitepaper): WP's DOM holds hidden Zoho "Thank you / Please correct" text and field metadata.
   - `/customers/`, `/infographics/`: image-only pages, 12–31 characters.
   - `/blogs/`: hero only after removing cards.
   - `/azure/`: hidden form success heading.
   - `/oracle-cloud-erp-automated-testing/`: mobile-only "Challenge/Benefit" labels → OUTSTANDING.
   - `/data-hub-azure-oracle/`, `/` (5.7 %): icon-font glyphs and testimonial markup differences.
   - **None is visible desktop content missing.** Details: `migration/content-parity.csv`.
3. Links and assets – **fail**: 6 content links to items awaiting decision + the CloudTestMate PDF (404 on WP). No absolute `fusionpractices.com/wp-` refs, no `/contact/` or `/oracle-cloud-epm/` links.
4. SEO – **pass**: one H1, title, canonical, OG on all 402 pages; descriptions where WP had one; robots match inventory; JSON-LD parses; sitemap exact; robots.txt; RSS 20 items.
5. Navigation and interactions – **pass**: hover/keyboard dropdowns + Esc, header scroll state, mobile toggles at 390 px, slider dots + autoplay, marquee, counters, accordions, blog tabs, consent gating (no GTM/GA/SalesIQ request before consent).
6. Forms – **pass**: 22 Zoho forms on 21 pages render with the Zoho action, `CONTACT_EMAIL` and `zc_formIx`; empty submit is blocked by validation; every Zoho request was aborted, so nothing was submitted.
7. Responsive and visual – **pass**: no horizontal overflow at 1440/1024/768/390 on 12 template pages; report `migration/visual-report/index.html`.
8. Console and network – **pass**: 0 console errors from the site and 0 failed same-origin requests on all 402 pages. Vimeo players inside cross-origin iframes log Cloudflare-challenge errors in headless Chromium; those are excluded.
9. Build + `astro check` – **pass**.

## Not done / differs from the prompt (by decision)

- No `blog` content collection: posts stay as rendered captures (see §1). Pages are not re-authored as components; behaviour is added on top of the captured markup.
- Header is sticky (not fixed) and navy at the top, matching the live CSS (`rgba(12,23,62,.97)`), then white on scroll.
- No video click-to-load facades and no stats parallax; pop-up 8094 (LinkedIn login gate) not reproduced. Details in OUTSTANDING.md.
- `/blogs/` shows every post with client-side tabs, no pagination.

**Status: not complete.** Two test suites still fail. Both depend on owner decisions or a missing asset (OUTSTANDING.md A1–A2, B), plus the known mobile-only content gap.
