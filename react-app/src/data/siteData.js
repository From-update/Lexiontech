// Central content data — edit here to update copy across the site.

// One simple line-icon (SVG path data, 24x24 viewBox) per service — gives each
// card its own visual identity without extra icon-font dependencies.
export const SERVICE_ICONS = {
  "saas-products": '<path d="M4 7a4 4 0 0 1 4-4h5l7 7v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V7Z"/><path d="M13 3v6h6"/>',
  "ai-solutions": '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.4M12 18.6V21M21 12h-2.4M5.4 12H3M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7M18.4 18.4l-1.7-1.7M7.3 7.3 5.6 5.6"/>',
  "cloud-hosting": '<path d="M7 18a4.5 4.5 0 0 1-.6-8.96A5.5 5.5 0 0 1 17.2 9.1 4 4 0 0 1 17 18H7Z"/>',
  "software-development": '<path d="m8 9-4 3 4 3M16 9l4 3-4 3M13.5 6.5l-3 11"/>',
  "erp-crm-development": '<rect x="3.5" y="4" width="8" height="8" rx="1.5"/><rect x="12.5" y="4" width="8" height="8" rx="1.5"/><rect x="3.5" y="13" width="8" height="7" rx="1.5"/><rect x="12.5" y="13" width="8" height="7" rx="1.5"/>',
  "cybersecurity": '<path d="M12 3 4.5 6v6c0 4.4 3 7.9 7.5 9 4.5-1.1 7.5-4.6 7.5-9V6L12 3Z"/><path d="m9.3 12 1.9 1.9 3.5-3.8"/>',
  "data-management": '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  "backup-disaster-recovery": '<path d="M4 12a8 8 0 1 1 2.6 5.9"/><path d="M4 18v-4h4"/>',
  "mobile-app-development": '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.2h2"/>',
  "it-consulting": '<path d="M12 3a5 5 0 0 0-3 9c.6.5 1 1 1 1.7V15h4v-1.3c0-.7.4-1.2 1-1.7a5 5 0 0 0-3-9Z"/><path d="M10 18h4M10.5 20.5h3"/>',
  "web-hosting": '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.2 2.3 3.4 5.3 3.4 8.5S14.2 18.2 12 20.5C9.8 18.2 8.6 15.2 8.6 12S9.8 5.8 12 3.5Z"/>',
  "digital-marketing": '<path d="M4 19.5h16M6.5 16v-4.5M12 16V8M17.5 16V5"/><path d="m5 8 5-3 4 2 5-4M16 3h3v3"/>'
};

export const SERVICES = [
  {
    id: "saas-products",
    code: "01",
    short: "SAAS PRODUCTS",
    title: "SaaS Products",
    summary: "Multi-tenant SaaS platforms built and maintained for businesses that want to offer software as a subscription product.",
    problems: ["No scalable way to package software as a product", "Manual onboarding for every new customer", "No clear path from idea to a sellable platform"],
    features: ["Multi-tenant architecture", "Subscription & billing-ready structure", "Customer onboarding flows", "Role-based access", "Usage dashboards"],
    process: ["Discover the product idea", "Architect for multi-tenancy", "Build core modules", "Test with early users", "Launch and support"],
    stack: ["React", "Node.js", "PostgreSQL", "AWS"]
  },
  {
    id: "ai-solutions",
    code: "02",
    short: "AI SOLUTIONS",
    title: "AI Solutions",
    summary: "Practical AI features and automations built into business software — from intelligent workflows to AI-assisted tools.",
    problems: ["Repetitive tasks that could be automated", "Data sitting unused with no insight layer", "Competitors moving faster with smarter tools"],
    features: ["AI-assisted workflow automation", "Custom chat & assistant integrations", "Data-driven insight tools", "Process automation"],
    process: ["Understand the business problem", "Identify the right AI approach", "Build and integrate", "Test and refine", "Deploy and support"],
    stack: ["Python", "Node.js", "PostgreSQL", "AWS"]
  },
  {
    id: "cloud-hosting",
    code: "03",
    short: "CLOUD HOSTING",
    title: "Cloud Hosting",
    summary: "Cloud infrastructure setup and management so applications run reliably and can scale as the business grows.",
    problems: ["Downtime during traffic spikes", "Hosting costs that are hard to predict", "No one managing infrastructure day-to-day"],
    features: ["Cloud server setup", "Scalable infrastructure", "Deployment pipelines", "Monitoring & uptime checks"],
    process: ["Assess infrastructure needs", "Provision cloud resources", "Configure & secure", "Monitor", "Maintain"],
    stack: ["AWS", "Docker", "Linux", "Vercel"]
  },
  {
    id: "software-development",
    code: "04",
    short: "SOFTWARE DEVELOPMENT",
    title: "Software Development",
    summary: "Custom software solutions and business applications, built around how the business actually works.",
    problems: ["Manual processes eating up staff time", "Off-the-shelf tools that don't fit the workflow", "No single system of record for the business"],
    features: ["Custom business applications", "Workflow automation", "API integrations", "Internal tooling"],
    process: ["Discover requirements", "Architect the system", "Build in iterations", "Test and refine", "Deploy and support"],
    stack: ["Node.js", "Java", "Python", "PostgreSQL"]
  },
  {
    id: "erp-crm-development",
    code: "05",
    short: "ERP & CRM DEVELOPMENT",
    title: "ERP & CRM Development",
    summary: "Custom-built ERP and CRM systems so sales, operations and customer data live in one connected platform.",
    problems: ["Customer and operations data spread across spreadsheets", "Generic ERP/CRM tools that don't fit the business", "No visibility across departments"],
    features: ["Custom CRM builds", "Custom ERP builds", "Sales & pipeline tracking", "Cross-department reporting"],
    process: ["Map current processes", "Design the data model", "Build core modules", "Migrate existing data", "Train and support"],
    stack: ["Node.js", "React", "PostgreSQL", "MySQL"]
  },
  {
    id: "cybersecurity",
    code: "06",
    short: "CYBERSECURITY",
    title: "Cybersecurity",
    summary: "Security reviews and protective measures built into applications and infrastructure from the ground up.",
    problems: ["Applications shipped without a security review", "Unclear exposure to common vulnerabilities", "No process for applying security updates"],
    features: ["Security-focused code reviews", "Vulnerability remediation", "Access control hardening", "Ongoing security updates"],
    process: ["Assess current exposure", "Prioritize risks", "Remediate issues", "Harden infrastructure", "Monitor ongoing"],
    stack: ["Linux", "AWS", "Docker"]
  },
  {
    id: "data-management",
    code: "07",
    short: "DATA MANAGEMENT",
    title: "Data Management",
    summary: "Clean, organized, and well-structured data systems that make business information reliable and usable.",
    problems: ["Data duplicated across disconnected tools", "No consistent structure for business data", "Reporting that takes too long to produce"],
    features: ["Database design & structuring", "Data migration", "Data cleansing", "Reporting-ready data models"],
    process: ["Audit existing data", "Design the structure", "Migrate and clean", "Validate accuracy", "Document and handover"],
    stack: ["PostgreSQL", "MongoDB", "MySQL"]
  },
  {
    id: "backup-disaster-recovery",
    code: "08",
    short: "BACKUP & DISASTER RECOVERY",
    title: "Backup & Disaster Recovery",
    summary: "Backup systems and recovery planning so business data and applications can be restored if something goes wrong.",
    problems: ["No backup plan if a server or database fails", "Uncertainty over how quickly operations could recover", "Backups that have never actually been tested"],
    features: ["Automated backup setup", "Recovery plan documentation", "Backup monitoring", "Periodic recovery testing"],
    process: ["Assess recovery needs", "Set up backup systems", "Document recovery steps", "Test the recovery process", "Review periodically"],
    stack: ["AWS", "Linux", "PostgreSQL"]
  },
  {
    id: "mobile-app-development",
    code: "09",
    short: "MOBILE APP DEVELOPMENT",
    title: "Mobile App Development",
    summary: "Mobile applications for iOS and Android built to extend a business's product or services to a mobile audience.",
    problems: ["No mobile presence while competitors have one", "A web product that doesn't translate well to mobile", "Customers asking for an app experience"],
    features: ["iOS & Android apps", "Cross-platform development", "App store deployment support", "API-connected mobile apps"],
    process: ["Discover requirements", "Design the mobile experience", "Build and test", "Prepare for app stores", "Launch and support"],
    stack: ["React", "Node.js", "PostgreSQL"]
  },
  {
    id: "it-consulting",
    code: "10",
    short: "IT CONSULTING",
    title: "IT Consulting",
    summary: "Independent guidance on technology decisions — architecture, tooling, and digital strategy — before committing budget.",
    problems: ["Unsure which technology approach fits the business", "Past technology investments that didn't pay off", "No in-house technical leadership to guide decisions"],
    features: ["Technology strategy sessions", "Architecture guidance", "Tool & platform recommendations", "Project scoping support"],
    process: ["Understand the business goals", "Assess current technology", "Recommend a direction", "Support planning", "Advise through execution"],
    stack: ["Cross-stack advisory"]
  },
  {
    id: "web-hosting",
    code: "11",
    short: "WEB HOSTING",
    title: "Web Hosting",
    summary: "Domain and web hosting management so websites stay online, fast, and properly configured.",
    problems: ["Hosting and domain renewals managed ad hoc", "No one to call when the site goes down", "Confusing hosting control panels"],
    features: ["Domain management", "Web hosting setup", "DNS configuration", "Uptime monitoring"],
    process: ["Assess current hosting", "Configure domain & DNS", "Set up hosting", "Monitor uptime", "Provide ongoing support"],
    stack: ["Linux", "Vercel", "GitHub"]
  },
  {
    id: "digital-marketing",
    code: "12",
    short: "DIGITAL MARKETING",
    title: "Digital Marketing",
    summary: "Digital marketing strategies that grow online visibility, attract the right audience, and turn engagement into measurable results.",
    problems: ["Low visibility across search and social channels", "Inconsistent leads from digital campaigns", "Limited insight into what marketing efforts are working"],
    features: ["Search engine optimization (SEO)", "Social media marketing", "Paid advertising campaigns", "Content strategy", "Campaign analytics and reporting"],
    process: ["Understand your audience and goals", "Build a tailored marketing strategy", "Create content and campaigns", "Launch across relevant channels", "Measure results and optimize"],
    stack: ["Google Ads", "Meta Ads", "SEO", "Analytics"]
  }
];

export const TECH_ICONS = {
  "React": '<circle cx="12" cy="12" r="2.1" fill="currentColor"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  "TypeScript": '<rect x="3" y="3" width="18" height="18" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.5 11.5h5M10 11.5v6.5M14.2 16.8c.5.7 1.3 1.1 2.2 1.1 1.2 0 2-.6 2-1.5 0-1-.7-1.4-1.9-1.8-.9-.3-1.7-.7-1.7-1.7 0-.9.8-1.5 1.8-1.5.8 0 1.4.3 1.9.9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  "JavaScript": '<rect x="3" y="3" width="18" height="18" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 11.5v4.8c0 1.1-.6 1.7-1.6 1.7-.7 0-1.3-.3-1.7-.9M13.8 16.8c.5.7 1.3 1.1 2.2 1.1 1.2 0 2-.6 2-1.5 0-1-.7-1.4-1.9-1.8-.9-.3-1.7-.7-1.7-1.7 0-.9.8-1.5 1.8-1.5.8 0 1.4.3 1.9.9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  "HTML": '<path d="M4.5 3.5h15l-1.4 14.8L12 20.5l-6.1-2.2L4.5 3.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M15.8 7.5H8.5l.3 3.5h6.5l-.5 4.3-2.8.8-2.8-.8-.2-1.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  "CSS": '<path d="M4.5 3.5h15l-1.4 14.8L12 20.5l-6.1-2.2L4.5 3.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.3 7.5h7.4l-.4 3.5H9.2M8.9 11h6.3l-.5 4.2-2.7.9-2.7-.9-.2-1.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  "Node.js": '<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 15V9l6 6V9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  "Java": '<path d="M7.5 12h7v3.2a3.5 3.5 0 0 1-7 0V12ZM14.5 12.5h1.8a1.7 1.7 0 0 1 0 3.4h-1.8M6.5 20h10.5M10.5 3.5c1.5 1.4-.5 2.5.8 4.2M13.5 4.5c1.2 1.2-.4 2.1.6 3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  "Python": '<path d="M12 3.2c-3.2 0-3 1.4-3 1.4v2h3.1v.8H7.2S4.5 7 4.5 11.4s2.3 4.3 2.3 4.3h1.4v-2.1s-.1-2.3 2.3-2.3h3.7s2.1 0 2.1-2V5.4s.3-2.2-4.3-2.2Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 20.8c3.2 0 3-1.4 3-1.4v-2h-3.1v-.8h4.9s2.7.4 2.7-4-2.3-4.3-2.3-4.3h-1.4v2.1s.1 2.3-2.3 2.3H9.8s-2.1 0-2.1 2v3.9s-.3 2.2 4.3 2.2Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="10.2" cy="5.5" r=".8" fill="currentColor"/><circle cx="13.8" cy="18.5" r=".8" fill="currentColor"/>',
  "PHP": '<ellipse cx="12" cy="12" rx="9.5" ry="5.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6.2 14.5v-4h1.6a1.1 1.1 0 0 1 0 2.2H6.2M10.5 14.5v-5.5M10.5 11.2h1.7a1 1 0 0 1 1 1v2.3M15.2 14.5v-4h1.6a1.1 1.1 0 0 1 0 2.2h-1.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>',
  "PostgreSQL": '<ellipse cx="12" cy="6.5" rx="6.5" ry="2.8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.5 6.5v5.5c0 1.6 2.9 2.8 6.5 2.8s6.5-1.2 6.5-2.8V6.5M5.5 12v5.5c0 1.6 2.9 2.8 6.5 2.8s6.5-1.2 6.5-2.8V12" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 9.3v11" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".65"/>',
  "MongoDB": '<path d="M12 2.8c3 3.4 4.8 6.6 4.8 9.8 0 3.2-1.8 5.7-4.8 7.6-3-1.9-4.8-4.4-4.8-7.6 0-3.2 1.8-6.4 4.8-9.8Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 8.5v12.8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  "MySQL": '<path d="M4.5 16.5c1.5-5 5-8.5 9.5-8.5 2.6 0 4.5 1.3 5.5 3.3-1.7-.3-3.1.2-4 1.3 1.4.4 2.4 1.3 3 2.7-2.4-.7-4.5-.2-6.2 1.2M8.5 12.2c.8-1.5 2.2-2.4 3.8-2.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15" cy="10.4" r=".7" fill="currentColor"/>',
  "Figma": '<path d="M9.5 3.5h2.5v5.5H9.5a2.75 2.75 0 0 1 0-5.5ZM12 3.5h2.5a2.75 2.75 0 0 1 0 5.5H12V3.5ZM9.5 9h2.5v5.5H9.5A2.75 2.75 0 0 1 9.5 9ZM9.5 14.5H12V18a2.75 2.75 0 1 1-2.5-3.5Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="14.75" cy="11.75" r="2.75" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  "Photoshop": '<rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.5 16V8.5h2.4a2 2 0 0 1 0 4H7.5M13.6 15.2c.5.5 1.2.8 2 .8 1 0 1.6-.5 1.6-1.2 0-.8-.7-1.1-1.6-1.4-.9-.3-1.6-.7-1.6-1.5s.7-1.4 1.7-1.4c.7 0 1.2.2 1.7.7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  "Illustrator": '<rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7.3 16 9.8 8.5 12.3 16M8.1 13.7h3.4M15.6 11.2V16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15.6" cy="8.7" r=".8" fill="currentColor"/>',
  "Canva": '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M15.2 9.2c-.8-.9-2-1.3-3.2-1-2 .5-3.4 2.5-3 4.7.4 1.9 2.1 3.1 4 2.7 1-.2 1.8-.8 2.4-1.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  "AWS": '<path d="M7 13.5a3.5 3.5 0 0 1 .4-6.95A4.6 4.6 0 0 1 16.2 7.5a3.2 3.2 0 0 1 .6 6H7ZM5.2 16.5c4 2.6 9.6 2.6 13.6 0M16.8 15.6l2.3.8-.7 2.2" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>',
  "Docker": '<path d="M3.5 13.2h15.6c-.4 3.5-3.3 5.8-7.4 5.8-4.7 0-8-2.3-8.2-5.8ZM19.1 13.2c1-.4 1.9-1.2 2-2.2-.9-.4-1.8-.3-2.4.2M6.2 10.5h2.4v2.4H6.2zM9.4 10.5h2.4v2.4H9.4zM12.6 10.5H15v2.4h-2.4zM9.4 7.4h2.4v2.4H9.4zM12.6 7.4H15v2.4h-2.4z" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/>',
  "Linux": '<path d="M12 3.2c2.2 0 3.4 1.6 3.4 4.2 0 1.1.7 2.2 1.5 3.4 1 1.4 1.4 3 1.1 4.6-.3 1.7-1.6 3-3.2 3.4l-2.8.4-2.8-.4c-1.6-.4-2.9-1.7-3.2-3.4-.3-1.6.1-3.2 1.1-4.6.8-1.2 1.5-2.3 1.5-3.4 0-2.6 1.2-4.2 3.4-4.2Z" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/><path d="M10.4 8.7c1.1.8 2.1.8 3.2 0M8.5 18.8c-1.2.4-2 1.1-2 1.8h3.3M15.5 18.8c1.2.4 2 1.1 2 1.8h-3.3" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10.6" cy="6.6" r=".6" fill="currentColor"/><circle cx="13.4" cy="6.6" r=".6" fill="currentColor"/>',
  "GitHub": '<path d="M9.5 18.8c-4 1.2-4-2-5.6-2.4M14 20.5v-3.2a2.8 2.8 0 0 0-.8-2.2c2.6-.3 5.3-1.3 5.3-5.8a4.5 4.5 0 0 0-1.2-3.1 4.2 4.2 0 0 0-.1-3.1s-1-.3-3.2 1.2a11 11 0 0 0-6 0C5.8 2.8 4.8 3.1 4.8 3.1a4.2 4.2 0 0 0-.1 3.1A4.5 4.5 0 0 0 3.5 9.3c0 4.5 2.7 5.5 5.3 5.8a2.8 2.8 0 0 0-.8 2.2v3.2" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>',
  "Vercel": '<path d="M12 4.2 20.5 19H3.5L12 4.2Z" fill="currentColor" opacity=".85" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>',
  "Google Ads": '<path d="M13.5 4.5 5.3 18.7a2 2 0 0 0 3.5 2L17 6.5a2 2 0 0 0-3.5-2ZM13 10.5l5.7 9.9a2 2 0 0 1-3.5 2L11 15" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.8" cy="18.2" r="2.1" fill="none" stroke="currentColor" stroke-width="1.55"/>',
  "Meta Ads": '<path d="M7.2 16.5c-2 0-3.4-1.8-3.4-4.2C3.8 9.2 6 7 8.4 7c1.9 0 3.1 1.6 4.4 4l1.2 2.2c1 1.8 1.9 3.3 3.4 3.3 1.7 0 2.8-1.5 2.8-3.8 0-2.6-1.5-5.7-4-5.7-1.6 0-2.7 1.1-3.8 2.8l-1.5 2.5C9.8 14.5 8.8 16.5 7.2 16.5Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  "SEO": '<circle cx="10.5" cy="10.5" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m15.2 15.2 4.8 4.8M7.5 11.8l2-2 1.5 1.5 2.6-2.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  "Analytics": '<path d="M4 19.5h16M6.5 16v-4.5M12 16V8M17.5 16V5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="17.5" cy="5" r="1.4" fill="currentColor"/>'
};

export const TECH_GROUPS = [
  { label: "Frontend", items: ["React", "TypeScript", "JavaScript", "HTML", "CSS"] },
  { label: "Backend", items: ["Node.js", "Java", "Python", "PHP"] },
  { label: "Database", items: ["PostgreSQL", "MongoDB", "MySQL"] },
  { label: "Design", items: ["Figma", "Photoshop", "Illustrator", "Canva"] },
  { label: "Infrastructure", items: ["AWS", "Docker", "Linux", "GitHub", "Vercel"] },
  { label: "Marketing", items: ["Google Ads", "Meta Ads", "SEO", "Analytics"] }
];

export const PROCESS_STEPS = [
  { num: "01", title: "Discover", desc: "Understand the business and requirements." },
  { num: "02", title: "Strategize", desc: "Plan the best technology and creative solution." },
  { num: "03", title: "Design", desc: "Create the UI/UX and visual experience." },
  { num: "04", title: "Develop", desc: "Build and test the solution." },
  { num: "05", title: "Deploy", desc: "Launch and configure the required infrastructure." },
  { num: "06", title: "Grow", desc: "Provide maintenance, support, and marketing solutions." }
];

// Placeholder project cards — clearly marked as sample, swap in real case studies.
export const PORTFOLIO_SAMPLE = [
  { cat: "Web Development", name: "Project name — sample", desc: "Placeholder project card. Replace with a real case study once available.", tags: ["React", "Node.js"] },
  { cat: "Software", name: "Project name — sample", desc: "Placeholder project card. Replace with a real case study once available.", tags: ["Python", "PostgreSQL"] },
  { cat: "Branding & Design", name: "Project name — sample", desc: "Placeholder project card. Replace with a real case study once available.", tags: ["Figma", "Illustrator"] }
];
