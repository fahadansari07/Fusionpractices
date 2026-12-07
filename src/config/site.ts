// Third-party tag IDs, copied from the <head> of https://fusionpractices.com/ on 2026-12-07.
// Every entry loads only after the visitor accepts cookies (see ConsentBanner.astro).
// Set a value to '' to stop loading that tag. Other trackers on the live site (Jetpack, StatCounter,
// Factors.ai, Leadfeeder, ZoomInfo, iptrack.io, Facebook SDK) are not carried over pending the owner's
// decision (Audit §9 #7). The malformed "secure,smart24astute.com" tag is deliberately dropped (Audit §8).
// Microsoft Clarity is not tagged in the page head; on the live site it loads through Google Tag Manager.
export const trackers = {
  gtm: 'GTM-5PGSPC3',
  ga4: 'G-3X4V7WP8KF',
  salesiq: 'siq3c8203186ae28977f43132c3a020533e2f2a5e66295509a8b8f0d7cb5f069e35',
};
