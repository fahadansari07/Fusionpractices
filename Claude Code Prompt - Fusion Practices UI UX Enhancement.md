# Claude Code Prompt – Fusion Practices Astro UI/UX and Motion Enhancement

You are working inside the existing **Fusion Practices Astro project** (local dev URL: http://localhost:4480/). Your job is to raise the site to a premium, enterprise-grade visual and interaction standard by adding meaningful motion, micro-interactions and layout fixes. You are **not** rebuilding the site, changing the brand, or rewriting content.

Everything below was derived from a hands-on audit (8 Dec 2026) of the running Astro site and two reference sites (Mastek, Version 1). Reference IDs such as `M3` or `V9` point to observed competitor behaviour; you do not need to visit those sites. Every behaviour you must build is fully specified here.

---

## 0. Ground rules (read first)

1. Work inside the existing Astro project. Do not rebuild from scratch.
2. Before changing anything, inspect: `package.json`, `astro.config.*`, `src/layouts/Base.astro`, `src/components/` (Header.astro, Footer.astro, ConsentBanner.astro and all others), `src/pages/`, content collections, `src/styles/global.css`, `src/scripts/enhance.ts`. Write a short summary of the structure, then a **phased plan**, then wait for my approval before executing Phase 1.
3. Create a new branch, e.g. `feature/ui-motion-enhancements`. Do not merge, rebase onto, or overwrite other branches. Do not push or deploy. Commit per phase with clear messages.
4. Preserve: the logo, brand colours, Poppins typography, all business content, navigation structure, URLs, SEO metadata, structured data (JSON-LD), analytics/consent behaviour, form submission logic.
5. Do not remove working functionality. Do not replace working animations unless this document says why.
6. Reuse existing components; extend `enhance.ts` or split it into small modules rather than adding a framework.
7. **No new animation dependencies by default.** Use CSS transitions/keyframes, IntersectionObserver, requestAnimationFrame and Astro `<script>` modules. Do not add GSAP, Framer Motion, AOS, Swiper, Lottie or Three.js. If you believe one is truly necessary, stop and ask.
8. Animate only `transform` and `opacity` (and `clip-path`/`stroke-dashoffset` where stated). Never animate width/height/top/left on scroll.
9. Every animation must have a `prefers-reduced-motion: reduce` path (content shown in final state, no movement, carousels not auto-advancing).
10. Content must be visible without JavaScript: gate "hidden before reveal" styles behind an `html.js` class set by an inline script in `<head>`.
11. Copy issues flagged below are **report-only** — list them for me; do not edit copy.

---

## 1. Project background and existing architecture (as observed)

- Astro 7.4.14. Layout `src/layouts/Base.astro`; components `Header.astro`, `Footer.astro`, `ConsentBanner.astro`; styles `src/styles/global.css` (~8 KB); behaviour `src/scripts/enhance.ts` (~15.6 KB).
- Font: Poppins via `@fontsource/poppins` (300, 400, 400 italic, 500, 600, 700).
- `enhance.ts` currently handles: sliders (`.m.slider` / `.slide`, autoplay with `setInterval`), counters (`.counter .num` with `[data-end]`, requestAnimationFrame), card fade-in (`.m.blurb:not(.dark)` via IntersectionObserver), blog filtering (`button.tab[data-filter]` on `#blog-list .card`), plus one `prefers-reduced-motion` check. Markup classes look migrated from WordPress/Divi (`.m`, `.blurb`, `.slider`, `.s`).
- Existing CSS motion: `fp-marquee` (logo strip, 40 s linear infinite, paused on hover); `.m.blurb.fade` (opacity 0 + translateY 24px → visible, 0.6 s); header background/box-shadow transition 0.4 s; `.btn:hover { opacity: .85 }`; reduced-motion rule `* { transition: none !important }`.
- Brand tokens (keep, extend — do not rename):
  `--fp-navy #1b2750`, `--fp-footer #09122b`, `--fp-footer-bottom #0a1330`, `--fp-hero-overlay rgba(0,13,71,.55)`, `--fp-gold #e09900`, `--fp-yellow #ffcc00`, `--fp-link #2ea3f2`, `--fp-text #666`, `--fp-heading #333`, `--fp-dark #212529`, `--fp-bg-soft #f3f5f7`, `--fp-bg-tint rgba(0,69,122,.06)`, `--fp-radius-btn 8px`, `--fp-container 1200px`, `--fp-header-h 90px`.

---

## 2. Brand and design restrictions

- Primary palette: navy (`--fp-navy`, footer navies), yellow `#ffcc00` as the accent/CTA colour, gold `#e09900` as hover/secondary accent, white and `--fp-bg-soft` for light sections. Do not introduce new brand colours. You may add neutral alpha variants (e.g. `rgba(27,39,80,.08)`) as tokens.
- Typography: Poppins only. Standardise the heading colour to `--fp-navy` on light backgrounds and white on dark (currently inconsistent: "Our Services" navy, "What our clients have to say" black, "Our Recent Blogs" bright blue).
- Brand motif for decoration: the rounded-square "P" mark of the logo. Use it (outline only, 1 px, ≤ 8% opacity) as a quiet texture, the way Version 1 uses its triangle (V17). Do not copy any competitor's shapes, gradients or layouts.
- No particles, 3D objects, WebGL, custom cursors, magnetic buttons, blinking elements, scroll-jacking, section pinning or horizontal scroll sections.

---

## 3. Complete list of website pages

194 live routes (8 broken – see §3.2). Apply changes by **template**, then spot-check every listed page.

### 3.1 Pages by template
- **Home:** `/`
- **Service (long-form, hero slider + anchor nav):** `/oracle-cloud-implementation/`, `/oracle-hcm-cloud-implementation/`, `/independent-erp-business-change-advisory/`, `/data-hub-azure-oracle/`, `/oracle-cloud-managed-support-services/`, `/oracle-cloud-epm-implementation/`, `/automated-reconciliation/`, `/data-migration-ebs-oracle-cloud-erp/`, `/oracle-ebs-to-erp-cloud/`
- **Industry/solution:** `/insurance-expertise/`, `/ifrs-17-testing-application/`, `/ifrs-17-think-beyond-csm/`, `/ir35-regulation-compliance/`, `/ifrs-16/`, `/higher-education-transformation/`, `/financial-services-sector-expertise/`
- **Products:** `/products-and-accelerators/` (anchors `#cloudDmate #cloudtestmate #cloudreportmate #fusioniq #fusionchangeintelligence #fusionalign #fusiondayone #impactiq #fusionhorizon #grantsnow`), `/oracle-cloud-erp-automated-testing/` (CloudTestMate)
- **Landing:** `/azure/` (anchors `#the-need #why-now #our-solution #our-approach #our-accelerators #our-clients`), `/oracle-cloud-chatbot-oda-hcm-erp-webinar/`, `/oracle-cloud-chatbot-oda-hcm-erp/`
- **Listings:** `/blogs/`, `/case-studies/`, `/news-room/`, `/podcast/`, `/whitepapers/`, `/learning-videos/`, `/customers/`, `/awards/`
- **Article:** 125 × `/blog/*`; news details `/news-room/g-cloud-13-framework-uk/`, `/news-room/paul-roberts-business-advisor-for-grantsnow/`, `/news-room/raytech-and-fusion-practices/`, `/fusion-practices-launches-new-oracle-hcm-cloud/`, `/bpn-healthnow-release/`, `/oracle-partner-release/`, `/fusion-practices-cloudtestmate/`
- **Case study detail:** 11 × `/case-studies/*`
- **Gated content / video:** `/whitepapers/*` (3), `/insights/*` (6), `/learning-videos/*` (5)
- **Company:** `/about-us/`, `/careers/`
- **Contact:** `/contact-us/`
- **Legal:** `/privacy-policy/`, `/cookie-policy/`, `/terms-of-website-use/`, `/acceptable-use-policy/`

### 3.2 Broken routes (report; fix only the trivial one)
| 404 URL | Linked from | Action |
|---|---|---|
| `/contact-us` | `/case-studies/pension-insurance-corporation-pic/` | **Fix**: change link to `/contact-us/` |
| `/insights/hr-and-payroll` | `/whitepapers/` | Report |
| `/blog/reconciling-prepaid-expenses/` | `/blog/ifrs-17-insurance-contracts-discloure-requirements/`, `/blog/coexistence-model-oracle-ebs-payroll-integration-with-hcm-cloud/` | Report |
| `/blog/oracle-fusion-hcm-phased-implementation-approach/` | `/blog/oracle-fusion-hcm-25b-payroll-enhancements/`, `/blog/redwood-oracle-cloud-hcm-financials-impact-roadmap/` | Report |
| `/blog/configuring-oracle-saas-jwt-authentication/` | `/blog/13-reasons-to-migrate-erp-system-from-on-premises-to-cloud/`, `/blog/automated-hesa-staff-submission-with-oracle-cloud-hcm-higher-education-uk/` | Report |
| `/blog/gain-confidence-in-oracle-account-reconciliation-cloud-service-arcs/` | `/blog/is-technical-debt-hindering-your-enterprise-growth/` | Report |
| `/oracle-cloud-hcm-implementation-for-a-leading-uk-bulk-annuity-market-firm-drafted/` | `/oracle-ebs-to-erp-cloud/` | Report (likely should point to the published case study) |
| `/case-studies/oracle-cloud-erp-and-hcm-implementation-for-a-leading-insurer-draft/` | find source with grep | Report |

Also report: a third-party script tag requests `https://secure,smart24astute.com/js/793812,js` (commas instead of dots) and can never load.

### 3.3 Copy issues (report only, do not change)
- `/contact-us/` H1 reads "Thank You For Reaching Out" on the form page.

---

## 4. Foundation: motion system (Phase 1)

### 4.1 Motion tokens (add to global.css `:root`)
```css
--fp-ease-out: cubic-bezier(0.22, 1, 0.36, 1);      /* entrances, hovers */
--fp-ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);   /* slides, panels */
--fp-dur-xs: 150ms;  /* colour changes */
--fp-dur-sm: 250ms;  /* hovers, dropdowns */
--fp-dur-md: 450ms;  /* card hover image zoom, panel crossfades */
--fp-dur-lg: 700ms;  /* scroll reveals, hero entrance */
--fp-stagger: 80ms;  /* 50ms below 768px */
--fp-reveal-distance: 24px; /* 16px below 768px */
--fp-shadow-1: 0 2px 8px rgba(9,18,43,.06);
--fp-shadow-2: 0 14px 40px rgba(9,18,43,.12);
--fp-radius-card: 12px;
```

### 4.2 Reveal utility (replaces and generalises `.m.blurb.fade`)
Create `src/scripts/motion/reveal.ts` (imported once from Base.astro) and CSS in global.css.

Markup API (data attributes so Astro components stay clean):
- `data-reveal="fade-up" | "fade" | "fade-left" | "fade-right" | "scale" | "mask"`
- `data-reveal-delay="160"` (ms, optional)
- `data-stagger` on a parent: children with `data-reveal` get sequential delays of `index × var(--fp-stagger)`, capped at 6 steps (480 ms) so long grids do not drag.

Behaviour: "Implement a scroll-triggered reveal. When an element's top crosses 85% of the viewport height (IntersectionObserver, `rootMargin: '0px 0px -15% 0px'`, threshold 0), add `.is-revealed`. Before that, under `html.js`, the element is at opacity 0 and translated by `--fp-reveal-distance` in the variant's direction (fade-up: +Y; fade-left: −X 32px; fade-right: +X 32px; scale: scale(.96); mask: `clip-path: inset(0 0 100% 0)` → `inset(0)`). Transition `opacity var(--fp-dur-lg) var(--fp-ease-out), transform var(--fp-dur-lg) var(--fp-ease-out)` (mask: clip-path 900 ms). Run once: unobserve after reveal. Elements already in the viewport on load reveal immediately with their stagger. On reduced motion, skip observation and show everything." 

Keep the existing `.m.blurb.fade` working by mapping it to `data-reveal="fade-up"` (or leave it and have the new utility also pick up `.m.blurb.fade`). Do not run two observers on one element.

### 4.3 Shared scheduler rules
- One IntersectionObserver per behaviour type, not per element.
- Pause all auto-advancing carousels and marquees when `document.hidden` is true and when they are scrolled out of view.
- Re-initialise on `astro:page-load` if View Transitions are adopted (§13).

### 4.4 Global fixes in Phase 1 (high priority)
1. **Container alignment.** Banner/hero text on `/case-studies/`, `/blogs/`, `/news-room/`, `/customers/`, `/awards/`, `/products-and-accelerators/` (subtitle), `/about-us/` and `/careers/` heroes sits against the viewport edge. Wrap all hero/banner content in the standard container (`max-width: var(--fp-container); padding-inline: clamp(16px, 4vw, 32px); margin-inline: auto`).
2. **Stats contrast.** Counter numbers carry inline `color: rgb(102,102,102)` and labels are `#333` on a dark navy photo band (home "300+ Cloud transformation projects delivered" section, `/azure/` stats). Remove the inline colours (in the source data/component) and style: numbers white, 56–64 px desktop / 40 px mobile, weight 700, `font-variant-numeric: tabular-nums`; the suffix (`+`, `bn+`) in `--fp-yellow`; labels `rgba(255,255,255,.85)` 16 px. Verify ≥ 4.5:1 contrast for labels.
3. **Heading colour consistency** (§2).
4. **About-us ghost watermark** "Who we are" behind the heading: remove it, or if intentional reduce to ≤ 6% opacity and keep it behind content without overlapping the real H2.
5. **Focus styles.** Add `:focus-visible { outline: 3px solid var(--fp-yellow); outline-offset: 3px; border-radius: inherit; }` for links, buttons, tabs, cards; on yellow buttons use a navy outline.

---

## 5. Buttons and CTAs (Phase 1) — inspired by V2, M3

Create/extend a `Button.astro` (or restyle `.btn`) with variants `primary` (yellow bg, navy text), `secondary` (navy bg, white text), `outline` (transparent, 2 px border currentColor), `ghost-link` ("Know More"/"Read more" text links). Keep existing class names working.

- Shape: radius `var(--fp-radius-btn)` (8 px, existing). Padding 12 px 24 px; min height 48 px (touch target).
- Arrow icon: inline SVG arrow (16 px) after the label in a 28 px circle (primary: navy circle with yellow arrow; secondary: yellow circle with navy arrow).
- **Hover/focus:** "Background shifts from `--fp-yellow` to `--fp-gold` over `--fp-dur-sm`; the arrow circle translates 4 px right and the arrow inside translates a further 2 px with `--fp-ease-out`; the button lifts `translateY(-2px)` and gains `--fp-shadow-2` at 50% strength. On press (`:active`) it returns to `translateY(0)` in 100 ms." Remove the old opacity-only hover.
- Text links ("Know More", "Read More", "View All Posts"): underline drawn from left on hover — `background: linear-gradient(currentColor,currentColor) 0 100% / 0 2px no-repeat`, transitioning `background-size` to `100% 2px` over 300 ms; trailing arrow translates 4 px.
- Header "Contact" CTA: same primary style, compact (40 px height).
- Touch devices (`@media (hover: none)`): no lift; only the pressed state.

---

## 6. Header and navigation (Phase 2) — inspired by M8, V10

### 6.1 Desktop header
- **Fix wrapping:** nav labels must stay on one line (`white-space: nowrap`). At 1266 px "Industry Solutions", "Products and Accelerators" and "Discover FP" currently wrap and the Products chevron is detached. Tighten gaps (`gap: clamp(12px, 1.4vw, 28px)`), nav font 15 px/500, chevron 4 px after label inside the same inline-flex. Switch to the burger layout below the width where the labels no longer fit (test; likely ≤ 1200 px).
- **Scroll states:** On pages whose first section is a dark hero, the header starts transparent with white logo variant (if a white logo asset exists; otherwise keep the current treatment) and white links. After 24 px of scroll it becomes solid white with `--fp-shadow-1`, navy links, and its height reduces from 90 px to 72 px. Transition background, box-shadow, height and logo scale (0.9) over 300 ms `--fp-ease-out`. Pages with light heroes use the solid state from the start. Keep `--fp-header-h` in sync (CSS variable updated by class) so anchor offsets stay correct.
- **Hide-on-scroll-down (optional enhancement):** after 600 px, scrolling down > 8 px hides the header (`translateY(-100%)`, 300 ms); any scroll up reveals it. Never hide while a menu is open or focus is inside the header.
- **Nav link hover:** 2 px yellow underline grows from the centre (scaleX 0→1, 250 ms), text colour to `--fp-navy` (solid state) or stays white (transparent state). Active page section keeps the underline.

### 6.2 Dropdowns and mega menus
- **Animation (V10):** panel enters with opacity 0→1 and translateY(-8px)→0 over 220 ms `--fp-ease-out`; exits in 160 ms reverse. Link items inside stagger 30 ms each (max 8).
- **Hover intent:** open after 80 ms hover, close 150 ms after the pointer leaves (prevents flicker when moving diagonally).
- **Keyboard/a11y:** top items are `<button aria-expanded aria-controls>` (links stay links); Enter/Space/ArrowDown opens; Esc closes and returns focus; Tab moves through panel; click outside closes.
- **Mega menu for "Products and Accelerators" (M8 tabbed pattern, adapted):** panel width ~760 px. Left column: the 10 product names. Right column: the hovered/focused product's short description (reuse the existing one-line description from `/products-and-accelerators/` — no new copy), a small thumbnail (existing product image), and a "Know More" link to the existing anchor URL. Hovering/focusing a left item crossfades the right panel (opacity + 8 px translateX, 200 ms). Default selection: first product.
- **Services** dropdown: same two-column treatment with the 5 service links and their existing one-line summaries; **Industry Solutions, Azure, Insights, Discover FP** keep a simple list panel with the new animation.
- Active item indicator in the left column: 3 px yellow bar that slides vertically to the hovered item (transform translateY, 200 ms).

### 6.3 Mobile navigation
Current: burger opens a dropdown that does not cover the viewport and has no backdrop.
- Full-height panel sliding in from the right (`translateX(100%)` → 0, 320 ms `--fp-ease-in-out`), width `min(420px, 100vw)`, navy background, white text; backdrop `rgba(9,18,43,.5)` fading in 200 ms; body scroll locked; focus trapped; Esc and backdrop tap close.
- Burger morphs to X: top/bottom bars rotate ±45° and translate to centre, middle bar fades, 250 ms.
- Sub-menus are accordions: chevron rotates 180°, panel height animated with the `grid-template-rows: 0fr → 1fr` technique (250 ms) — no JS height measuring.
- Menu items stagger in (opacity + 12 px translateX, 40 ms steps) when the panel opens.
- Contact CTA pinned at the bottom of the panel, full width.

---

## 7. Hero sections (Phase 3) — inspired by M1, V1, V11

### 7.1 Home hero slider (4 slides: image card left, text right)
Keep the existing slides and content. Changes:
- **Transition:** replace the full horizontal slide (which pushes text off-screen mid-transition) with a crossfade: outgoing slide fades to 0 and moves −24 px X over 450 ms; incoming slide fades in and moves from +24 px to 0 over 600 ms `--fp-ease-out`, starting 150 ms after the outgoing begins. Stack slides with CSS grid (`grid-area: 1/1`) so height never jumps.
- **Text entrance per slide (M1, adapted to words):** split the headline into words server-side or at init (wrap each word in `<span class="w"><span>word</span></span>`, keep the original text in `aria-label` on the heading and `aria-hidden="true"` on the spans). Each inner span rises from translateY(110%) inside an overflow-hidden wrapper to 0 over 600 ms `--fp-ease-out`, staggered 50 ms per word. Paragraph fades up 300 ms after the headline starts; button 120 ms after that.
- **Image card:** fades in and scales from 1.04 to 1 over 900 ms. The small floating badge card (e.g. "AI-POWERED SOLUTIONS") enters 400 ms later sliding up 16 px, then floats gently (translateY 0 ↔ −6 px, 6 s ease-in-out infinite). No float on reduced motion.
- **Navigation (V1):** replace dots with numbered progress tabs: "01 … 04" plus the slide's short label (derive from the existing headline, first 3–4 words, or slide title field if present). Each tab has a 3 px track `rgba(255,255,255,.2)` and a yellow fill whose `transform: scaleX()` runs from 0 to 1 over the autoplay interval (keep the current interval; 6–7 s if none). Clicking a tab jumps to that slide. Mobile (< 768 px): show a single progress bar plus "01 / 04" counter.
- **Autoplay rules:** pause on hover, on focus within, when out of view, and when the tab is hidden; resume on leave. Reduced motion: no autoplay, slides change only on click with an instant crossfade.
- **Background:** add a slow ambient gradient on the navy hero — a pseudo-element with two large radial gradients (navy-lighter `rgba(46,163,242,.12)` and `rgba(255,204,0,.06)`) drifting via transform (translate 0 → 4%, scale 1 → 1.08) over 18 s, alternate, infinite. Add the rounded-square logo outline motif at ≤ 8% opacity bottom-right. Disable drift on reduced motion and on screens < 768 px.
- **Scroll cue:** small animated chevron/mouse indicator centred at the hero bottom (2 s loop, 6 px travel), hidden after first scroll, hidden on mobile.
- **Hero → next section:** the logo marquee section directly below gets a 1 px top border `rgba(27,39,80,.08)` and starts its reveal as the hero leaves.
- Hero first image: `loading="eager"`, `fetchpriority="high"`, explicit width/height. Other slides: lazy.

### 7.2 Inner-page heroes (service, product, industry, landing)
Create/standardise a `PageHero.astro` with: breadcrumb (Home › Section › Page, using existing nav labels; add BreadcrumbList JSON-LD only if none exists), H1, intro, optional CTA, optional background image.
- Background image fades into navy from left to right (V11): `linear-gradient(90deg, var(--fp-navy) 0%, rgba(27,39,80,.85) 45%, rgba(27,39,80,.2) 100%)` over the photo, keeping existing `--fp-hero-overlay` where it is used.
- Entrance on load: breadcrumb fade 300 ms; H1 word-rise (same as 7.1) starting at 100 ms; intro fade-up at 350 ms; CTA at 450 ms. Background image scale 1.06 → 1 over 1.4 s.
- Service pages with an existing hero slider: apply 7.1's crossfade and progress navigation; long centred headlines get `max-width: 22ch` and `text-wrap: balance`.

### 7.3 Listing heroes (`/blogs/`, `/case-studies/`, `/news-room/`, `/customers/`, `/awards/`, `/podcast/`, `/whitepapers/`, `/learning-videos/`)
Use `PageHero` in a compact variant (min-height 280 px desktop / 200 px mobile), container-aligned title (fixes the edge-flush bug), intro line, and the same entrance.

---

## 8. Scroll-based animation specifications (Phase 3–4)

| Element | Spec |
|---|---|
| Section headings (H2 + intro) | `data-reveal="fade-up"`; intro 100 ms after heading. |
| Card grids (services, blogs, case studies, news, product tiles) | Parent `data-stagger`; each card `fade-up`; stagger 80 ms (50 ms mobile), max 6 steps. |
| Two-column image/text blocks (service pages, products, insurance) | Image `data-reveal="mask"` (clip-path reveal from bottom, 900 ms) and text `fade-left`/`fade-right` toward the image, 120 ms after. Alternate sides follow the existing layout. |
| Image parallax (optional, desktop only) | Inside the mask wrapper, image translates Y from +4% to −4% across its pass through the viewport using a single rAF-throttled scroll listener reading `getBoundingClientRect` only for elements currently intersecting. Off on mobile and reduced motion. Max 3 per page. |
| Stats bands | See §11. |
| Logo marquee | Continues; see §12.2. |
| "How do we make a difference" 01–04 (about-us) | Keep the numbers static (no count-up); items `fade-up` staggered 100 ms; a 1 px yellow rule above each item draws `scaleX(0→1)` from the left over 600 ms when revealed. |
| FAQ / long text blocks | Fade only (no translate) to avoid motion fatigue on text-heavy pages. |
| Footer | No reveal (avoids content jumping at page end). |

Section background transitions: alternate light sections between white and `--fp-bg-soft`; do not animate background colours on scroll.

---

## 9. Hover and micro-interaction specifications (Phase 3–4)

### 9.1 Cards (services, products, industries) — M3, M6, V4
"On hover (pointer devices only), the card lifts by 4 px (`translateY(-4px)`) and its shadow transitions from `--fp-shadow-1` to `--fp-shadow-2` over `--fp-dur-sm` with `--fp-ease-out`. The card image, clipped by an `overflow: hidden` wrapper with `--fp-radius-card` top corners, scales from 1 to 1.05 over `--fp-dur-md`. The title colour moves to `--fp-navy` (if not already) and a 3 px yellow bar at the card's top edge grows `scaleX(0 → 1)` from the left over 300 ms. If the card has a link, the trailing arrow inside a 32 px circle fills from transparent to yellow and translates 4 px right (M3). The whole card is clickable via a stretched-link pseudo-element on the primary link (keep one link per card for a11y)." Apply equivalent `:focus-within` styles.

### 9.2 Image overlay cards (case studies, industries) — V5, V13
"Image fills the card (aspect 4:3 desktop, 16:10 mobile) with a navy gradient overlay `linear-gradient(to top, rgba(9,18,43,.92) 0%, rgba(9,18,43,.4) 55%, transparent 100%)`. Category chip (yellow bg, navy text, 12 px, uppercase, 4 px radius) top-left; title white bottom-left. Hover: image scales 1 → 1.06 over 600 ms; overlay darkens 10%; a 'Read case study →' line slides up 12 px and fades in under the title over 300 ms (on touch devices it is always visible)."

### 9.3 Blog cards
Lift + image zoom as 9.1; category meta limited to 2 lines (`-webkit-line-clamp: 2`) — currently up to 4 lines of categories push titles down; title 2–3 line clamp; excerpt 3 line clamp; equal heights via grid `align-items: stretch`; date and first category only on the card.

### 9.4 Icons
Line icons in feature lists rotate −6° and scale 1.08 on card hover (200 ms). No continuous icon animation.

### 9.5 Footer links
Underline-draw from left (as §5 text links) and `translateX(2px)` over 200 ms; colour to `--fp-yellow`. The yellow bullet dots before footer links scale 1 → 1.4 on hover.

### 9.6 Social icons
Render LinkedIn, YouTube, Twitter, Instagram (currently text links) as 40 px circular icon buttons with accessible names: outline `rgba(255,255,255,.3)` → filled yellow with navy icon on hover, 200 ms, plus `translateY(-2px)`.

### 9.7 Not to implement
Custom cursors, magnetic buttons, tilt-on-mouse cards, blinking/pulsing nav items (M8 "WinAI" blink is an anti-pattern).

---

## 10. Product and service sections (Phase 3–4)

### 10.1 Home "Products and Accelerators" (high priority)
Current: an embedded video that shows "Because of its privacy settings, this video cannot be played here" plus a plain underlined bullet list of 10 products.
- Replace the list with an **interactive product showcase** (M8 tab logic, V9 image-accordion feel): left column = vertical tab list of the 10 products (`role="tablist"`, arrow-key navigation); right column = panel with the product's existing image, tagline, 3 existing bullets and "Know More" link to `/products-and-accelerators/#anchor`. Content is pulled from the same source that renders `/products-and-accelerators/` (do not duplicate copy by hand).
- Switching: outgoing panel fades out 150 ms; incoming panel fades in and slides 12 px up over 350 ms; image does a clip-path reveal from left (`inset(0 100% 0 0)` → `inset(0)`) over 600 ms. Active tab: yellow 3 px left bar sliding to the active item (200 ms), navy bold label.
- Auto-rotation: none (user-driven).
- Mobile: becomes an accordion (one open at a time, `grid-template-rows` height animation 300 ms), image above text.
- Video: move it into a "Watch overview" button that opens a lightweight modal with a click-to-load facade (poster image + play button; the iframe is only injected on click). Report to me that the embed's privacy/domain whitelist must allow fusionpractices.com — this is a hosting setting, not code.

### 10.2 `/products-and-accelerators/`
Ten alternating image/text sections. Add:
- A sticky product sub-nav (see §10.4) listing the 10 products.
- Mask reveal on each image and fade-in for text (§8). Floating label cards on product images (e.g. the small "AUTOMATED VALIDATION" style overlays already in the images) are part of the images — do not animate them separately.
- Fix the hero subtitle alignment (§4.4).

### 10.3 Service pages (e.g. `/oracle-cloud-implementation/`)
Current: hero slider, anchor nav (Why Cloud?, Why Oracle ERP?, Solutions, FPL Edge, FPL Approach, FPL Accelerators) wrapping to two rows; "Oracle Cloud Offerings" is a long stack of heading + paragraph blocks (Financials, Accounting Hub, HCM, Procurement, SCM, PPM, PaaS) with large empty gaps.
- Convert the offerings stack into a **tabbed or card-grid presentation** without changing text: desktop = 2-column grid of offering cards (icon, title, existing paragraph, existing link if any) with §9.1 hover; ≥ 7 items → 3 columns at ≥ 1200 px. Alternative if paragraphs are long: vertical tabs (as 10.1) — choose per page based on text length and tell me which you chose.
- "Why Oracle ERP Cloud?" hub diagram (central cloud icon with surrounding icons): animate on reveal — central icon scales in (0.8 → 1, 500 ms), surrounding icons pop in around it staggered 70 ms with scale 0.6 → 1 and fade, connector lines draw via `stroke-dashoffset` (if SVG) or fade (if image). If it is a raster image, apply only the mask reveal.
- "The FPL Approach" (process): present as a numbered horizontal timeline on desktop (steps connected by a 2 px line that fills yellow left→right as the section scrolls into view, 1.2 s) and a vertical timeline on mobile (line on the left).
- Blank video areas: use the facade/modal approach from 10.1, or hide the empty container if no video URL exists (report which).
- Final CTA band ("Thinking about moving to the cloud?", "Request for a proposal"): see §15.1.

### 10.4 Sticky section sub-nav (M9) — service pages, case-study details, products, `/azure/`
Replace the wrapping anchor nav with a `SectionNav.astro`:
- Sticks below the header (`position: sticky; top: var(--fp-header-h)`), navy background, white 15 px labels, single row.
- Overflow: horizontal scroll with hidden scrollbar, 32 px edge fade masks, and prev/next chevron buttons that appear only when overflowing.
- Scrollspy: IntersectionObserver on the target sections (`rootMargin: '-45% 0px -50% 0px'`) sets the active link; a 3 px yellow underline indicator translates and resizes (transform/`scaleX` with a width CSS variable) to the active item over 300 ms; the active item scrolls into view inside the bar.
- Click: smooth scroll (respect reduced motion) with targets using `scroll-margin-top: calc(var(--fp-header-h) + 56px)`; update the URL hash with `history.replaceState`.
- Mobile: same horizontal chip row (no vertical stack).

### 10.5 Industry pages (e.g. `/insurance-expertise/`)
Intro image/text block → mask reveal; "The Transformation Challenge" text → fade; any bullet lists of capabilities → convert to icon-check list items that fade-up staggered 60 ms (keep text). Add a related case-study strip (3 overlay cards §9.2) only if the page already links to case studies — otherwise skip.

### 10.6 `/azure/`
Hero slider (§7.1), stats band (§11), "The Need/Why Now" text cards with left yellow border that draws top→bottom on reveal (scaleY 0→1, 500 ms), "What Fusion Practices Delivers" dark card grid with §9.1 hover in dark variant (card bg `rgba(255,255,255,.04)` → `.08`, border `rgba(255,255,255,.1)` → yellow 40%), sticky sub-nav for its six anchors (§10.4).

---

## 11. Statistics and counters (Phase 3) — V14

Applies to home "300+ projects" band, `/azure/`, and any other `.counter` usage.
- Fix contrast (§4.4 #2).
- Layout: 4 columns desktop, 2×2 tablet and mobile; thin vertical dividers `1px rgba(255,255,255,.2)` between columns (horizontal on mobile rows).
- Count-up: "When 40% of the stats band is visible, each number counts from 0 to its target over 1600 ms using easeOutCubic, starting staggered 120 ms per column. Support prefixes/suffixes (`+`, `%`, `bn+`, `weeks`), decimals, and thousand separators. Reserve width with `tabular-nums` and `min-width: <final length>ch` to avoid layout shift. Run once." The final value must be in the HTML (for SEO and no-JS); JS sets it to 0 only just before animating. Reduced motion: show final values.
- Labels fade-up 200 ms after their number starts.
- Background photo: subtle scale 1.08 → 1 as the band passes through the viewport (CSS-only option: skip; JS option: within the shared rAF scroll handler). Optional.

---

## 12. Testimonials, carousels, logos, insights (Phase 3–4)

### 12.1 Testimonials (home)
Current: a narrow left column with a large empty right half; dot pagination.
- Layout: two columns on desktop — left: large quote (Poppins 400 italic, 22–24 px, navy), name (600) and role/company; right: client logo on a soft card plus a large outline quotation mark in yellow (decorative, `aria-hidden`). Max content width 1100 px. Mobile: single column, logo above quote.
- Transition: crossfade 500 ms with the incoming quote rising 12 px; logo crossfades separately 300 ms.
- Navigation: progress tabs as in §7.1 (track + yellow fill), plus prev/next circular buttons (44 px, outline navy → filled navy with white arrow on hover). Swipe on touch (pointer events, 40 px threshold). Autoplay 8 s, pausing as in §7.1.
- Semantics: `role="region" aria-roledescription="carousel" aria-label="Client testimonials"`; slides `role="group" aria-roledescription="slide" aria-label="n of N"`; inactive slides `inert`.

### 12.2 Logo marquee (home)
Keep the 40 s `fp-marquee`. Add: edge fade with `mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)`; logos at 70% opacity and `grayscale(100%)` transitioning to full colour/opacity on individual hover (250 ms); pause when out of view and on reduced motion (reduced motion: static wrapped grid). Check the duplicated set is `aria-hidden="true"`.

### 12.3 Certifications row (ISO, Cyber Essentials, Living Wage, Modern Slavery)
Fade-up staggered 60 ms; hover scale 1.05 (no colour changes — these are certification marks).

### 12.4 Blog/news "Recent" sections
Keep the 3-card grid on desktop. On < 768 px turn it into a horizontal scroll-snap row (`scroll-snap-type: x mandatory`, cards 85% width) with a thin progress line below that reflects scroll position (V5/V8 scrollbar idea) — CSS scroll-snap plus a tiny scroll listener; no carousel library.

### 12.5 Customers page `/customers/`
Logo grid: cards with 1 px border, grayscale → colour on hover, lift 2 px; grid fade-up staggered (cap 6 steps then the rest appear together).

---

## 13. Listings, filtering, articles, case studies (Phase 4)

### 13.1 `/blogs/` filter tabs
Current tabs (All / Knowledge Articles / For Business Users) wrap with one tab on its own row.
- Segmented pill control in one row (horizontal scroll on mobile), `role="tablist"` semantics kept compatible with the existing `button.tab[data-filter]` logic.
- Active indicator: a yellow pill background that slides between tabs (absolutely positioned, transform + width variable, 300 ms).
- Filtering transition: cards leaving fade/scale to 0.96 over 200 ms; remaining cards reflow; entering cards fade-up staggered 40 ms. Use the View Transitions API (`document.startViewTransition`) when available for the reflow, falling back to the simple fade. Announce result count in an `aria-live="polite"` region.
- If pagination or "load more" exists, keep it; new cards use the same entrance.

### 13.2 `/case-studies/` listing
Switch cards to the overlay variant (§9.2), 3 columns desktop / 2 tablet / 1 mobile. Add a client-side filter bar (M10) **only if** case studies already carry sector/service metadata in the content source (e.g. the detail page shows "Sector: Retail") — filter chips for sector, built from data, no new copy. Otherwise skip and tell me.

### 13.3 Case study detail
PageHero with "Case Study" eyebrow and sector chip; sticky SectionNav (Overview, Business Objectives, Solution, Our Approach, Implementation, Our Value — currently wrapping); objectives cards stagger; any numeric outcomes styled as stat chips; images mask-reveal; final CTA band; "More case studies" strip of 3 overlay cards at the bottom (use existing data).

### 13.4 Blog/news article
- Reading progress bar: 3 px yellow bar fixed under the header, `scaleX` driven by scroll progress through the article body (rAF-throttled); under reduced motion keep it but update without easing.
- Meta bar (author / date / categories, currently three coloured blocks): restyle as a single row of chips below the H1 within the hero; categories limited to 3 with "+N".
- Body: max-width 72ch, line-height 1.7, headings with `scroll-margin-top`; images in the body get rounded corners and a fade-in on load (not on scroll).
- Optional table of contents (desktop sticky sidebar) generated from H2s when an article has ≥ 4 H2s; active heading highlighted via IntersectionObserver.
- Back-to-top button: appears after 1200 px scroll (fade + 8 px rise), 44 px circle, bottom-right, positioned so it does not collide with the chat widget.

### 13.5 Gated content / video detail (`/whitepapers/*`, `/insights/*`, `/learning-videos/*`)
Consistent PageHero; cover image with mask reveal; form card with the contact-form styles (§15.2); video facades (§10.1).

---

## 14. About, Careers, Awards, News (Phase 5)

- **About (`/about-us/`):** hero via PageHero (fix edge-to-edge paragraph); remove/repair watermark (§4.4); "How do we make a difference" 01–04 per §8; leadership: present each leader as a card (photo, name, role, first ~3 lines of bio) with a "Read full bio" button that expands the rest using the `grid-template-rows` technique (300 ms) — all existing bio text remains in the DOM; alternating image/text layout kept on desktop.
- **Careers (`/careers/`, ~21,000 px long):** hero text over photo needs the navy gradient overlay for contrast and container alignment; "Welcome aboard" split card → mask reveal; director quote → testimonial style (§12.1 visual, single item, no carousel); long content sections: where there are 3+ parallel items (benefits, values, teams), use an **image accordion (V9, adapted)**: list on one side, image on the other; opening an item crossfades the image (400 ms) and an SVG outline of the FP rounded square draws around the image via `stroke-dashoffset` over 1200 ms. If such parallel items do not exist, use card grids. Consider collapsing very long sections into accordions — tell me which sections before doing it.
- **Awards (`/awards/`):** award entries as alternating image/text rows with mask reveal; award logos hover scale 1.04.
- **News Room (`/news-room/`):** cards as §9.1 with logo-style thumbnails contained (`object-fit: contain` on white) rather than cropped.

---

## 15. CTA bands, contact and footer (Phase 4–5)

### 15.1 Pre-footer CTA band (reuse existing CTA sections: "Request for a proposal", "Thinking about moving to the cloud?" etc.)
Create `CtaBand.astro`: navy background with the slow gradient drift (§7.1, slower 24 s) and the logo-outline motif; headline (white) + existing supporting line + primary button. Entrance: headline word-rise, button fade-up 200 ms later. Use it wherever a page already ends with a CTA section; do not add CTAs to pages that have none.

### 15.2 Contact page (`/contact-us/`) — V15, M12
- Layout: PageHero background (existing city image) spanning both columns; left column: H2 "Get in Touch" context (existing intro text and the existing bullet list styled as a check list with yellow check icons, staggered fade-up); right column: form card.
- Form card: white card (or glass variant: `background: rgba(255,255,255,.9); backdrop-filter: blur(12px)` with a solid fallback via `@supports`), radius 16 px, `--fp-shadow-2`.
- Fields: 48 px height, 1 px `rgba(27,39,80,.2)` border; focus = navy border + 3 px `rgba(255,204,0,.45)` ring (150 ms); labels stay visible above fields (no placeholder-only labels); inline validation messages fade in 150 ms; submit button = primary button with a loading spinner state (do not change the submission handler).
- Office cards (UK, USA, India…): white cards on navy band with flag/emoji-free country label, lift on hover; addresses as `<address>`; phone/email as links.
- Report the H1 copy issue (§3.3).

### 15.3 Footer
- Keep the three columns (Service Offerings, Industry Solutions, Fusion Practices) and certifications row.
- Add a slim brand block row above the columns: logo, the existing tagline from the site (if one exists) and the Contact button; separated by a 1 px `rgba(255,255,255,.1)` rule (V16).
- Link hover per §9.5; social icons per §9.6.
- No scroll-triggered footer animation.

---

## 16. Responsive requirements

Breakpoints to test: 360, 390, 768, 1024, 1280, 1440, 1920.
- Header: burger below the width where nav labels fit on one line (≈1200 px); full-height panel (§6.3).
- Hero: image card above text below 1024 px; headline `clamp(28px, 6vw, 48px)`; progress tabs collapse to a single bar + counter below 768 px; buttons full width below 480 px.
- Grids: 3 → 2 → 1 columns; recent blogs become a scroll-snap row (§12.4).
- Section nav: horizontal chips everywhere (§10.4).
- Product showcase: tabs → accordion below 768 px.
- Stats: 2×2 below 1024 px.
- Tap targets ≥ 44 × 44 px. Chat widget must not cover primary CTAs (add bottom padding on mobile pages if needed).

## 17. Mobile and tablet animation behaviour

- Reveal distance 16 px, stagger 50 ms, duration 500 ms below 768 px.
- No parallax, no ambient gradient drift, no floating badge loop below 768 px.
- No hover-only information: anything revealed on hover (case-study "Read" line, mega menu previews) is visible by default on `(hover: none)`.
- Carousels: swipe support; autoplay continues only for the hero (paused when out of view).
- Use `@media (hover: hover) and (pointer: fine)` to scope hover lifts.

## 18. Performance and accessibility requirements

- Budget: total added JS ≤ 8 KB min+gz; no new runtime dependencies; CSS additions ≤ 12 KB min.
- Only `transform`, `opacity`, `clip-path`, `stroke-dashoffset` animated. Use `will-change` only during an active animation and remove it afterwards.
- No layout shift: all images with width/height or aspect-ratio; counters reserve width; fonts already self-hosted — add `font-display: swap` if missing.
- Images: `loading="lazy"` + `decoding="async"` except the first hero image (`eager`, `fetchpriority="high"`). Use Astro `<Image>`/`<Picture>` where the project already uses it; do not migrate every image unless asked.
- Video embeds only via click-to-load facades.
- Lighthouse (mobile) targets on home, one service page, one blog post: Performance ≥ 85 (excluding third-party trackers — measure with them blocked as well), Accessibility ≥ 95, CLS < 0.05, no new long tasks > 50 ms from our code.
- Reduced motion: replace the current blunt `* { transition: none !important }` with a scoped approach that disables movement (transforms, parallax, autoplay, marquee) but keeps short opacity/colour transitions (≤ 150 ms) so state changes stay perceivable.
- Keyboard: every interactive element reachable and operable; visible focus (§4.4); menus/tabs/accordions/carousels follow WAI-ARIA Authoring Practices.
- Contrast: WCAG AA for all text, including over images (use overlays).
- Third-party scripts (Clarity, GTM/GA4, Factors, Leadfeeder, iptrack, ZoomInfo, Zoho SalesIQ and others) load on every page; do not change them, but report the malformed `secure,smart24astute.com` URL and their measured cost in Lighthouse.
- Browser support: latest Chrome, Edge, Firefox, Safari (macOS + iOS 16+). Provide fallbacks for `backdrop-filter`, View Transitions API, `text-wrap: balance`.

## 19. Recommended libraries and approach

- **Use:** native CSS (transitions, keyframes, `clip-path`, `scroll-snap`, `grid-template-rows` accordions, `mask-image`), IntersectionObserver, requestAnimationFrame, View Transitions API for in-page filtering (progressive enhancement).
- **Optional:** Astro's built-in View Transitions (`<ClientRouter />`) for a 200 ms crossfade between pages — only after everything else works, with all scripts re-initialised on `astro:page-load` and analytics page views still firing. Ask before enabling.
- **Do not add:** GSAP/ScrollTrigger (the reference site loads it, but none of the specified effects need it), Framer Motion (React-only), AOS, Swiper/Slick, Lottie, Three.js, Lenis/smooth-scroll libraries.

## 20. Component architecture and reusability

Create (or extend existing equivalents — check first):
```
src/scripts/motion/
  index.ts          // init all on DOMContentLoaded and astro:page-load; reduced-motion + html.js handling
  reveal.ts         // §4.2
  counters.ts       // §11 (replace counter logic in enhance.ts)
  carousel.ts       // §7.1 / §12.1 shared: crossfade, progress tabs, autoplay rules, swipe, a11y
  section-nav.ts    // §10.4 sticky nav + scrollspy
  tabs.ts           // §10.1 product showcase, blog filter indicator
  disclosure.ts     // accordions / read-more (if CSS alone is insufficient)
  header.ts         // §6 scroll states, menus, mobile panel
  scroll-progress.ts// §13.4
src/components/
  PageHero.astro, SectionNav.astro, Button.astro, Card.astro (variants: default, overlay, dark),
  StatsBand.astro, TestimonialCarousel.astro, ProductShowcase.astro, CtaBand.astro,
  VideoFacade.astro, ImageAccordion.astro, Timeline.astro
```
- Keep `enhance.ts` working during migration; move features out one at a time and delete the old code only when the new module covers it.
- All motion values come from the tokens in §4.1.
- Each component documents its props and data attributes in a header comment.

## 21. Testing and validation

1. `npm run build` (and `astro check` if configured) passes with no new warnings.
2. Crawl all routes (there are 194 live pages) and confirm no new 404s; confirm the `/contact-us` link fix.
3. Visual check at each breakpoint in §16 for: home, `/oracle-cloud-implementation/`, `/products-and-accelerators/`, `/azure/`, `/insurance-expertise/`, `/about-us/`, `/careers/`, `/case-studies/`, one case study, `/blogs/`, one blog post, `/news-room/`, `/customers/`, `/contact-us/`, `/privacy-policy/`.
4. Keyboard-only pass through header menus, mobile menu, product tabs, carousels, section nav, accordions, blog filters, contact form.
5. Emulate `prefers-reduced-motion: reduce` and confirm: no autoplay, no marquee movement, no parallax, content fully visible.
6. Disable JavaScript and confirm all content is visible and links work.
7. Lighthouse + axe (or equivalent) on home, a service page, a blog post, contact; report before/after numbers.
8. Confirm analytics, consent banner, chat widget and form submissions still work.
9. Provide a final summary: what changed per phase, files touched, items reported but not changed (broken links, copy issue, malformed script, video embed settings), and anything you chose not to implement with reasons.

---

## 22. Phased plan and page-by-page priorities

**Phase 0 – Inspect and plan** (no code changes): structure summary, mapping of the classes in this document to real components, proposed plan. Wait for approval.

**Phase 1 – Foundations (High):** motion tokens, reveal utility, buttons/links, focus styles, container alignment fixes, stats contrast fix, heading colour consistency, `/contact-us` link fix.

**Phase 2 – Header & navigation (High):** wrapping fix, scroll states, animated dropdowns, Products/Services mega menus, mobile panel.

**Phase 3 – Home (High):** hero slider rework, product showcase + video facade, services card hovers, stats band, testimonials, marquee refinements, recent blogs, certifications, CTA band.

**Phase 4 – Templates (High/Medium):** PageHero everywhere; service pages (section nav, offerings grid, approach timeline, hub diagram); products page; industry pages; `/azure/`; listings (blogs filter, case-study overlay cards, news); article and case-study detail; contact page.

**Phase 5 – Company & remaining (Medium/Optional):** about-us leadership read-more, careers image accordion, awards, customers grid, gated content pages, footer brand row, reading progress, back-to-top, optional ToC, optional image parallax, optional page transitions.

**Phase 6 – QA** per §21.

| Page / template | High | Medium | Optional |
|---|---|---|---|
| Home | Hero rework, header, products showcase, stats contrast, testimonials layout | Card hovers, marquee masks, CTA band | Ambient gradient, scroll cue, floating badge |
| Service pages | Section nav, offerings grid, PageHero | Approach timeline, hub diagram animation | Parallax images |
| Products | Sub-nav, alignment fix | Mask reveals | — |
| Industry pages | PageHero, reveals | Icon lists | Related case studies |
| /azure/ | Stats contrast, section nav | Dark card hovers | — |
| Blogs listing | Filter tabs, alignment fix | Filter transitions | — |
| Blog post | Meta bar, typography | Reading progress, back-to-top | ToC |
| Case studies listing | Overlay cards, alignment fix | — | Sector filter |
| Case study detail | Section nav | Outcome chips, more-studies strip | — |
| About | Hero alignment, watermark | Read-more bios, 01–04 animation | — |
| Careers | Hero contrast/alignment | Image accordion | Section accordions |
| Contact | Layout + form styling | Office cards | Glass variant |
| News, Customers, Awards, Podcast, Whitepapers, Learning videos | Alignment fix, PageHero | Card treatments | — |
| Legal pages | PageHero only | — | — |
| Footer | Social icons, link hover | Brand row | — |

---

## Appendix A – Consolidated animation and interaction inventory

Reference column = observed behaviour that inspired the item (M = Mastek, V = Version 1, FP = existing Fusion Practices). Section numbers point to the full spec above.

| ID | Reference (site · page · section) | Type | Behaviour (summary) | Trigger | Duration | FP target page(s) | Priority | Complexity | Spec |
|---|---|---|---|---|---|---|---|---|---|
| A01 | M · / · "AI for…" cards (`.reveal`); FP `.m.blurb.fade` | Scroll | Fade-up reveal, staggered, once | Enters viewport (85%) | 700 ms, 80 ms stagger | All pages | High | Low | §4.2, §8 |
| A02 | V · / · pill buttons | Hover | Arrow circle slides, lift, colour shift | Hover / focus | 250 ms | All CTAs | High | Low | §5 |
| A03 | M · header; V · header (`.header--sticky`) | Scroll | Transparent → solid header, height 90→72 px | Scroll > 24 px | 300 ms | All pages | High | Low | §6.1 |
| A04 | V · header mega menu (`header-mega-menu-enter`) | Hover/click | Panel fade + translateY(-8px→0), items stagger | Hover intent / click / keyboard | 220 ms in, 160 ms out | All pages | High | Medium | §6.2 |
| A05 | M · header tabbed mega menu | Hover | Left list switches right preview panel | Hover / focus item | 200 ms crossfade | Products, Services menus | Medium | Medium | §6.2 |
| A06 | FP burger (existing) | Click | Full-height slide-in panel, backdrop, burger→X, accordion subs | Tap burger | 320 ms | All pages (mobile) | High | Medium | §6.3 |
| A07 | M · / hero `.hero-title--rotating` (char rise 520 ms) | Load | Headline words rise from mask, staggered | Slide becomes active / page load | 600 ms, 50 ms/word | Home hero, PageHero | High | Low | §7.1, §7.2 |
| A08 | V · / hero progress tabs (`hero-carousel__progress-fill`) | Continuous | Numbered tabs with filling progress bar, auto-advance | Autoplay / click | Slide interval (6–7 s) | Home & service hero sliders, testimonials | High | Medium | §7.1, §12.1 |
| A09 | FP hero slider (existing) | Load/auto | Crossfade + 24 px shift replacing full slide | Slide change | 450–600 ms | Home, service, product, Azure heroes | High | Low | §7.1 |
| A10 | M · / hero bg video; V · / hero video | Continuous | Ambient navy gradient drift (instead of video) | Always (desktop) | 18 s alternate | Home hero, CTA bands | Optional | Low | §7.1, §15.1 |
| A11 | V · /services/ hero (image fades into dark bg) | Load | Image gradient fade + scale 1.06→1 | Page load | 1.4 s | Inner page heroes | High | Low | §7.2 |
| A12 | M · /services/oracle/ sticky sub-nav | Scroll/click | Sticky section nav, scrollspy underline, overflow arrows | Scroll / click | 300 ms | Service pages, case studies, products, Azure | High | Medium | §10.4 |
| A13 | M · `.value-card:hover`, `.cs-card:hover`; V · `.cta-grid__card:hover` | Hover | Lift 4 px, shadow, image zoom 1.05, top bar draw, arrow fill | Hover / focus-within | 250–450 ms | Service, product, blog, news cards | High | Low | §9.1 |
| A14 | V · /case-studies/ (`img scale(1.1)`), V · / industries | Hover | Overlay card, image zoom 1.06, "Read" line slides up | Hover / focus | 300–600 ms | Case-study listing & strips | High | Low | §9.2 |
| A15 | V · /about-us/ stats grid (count-up, dividers) | Scroll | Count-up easeOutCubic, staggered columns | 40% visible | 1600 ms | Home stats, /azure/ | High | Low | §11 |
| A16 | M · /services/oracle/ accordion; V · image accordion | Click | Product showcase tabs; mask-reveal image | Click / arrow keys | 350–600 ms | Home products, /products-and-accelerators/ | High | Medium | §10.1 |
| A17 | V · careers image accordion (SVG frame draw 2000 ms) | Click | Image crossfade + FP rounded-square outline draws | Item opened | 400 ms + 1200 ms draw | Careers | Medium | Medium | §14 |
| A18 | M · partner marquee (35 s, pause on hover); FP `fp-marquee` | Continuous | Marquee + edge fade masks + grayscale→colour hover | Always / hover | 40 s loop; 250 ms hover | Home logos | Medium | Low | §12.2 |
| A19 | V · reshaping-finance quote block | Scroll | Testimonial crossfade, outline quote mark | Autoplay / click / swipe | 500 ms | Home testimonials, careers quote | High | Medium | §12.1 |
| A20 | M · /case-studies/ filters | Click | Sliding pill indicator; filtered cards fade/scale | Tab click | 200–300 ms | /blogs/, optionally /case-studies/ | High | Medium | §13.1, §13.2 |
| A21 | Own recommendation | Scroll | Mask (clip-path) image reveal | Enters viewport | 900 ms | Service, product, industry, case study images | Medium | Low | §8 |
| A22 | Own recommendation | Scroll | Process timeline line fill | Enters viewport | 1.2 s | Service "FPL Approach" | Medium | Medium | §10.3 |
| A23 | Own recommendation | Scroll | Hub diagram icons pop-in, lines draw | Enters viewport | 500 ms + 70 ms stagger | "Why Oracle ERP Cloud?" | Medium | Medium | §10.3 |
| A24 | V · /contact-us/ glass form panel; M · /contact-us/ split hero | Focus | Field focus ring, validation fade, button loading state | Focus / submit | 150 ms | Contact, gated content forms | High | Low | §15.2 |
| A25 | V · footer social circles | Hover | Social circles fill yellow, link underline draw | Hover / focus | 200 ms | Footer | High | Low | §9.5, §9.6, §15.3 |
| A26 | Own recommendation | Scroll | Reading progress bar | Scroll in article | Linear | Blog/news posts | Medium | Low | §13.4 |
| A27 | Own recommendation | Scroll | Back-to-top button appears | Scroll > 1200 px | 250 ms | Long pages | Medium | Low | §13.4 |
| A28 | FP existing (blocked video) | Click | Video facade + modal | Click play | 250 ms modal | Home, service pages, learning videos | High | Low | §10.1 |
| A29 | Own recommendation | Click | Read-more bio expand (grid-rows) | Click | 300 ms | About leadership | Medium | Low | §14 |
| A30 | Own recommendation | Navigation | Page crossfade (Astro View Transitions) | Route change | 200 ms | Site-wide | Optional | Medium | §19 |

Deliberately excluded (observed but not suitable): M8 blinking "WinAI" nav item; background video heroes (weight); V GSAP/ScrollTrigger dependency; Mastek About page's separate gradient/hexagon visual language.
