# Fusion Practices – UI/UX, Animation and Interaction Audit

Inspection date: 8 December 2026
Inspected with: Chrome (desktop viewport 1266 px wide; mobile checks in a 390 px frame)
Sites: Mastek (https://www.mastek.com/), Version 1 (https://www.version1.com/), Fusion Practices Astro dev site (http://localhost:4480/)

Legend: **[OBSERVED]** = seen or verified in the live page (CSS rules, DOM, runtime). **[RECOMMENDED]** = my design recommendation for Fusion Practices. **[UNVERIFIED]** = behaviour seen but underlying technique not confirmed.

---

## 0. Scope and limitations

- Fusion Practices: all 202 internal URLs reachable from the homepage were crawled (status, H1, section structure). 17 representative pages/templates were inspected visually by scrolling top to bottom; the rest share those templates.
- Mastek: homepage, /services/oracle/, /case-studies/, /about-us/, /contact-us/ inspected visually, plus header mega menu and footer. Mastek has 110+ navigation URLs; sub-service and industry pages were not individually inspected.
- Version 1: homepage, /services/, /services/enterprise-applications/reshaping-finance/, /case-studies/, /about-us/, /contact-us/, header mega menu and footer. Mobile homepage checked in a 390 px frame.
- Not verified: Mastek mobile behaviour; Version 1 mobile menu (the burger did not open inside the test frame); Mastek service-page scrollspy (the active tab did not change while scrolling during the test); Mastek contact form (HubSpot form did not render); several Mastek carousels on /services/oracle/ rendered empty during inspection.
- On Version 1 the cookie banner was answered with "Necessary cookies only".

---

## 1. Fusion Practices Astro site – findings

### 1.1 Technology [OBSERVED]
- Astro 7.4.14 (dev server), project root `Fusion-Practices-Astro`.
- Files seen loading: `src/layouts/Base.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/ConsentBanner.astro`, `src/styles/global.css` (~8 KB), `src/scripts/enhance.ts` (~15.6 KB).
- Font: Poppins via `@fontsource/poppins` (300, 400, 400 italic, 500, 600, 700).
- No animation library detected at runtime (no GSAP, AOS, Swiper, Lenis, Lottie, Three.js).
- Brand tokens in global.css: `--fp-navy #1b2750`, `--fp-footer #09122b`, `--fp-footer-bottom #0a1330`, `--fp-hero-overlay rgba(0,13,71,.55)`, `--fp-gold #e09900`, `--fp-yellow #ffcc00`, `--fp-link #2ea3f2`, `--fp-text #666`, `--fp-heading #333`, `--fp-dark #212529`, `--fp-bg-soft #f3f5f7`, `--fp-bg-tint rgba(0,69,122,.06)`, `--fp-radius-btn 8px`, `--fp-container 1200px`, `--fp-header-h 90px`.

### 1.2 Existing animations and interactions [OBSERVED]
| Item | Where | Behaviour |
|---|---|---|
| Hero slider | Home, service pages, product pages | `.m.slider` / `.slide`, autoplay via `setInterval`, dot pagination, horizontal slide. Mid-transition, text is partly pushed off-screen. |
| Logo marquee | Home | `fp-marquee` keyframe, 40 s linear infinite, pauses on hover. |
| Card fade-up | Service cards, blog cards, case-study cards | `.m.blurb.fade`: opacity 0 + translateY(24px) → visible, 0.6 s, via IntersectionObserver in enhance.ts. |
| Counters | Home "300+ projects", Azure stats | `.counter .num` with `[data-end]`, counted with requestAnimationFrame. |
| Header | All pages | Background colour and box-shadow transition 0.4 s on scroll; dropdowns on hover. |
| Buttons | All | `.btn:hover { opacity: .85 }` only. |
| Blog filter | /blogs/ | `button.tab[data-filter]` filters `#blog-list .card`. |
| Reduced motion | global.css | `@media (prefers-reduced-motion: reduce) { * { transition: none !important } }`; one reduced-motion check in enhance.ts. |
| Mobile menu | All | `.burger` with aria-expanded / aria-controls; opens an accordion list. |

### 1.3 Design defects and inconsistencies [OBSERVED]
1. **Stats contrast (high).** Counter numbers carry inline `color: rgb(102,102,102)` and labels are `#333` on the dark navy photo band (home "300+ Cloud transformation projects…", /azure/ stats). Text is close to unreadable.
2. **Header wrapping (high).** At 1266 px, "Industry Solutions", "Products and Accelerators" and "Discover FP" wrap onto two lines; the Products chevron sits far from its label.
3. **Blocked video (high).** Homepage "Products and Accelerators" video shows "Because of its privacy settings, this video cannot be played here". Products are a plain underlined bullet list beside it.
4. **Container misalignment (high).** Banner H1/intro text sits against the left viewport edge on /case-studies/, /blogs/, /news-room/, /customers/, /awards/, and the /products-and-accelerators/ subtitle. About-us and careers hero paragraphs run edge to edge.
5. **Testimonials layout (medium).** Home testimonial is a narrow left column; right half of the section is empty.
6. **In-page anchor nav (medium).** On /oracle-cloud-implementation/ (and case studies) the anchor links wrap to two rows on desktop and become a full-screen vertical list on mobile.
7. **Text-only offering stacks (medium).** /oracle-cloud-implementation/ "Oracle Cloud Offerings" is a long stack of heading + paragraph blocks with large empty gaps; one video area is blank.
8. **Heading colour inconsistency (medium).** "Our Services" navy, "What our clients have to say" black, "Our Recent Blogs" a brighter blue.
9. **Blog filter tabs (medium).** All / Knowledge Articles / For Business Users wrap, with the third tab on its own row.
10. **About-us watermark (low).** Large ghost "Who we are" text behind the heading looks like a rendering artefact.
11. **Contact page H1 (content – flag only).** /contact-us/ H1 reads "Thank You For Reaching Out" on the form page.
12. **Mobile menu (medium).** Opens as a dropdown panel that does not cover the viewport and has no backdrop; hero content shows below it.
13. **Floating widgets (low).** Zoho SalesIQ "Talk to an Expert" bubble plus a second floating icon overlap content bottom-left/right on mobile.
14. **Malformed third-party script (low).** A script is requested from `https://secure,smart24astute.com/js/793812,js` (commas instead of dots); it can never load.
15. **Button feedback (low).** Buttons only dim on hover; no focus-visible styling found.

### 1.4 Broken routes [OBSERVED]
| Broken URL (404) | Linked from |
|---|---|
| /insights/hr-and-payroll | /whitepapers/ |
| /blog/reconciling-prepaid-expenses/ | /blog/ifrs-17-insurance-contracts-discloure-requirements/, /blog/coexistence-model-oracle-ebs-payroll-integration-with-hcm-cloud/ |
| /blog/oracle-fusion-hcm-phased-implementation-approach/ | /blog/oracle-fusion-hcm-25b-payroll-enhancements/, /blog/redwood-oracle-cloud-hcm-financials-impact-roadmap/ |
| /blog/configuring-oracle-saas-jwt-authentication/ | /blog/13-reasons-to-migrate-erp-system-from-on-premises-to-cloud/, /blog/automated-hesa-staff-submission-with-oracle-cloud-hcm-higher-education-uk/ |
| /blog/gain-confidence-in-oracle-account-reconciliation-cloud-service-arcs/ | /blog/is-technical-debt-hindering-your-enterprise-growth/ |
| /contact-us (missing trailing slash) | /case-studies/pension-insurance-corporation-pic/ |
| /oracle-cloud-hcm-implementation-for-a-leading-uk-bulk-annuity-market-firm-drafted/ | /oracle-ebs-to-erp-cloud/ |
| /case-studies/oracle-cloud-erp-and-hcm-implementation-for-a-leading-insurer-draft/ | (draft link; source page not captured) |

### 1.5 Page inventory
**Totals:** 202 URLs crawled → 194 return 200, 8 return 404. Of the 194: 125 blog posts, 11 case studies, 58 other pages.

| # | Page | URL | Template | Visually inspected |
|---|---|---|---|---|
| 1 | Home | / | Home | Yes (full scroll, mobile) |
| 2 | Independent ERP Business Change Advisory | /independent-erp-business-change-advisory/ | Service | Structure |
| 3 | ERP Cloud Implementation | /oracle-cloud-implementation/ | Service (long) | Yes (full scroll, mobile) |
| 4 | Oracle HCM Cloud Implementation | /oracle-hcm-cloud-implementation/ | Service (long) | Structure |
| 5 | Data Hub (Azure + Oracle) | /data-hub-azure-oracle/ | Service | Structure |
| 6 | Managed Support Services | /oracle-cloud-managed-support-services/ | Service | Structure |
| 7 | Oracle EPM Cloud Implementation | /oracle-cloud-epm-implementation/ | Service | Structure |
| 8 | Automated Reconciliation | /automated-reconciliation/ | Service | Structure |
| 9 | Data Migration | /data-migration-ebs-oracle-cloud-erp/ | Service | Structure |
| 10 | Oracle EBS to ERP Cloud | /oracle-ebs-to-erp-cloud/ | Service | Structure |
| 11 | Insurance Expertise | /insurance-expertise/ | Industry | Yes |
| 12 | IFRS 17 Testing Application | /ifrs-17-testing-application/ | Industry | Structure |
| 13 | IFRS 17 – Look beyond CSM | /ifrs-17-think-beyond-csm/ | Industry | Structure |
| 14 | IR35 Regulation Compliance | /ir35-regulation-compliance/ | Industry | Structure |
| 15 | IFRS 16 | /ifrs-16/ | Industry | Structure |
| 16 | Higher Education Transformation | /higher-education-transformation/ | Industry | Structure |
| 17 | Financial Services Sector | /financial-services-sector-expertise/ | Industry | Structure |
| 18 | Products and Accelerators | /products-and-accelerators/ | Product index | Yes |
| 19 | CloudTestMate | /oracle-cloud-erp-automated-testing/ | Product | Yes |
| 20 | Azure | /azure/ | Landing | Yes |
| 21 | Blogs | /blogs/ | Listing | Yes |
| 22 | Blog post (×125) | /blog/… | Article | Yes (1) |
| 23 | Case Studies | /case-studies/ | Listing | Yes |
| 24 | Case study (×11) | /case-studies/… | Case study | Yes (1) |
| 25 | Podcast | /podcast/ | Listing | Structure |
| 26 | Whitepapers | /whitepapers/ | Listing | Structure |
| 27–29 | Whitepaper detail (×3) | /whitepapers/ifrs-17-transformation-thinking-beyond-csm/, /whitepapers/automated-oracle-quarterly-patch-testing-cloudtestmate/, /whitepapers/modernise-uk-higher-education-with-oracle-cloud-erp-hcm-financials/ | Gated content | Structure |
| 30–35 | Insights detail (×6) | /insights/oracle-ai-reporting/, /insights/oracle-ppm-research-funding/, /insights/hesa-reporting-tool/, /insights/oracle-cloud-optimisation-after-go-live/, /insights/oracle-cloud-hcm-process-improvement/, /insights/hr-transformation-uk-higher-education-oracle-cloud-hcm/ | Gated content | Structure |
| 36 | Learning Videos | /learning-videos/ | Listing | Structure |
| 37–41 | Learning video detail (×5) | /learning-videos/migrating-from-unit4-wellcome-trust/, …/how-we-use-agile-to-develop-our-product-offerings/, …/oracle-financials-cloud-standard-processes-fusion-general-ledger/, …/developing-a-business-case/, …/ifrs-17-implementation-learnings-and-best-practices/ | Video | Structure |
| 42 | Webinar | /oracle-cloud-chatbot-oda-hcm-erp-webinar/ | Landing | Structure |
| 43 | Chatbot | /oracle-cloud-chatbot-oda-hcm-erp/ | Landing | Structure |
| 44 | About Us | /about-us/ | Company | Yes |
| 45 | Careers | /careers/ | Company (very long, ~21,000 px) | Yes |
| 46 | Customers | /customers/ | Logo grid | Yes |
| 47 | Awards | /awards/ | Company | Yes |
| 48 | News Room | /news-room/ | Listing | Yes |
| 49–55 | News detail (×7) | /news-room/g-cloud-13-framework-uk/, /news-room/paul-roberts-business-advisor-for-grantsnow/, /news-room/raytech-and-fusion-practices/, /fusion-practices-launches-new-oracle-hcm-cloud/, /bpn-healthnow-release/, /oracle-partner-release/, /fusion-practices-cloudtestmate/ | Article | Structure |
| 56 | Contact Us | /contact-us/ | Contact | Yes (mobile) |
| 57–60 | Legal (×4) | /privacy-policy/, /cookie-policy/, /terms-of-website-use/, /acceptable-use-policy/ | Legal | Structure |

Note: the eleven anchors on /products-and-accelerators/ (#cloudDmate … #grantsnow) and /azure/ (#the-need … #our-clients) are in-page sections, not separate routes.

---

## 2. Mastek – observed design patterns

Technology [OBSERVED]: WordPress + Elementor + Happy Addons, jQuery, Slick carousel, Bootstrap, SmartMenus. Font Titillium Web. `scroll-behavior: smooth`.

| ID | Page / section | Observed behaviour |
|---|---|---|
| M1 | / hero | Muted, looping, autoplaying background video (`bg-vid.mp4`) with soft lilac gradient. Centred rotating headline `.hero-title--rotating`: text split into words and characters; each character starts at translateY(0.9em), opacity 0 and transitions over 520 ms to rest when `.is-enter` is added. Headline swaps between statements. (Per-character stagger delay not verified.) |
| M2 | / below header | Announcement strip (Oracle award + "Learn More") with `backdrop-filter: blur(10px)`. |
| M3 | / "AI For Technology/Business/Data" | Glass cards (`backdrop-filter: blur(20px)`); `.reveal` = opacity 0 + translateY(14px), 0.6 s → `.is-visible`. Hover: card translateY(-4px); arrow-in-circle fills purple (0.3 s) and arrow turns white; nested scrollable quick-link list. |
| M4 | / "Mastek Services" | Two large image cards (Services, Industry) with chip-style link lists; hover lifts card with soft shadow. |
| M5 | / testimonials | Video testimonial carousel; name/role bar over image with play icon; circular prev/next at section top-right. |
| M6 | / success stories | Case cards in a carousel; `.cs-card:hover` translateY(-3px) + shadow `0 11px 42px rgba(16,24,40,.06)`; one card shown with solid navy head. |
| M7 | / partners | Logo marquee `.marquee-track`, 35 s linear infinite, `will-change: transform`, pauses on hover. |
| M8 | Header | White sticky header with shadow. Tabbed mega menu: left column of categories, right panel with heading, description, "Learn more" button and two-column link grid; hovering a category swaps the right panel. "WinAI" nav pill blinks (1.5 s infinite). |
| M9 | /services/oracle/ | Breadcrumb; centred hero with CTA; **sticky dark section sub-nav** with left/right arrows and underline on active item; intro-left / accordion-right layout; customer logo strip; awards card carousel; icon list cards; two-column FAQ accordion grid. |
| M10 | /case-studies/ | Hero with search box + three dropdown filters (Geo, Services, Industries); 3-column grid of 16:9 image cards with category chip. |
| M11 | /about-us/ | Full-bleed photo hero with hexagon line overlay; gradient text headings; decorative squiggles. Visual language differs from the rest of the site. |
| M12 | /contact-us/ | Split hero: headline and copy left, form card right on pastel gradient; office cards with country flags. |
| M13 | Footer | Light background; logo row with circular outlined social icons; four link columns. |

Takeaways for Fusion Practices: tabbed mega menu (M8), sticky section sub-nav (M9), hover lift with arrow-circle fill (M3/M6), edge-paused marquee (M7), filterable case-study grid (M10). Avoid: blinking nav item (M8) and an About page with a different visual language (M11).

---

## 3. Version 1 – observed design patterns

Technology [OBSERVED]: WordPress; GSAP, ScrollTrigger and ScrollToPlugin loaded (no ScrollTrigger instances registered on the homepage at inspection time); Swiper; custom scripts `hero-banner.js`, `industries-carousel.js`, `tile-carousel.js`, `logo-carousel.js`, `card-carousel.js`, `post-items-carousel.js`, `image-accordion.js`. AOS-style rules (`[data-aos="fade-up"]` translate3d(0,100px,0)). Font halyard-display. `scroll-behavior: smooth`.

| ID | Page / section | Observed behaviour |
|---|---|---|
| V1 | / hero | Full-bleed muted looping video; large brand-triangle outline framing the subject; very large left-aligned H1; two pill buttons. Bottom row of four numbered tabs ("01 Welcome", "02 Partners", "03 Report", "04 Report") each with a 3 px progress track (`rgba(255,255,255,.2)`) and teal fill that grows while the slide plays, then auto-advances. Mobile: tabs collapse to a single progress bar; buttons stack full width. |
| V2 | Buttons (site-wide) | Pill button with a circular arrow icon. Hover: icon slides from the left end to the right end, text shifts left, shadow `0 .625rem 1.25rem rgba(3,29,36,.18)`. |
| V3 | / intro | Three dark image cards with headline and "Learn more" arrow. |
| V4 | / and /services/ tiles | `.cta-grid__card`: dark teal tile, line icon, title, copy, "Learn more" + square arrow; background image in corner. Hover: background image scale(1.04); icon colour change. |
| V5 | / industries | Swiper carousel of tall photo cards with gradient overlay and title at bottom; scrollbar line shows position. |
| V6 | / case studies | Centred carousel with overlay text panels and circular prev/next arrows. |
| V7 | / clients | Monochrome logo row. |
| V8 | / insights + news | Intro text left, card carousel right with scrollbar indicator; news list with arrow controls. |
| V9 | / careers, service pages | Image accordion: list on the right; opening an item swaps the image and an SVG triangle frame draws round it via stroke-dashoffset (`--image-accordion-frame-draw-duration: 2000ms`). |
| V10 | Header | Dark fixed header (`.header--sticky`). Full-width dark mega menu; enter keyframe opacity 0→1 with translateY(-1rem)→0, matching exit keyframe; category left, links right, decorative outline triangle. Search, region selector, pill "Contact us" CTA. |
| V11 | /services/ | Hero photo fading into dark background via gradient; three-column intro typography; stacked triangle scroll cue; tile grid. |
| V12 | /services/enterprise-applications/reshaping-finance/ | Hero copy fades in on load (captured mid-fade); large client quote with outline quotation mark; cream feature grid with line icons; image accordion; customer stories carousel. |
| V13 | /case-studies/ | Cream background; title, intro and underline-style search field; two-column large image cards with gradient overlay, "Case Study" pill and date. Hover: `.knowledge-hub__card:hover img { transform: scale(1.1) }`. |
| V14 | /about-us/ | Stats grid with count-up (`data-stats-grid-target`, decimals, runs once – `data-stats-grid-animated`): 30 years, 98% retention, 62 NPS; separated by thin teal vertical rules. |
| V15 | /contact-us/ | Full-bleed motion-blur image; headline, teal sub-headline, "What happens next" list; translucent glass form panel on the right. |
| V16 | Footer | Dark; top rule; four link columns + brand block with tagline and CTA pill; circular teal social icons; legal row. |
| V17 | Backgrounds | Subtle triangle line patterns in section corners (brand motif used as texture). |

Takeaways for Fusion Practices: progress-bar hero navigation (V1), sliding-icon button (V2), image-zoom tiles (V4/V13), image accordion with drawn brand frame (V9), animated mega menu enter/exit (V10), count-up stats with dividers (V14), glass contact panel (V15), brand shape used as quiet texture (V17).

---

## 4. Advanced techniques – suitability

| Technique | Seen at | Suitable for FP? | Complexity | Performance impact |
|---|---|---|---|---|
| Background video hero | M1, V1 | Optional – only with a short, compressed brand clip and poster; not on mobile data saver | Medium | High if unoptimised |
| Glassmorphism (backdrop-filter) | M2, M3, V15 | Yes, sparingly (contact form, announcement strip) | Low | Medium on low-end mobile |
| Character/word split headline | M1 | Yes, word-level for Poppins | Low | Low |
| Progress-bar slider nav | V1 | Yes (hero, testimonials) | Low | Low |
| SVG stroke draw | V9 | Yes, with FP rounded-square motif | Medium | Low |
| Logo marquee | M7 | Already present – refine | Low | Low |
| Sticky section sub-nav + scrollspy | M9 | Yes – service & case study pages | Medium | Low |
| Count-up stats | V14 | Already present – fix and refine | Low | Low |
| GSAP / ScrollTrigger | V (loaded) | Not needed for recommended scope | – | Adds ~70 KB |
| WebGL / Three.js / particles / Lottie / custom cursor / magnetic buttons | Not observed | No | – | – |
| Section pinning / horizontal scroll | Not observed | No | – | – |
