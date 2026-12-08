// Main menu and footer as they appear on fusionpractices.com (captured December 2026).
export type NavItem = { label: string; href?: string; children?: NavItem[] };

export const mainNav: NavItem[] = [
  {
    label: 'Services',
    children: [
      { label: 'Independent ERP Business Change Advisory', href: '/independent-erp-business-change-advisory/' },
      { label: 'ERP Cloud Implementation', href: '/oracle-cloud-implementation/', children: [{ label: 'HCM Cloud Implementation', href: '/oracle-hcm-cloud-implementation/' }] },
      { label: 'Oracle Data Hub Cloud Service', href: '/data-hub-azure-oracle/' },
      { label: 'Managed Support Services', href: '/oracle-cloud-managed-support-services/' },
      { label: 'Oracle EPM Cloud Transformation', href: '/oracle-cloud-epm-implementation/', children: [{ label: 'Automated Reconciliation', href: '/automated-reconciliation/' }] },
    ],
  },
  {
    label: 'Industry Solutions',
    children: [
      {
        label: 'Expertise in Insurance',
        children: [
          { label: 'Insurance', href: '/insurance-expertise/' },
          { label: 'IFRS 17 Testing', href: '/ifrs-17-testing-application/' },
          { label: 'IFRS 17 Transition', href: '/ifrs-17-think-beyond-csm/' },
          { label: 'IR35 Compliance', href: '/ir35-regulation-compliance/' },
          { label: 'Transition from IAS 17 to IFRS 16', href: '/ifrs-16/' },
        ],
      },
      {
        label: 'Expertise in Education',
        children: [
          { label: 'Higher Education', href: '/higher-education-transformation/' },
          { label: 'GrantsNow', href: 'https://grantsnow.co.uk/' },
        ],
      },
      { label: 'Expertise in Financial Services Sector', href: '/financial-services-sector-expertise/' },
    ],
  },
  {
    label: 'Products and Accelerators',
    href: '/products-and-accelerators/',
    children: [
      ['CloudDMate', 'cloudDmate'], ['CloudTestMate', 'cloudtestmate'], ['CloudReportMate', 'cloudreportmate'],
      ['FusionIQ', 'fusioniq'], ['Fusion Change Intelligence', 'fusionchangeintelligence'], ['Fusion Align', 'fusionalign'],
      ['Fusion DayOne', 'fusiondayone'], ['ImpactIQ', 'impactiq'], ['Fusion Horizon', 'fusionhorizon'], ['GrantsNow', 'grantsnow'],
    ].map(([label, id]) => ({ label, href: `/products-and-accelerators/#${id}` })),
  },
  {
    label: 'Azure',
    href: '/azure/',
    children: [
      ['The Need', 'the-need'], ['Why Now?', 'why-now'], ['Our Solution', 'our-solution'],
      ['Our Approach', 'our-approach'], ['Our Accelerators', 'our-accelerators'], ['Our Clients', 'our-clients'],
    ].map(([label, id]) => ({ label, href: `/azure/#${id}` })),
  },
  {
    label: 'Insights',
    children: [
      { label: 'Blogs', href: '/blogs/' },
      { label: 'Case Studies', href: '/case-studies/' },
      { label: 'Podcast', href: '/podcast/' },
      { label: 'White papers', href: '/whitepapers/' },
      { label: 'Learning Videos', href: '/learning-videos/' },
      { label: 'FinovaAI Webinar', href: '/oracle-cloud-chatbot-oda-hcm-erp-webinar/' },
    ],
  },
  {
    label: 'Discover FP',
    children: [
      { label: 'About Us', href: '/about-us/' },
      { label: 'Join Our Team', href: '/careers/' },
      { label: 'Customers', href: '/customers/' },
      { label: 'Awards', href: '/awards/' },
      { label: 'News Room', href: '/news-room/' },
    ],
  },
];

export const contactLink = { label: 'Contact', href: '/contact-us/' };

export const footerColumns: { title: string; links: NavItem[] }[] = [
  {
    title: 'Service Offerings',
    links: [
      { label: 'Independent ERP Business Change Advisory', href: '/independent-erp-business-change-advisory/' },
      { label: 'ERP Cloud Implementation', href: '/oracle-cloud-implementation/' },
      { label: 'Oracle and Microsoft Data Hub Platform', href: '/data-hub-azure-oracle/' },
      { label: 'Managed Support Services', href: '/oracle-cloud-managed-support-services/' },
      // Live footer links to /oracle-cloud-epm/, which returns 404; point at the working page.
      { label: 'Oracle EPM Cloud Transformation', href: '/oracle-cloud-epm-implementation/' },
      { label: 'Automated Testing', href: '/oracle-cloud-erp-automated-testing/' },
      { label: 'Data Migration', href: '/data-migration-ebs-oracle-cloud-erp/' },
    ],
  },
  {
    title: 'Industry Solutions',
    links: [
      { label: 'IFRS 17 Transition', href: '/ifrs-17-think-beyond-csm/' },
      { label: 'IFRS 17 Testing', href: '/ifrs-17-testing-application/' },
      { label: 'IR35 Compliance', href: '/ir35-regulation-compliance/' },
      { label: 'Transition From IAS 17 to IFRS 16', href: '/ifrs-16/' },
      { label: 'GrantsNow', href: 'https://grantsnow.co.uk/' },
    ],
  },
  {
    title: 'Fusion Practices',
    links: [
      { label: 'About Us', href: '/about-us/' },
      { label: 'Privacy Policy', href: '/privacy-policy/' },
      { label: 'Cookie Policy', href: '/cookie-policy/' },
      { label: 'Terms of Use', href: '/terms-of-website-use/' },
      { label: 'Acceptable Use Policy', href: '/acceptable-use-policy/' },
    ],
  },
];

export const social = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/fusion-practices/' },
  { label: 'YouTube', href: 'https://www.youtube.com/@fusionpractices' },
  { label: 'Twitter', href: 'https://twitter.com/FusionPractices' },
  { label: 'Instagram', href: 'https://www.instagram.com/fusionpractices/' },
];

export const org = {
  name: 'Fusion Practices',
  legalName: 'Fusion Practices Limited',
  foundingDate: '2009',
  // Website content v3 footer statement: the one-line definition reused in the footer and Organization schema.
  description: 'Fusion Practices is an Oracle Cloud consultancy and implementation partner, founded in 2009. We implement and support Oracle Fusion Cloud ERP, HCM and EPM, and build Microsoft Azure data platforms around them.',
  url: 'https://fusionpractices.com/',
  logo: 'https://fusionpractices.com/wp-content/uploads/2026/07/FP_logo_W.png',
  email: 'contact@fusionpractices.com',
  telephone: '+44 207 101 9621',
  address: { streetAddress: '24 St. John Street', addressLocality: 'London', postalCode: 'EC1M 4AY', addressCountry: 'GB' },
};
