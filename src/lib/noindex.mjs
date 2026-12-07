// From migration/data/url-inventory.csv (robots_index and action columns).
// Not built until the owner decides (Audit §9 #1-3): CONFIRM, CONFIRM-EXCLUDE and the /pre-awards/ redirect.
export const excluded = new Set([
  '/ai-reporting-for-oracle-test-1/',
  '/blank-test-page/',
  '/case-studies/ifrs17-leading-uk-insurer-finance-transformation-case-study/',
  '/case-studies/managed-support-services-for-a-global-bank-2/',
  '/case-studies/oracle-cloud-erp-and-hcm-implementation-for-a-leading-insurer-2/',
  '/case-studies/oracle-cloud-erp-and-hcm-implementation-for-a-leading-insurer-draft/',
  '/case-studies/sap-to-oracle-cloud-erp-2/',
  '/fp-homepage-redesign/',
  '/hr-and-payroll-test/',
  '/oracle-cloud-financials-implementation-for-a-leading-uk-bank-drafted/',
  '/oracle-cloud-hcm-implementation-for-a-leading-uk-bulk-annuity-market-firm-drafted/',
  '/pre-awards/',
  '/sample-page/',
  '/unit4-oracle-migration-webinar/',
  '/user-login/',
  '/blog/oracle-fusion-hcm-phased-implementation-approach/',
  '/blog/configuring-oracle-saas-jwt-authentication/',
  '/blog/reconciling-prepaid-expenses/',
  '/blog/gain-confidence-in-oracle-account-reconciliation-cloud-service-arcs/',
]);

// Built, but kept out of search and the sitemap (MIGRATE-NOINDEX).
const noindex = new Set([
  '/event-flyer-commercial-sector-2026/',
  '/event-flyer-public-sector-2026/',
  '/thank-you-ifrs-transition/',
  '/thank-you-oracle-cloud-implementation/',
]);

export const isNoindex = (path) => noindex.has(path) || excluded.has(path);
