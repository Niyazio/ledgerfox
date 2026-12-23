/**
 * Search engine data for the public pages: titles, descriptions, canonical links, social previews and schema.org
 * structured data (JSON-LD). The build writes it into each public page's HTML (vite.config.ts), so crawlers see it
 * without running JavaScript; the app keeps the title, description and canonical link in step when people move
 * between pages, and marks every other page (sign-in, the app itself, portals) "noindex".
 *
 * Only true facts go in here: no ratings or reviews are claimed (Google needs real ones for star ratings).
 */
import { PAID_PLANS, PLANS } from "./plans";
import { POSTS, mdToHtml, type Post } from "./blog";

export const SITE = "https://foxlator.niyazio.com";
export const SITE_NAME = "Foxlator";
export const OG_IMAGE = `${SITE}/brand/og-image.png`;

export interface SeoPage {
  path: string;
  /** Written to dist/<file> by the build; "/" is index.html itself. */
  file: string;
  title: string;
  description: string;
  /** Breadcrumb label (not for the home page). */
  crumb?: string;
  /** Shown before the app loads, and to crawlers that do not run JavaScript. */
  heading: string;
  intro: string;
  /** A blog article page. */
  post?: Post;
  /** Last change, for the sitemap (blog articles). */
  updated?: string;
}

export const SEO_PAGES: SeoPage[] = [
  {
    path: "/", file: "index.html",
    title: "Foxlator – GST Billing & Accounting Software for Small Business",
    description: "GST invoices, billing, inventory, banking, CRM and reports on a proper double-entry ledger. For Windows, Mac, Android and the web. 30-day free trial.",
    heading: "Accounting software that keeps the books honest.",
    intro: "Foxlator is accounting and billing software for small and growing businesses: GST invoices, quotations, POS billing, purchases, expenses, banking, stock, CRM, service desk and financial statements on a proper double-entry ledger.",
  },
  {
    path: "/download", file: "download.html", crumb: "Download",
    title: "Download Foxlator for Windows, Mac, Linux and Android",
    description: "Download the Foxlator accounting app for Windows, macOS, Linux and Android. The same books on every device, with printing, PDF and Excel export.",
    heading: "Get Foxlator on your phone and computer",
    intro: "Install Foxlator on Windows, Mac, Linux or Android, or use it in the browser. Sign in with the same account everywhere.",
  },
  {
    path: "/security", file: "security.html", crumb: "Security",
    title: "Security at Foxlator – How Your Accounting Data Is Protected",
    description: "How Foxlator protects your books: encrypted connections, two-factor sign-in, roles and permissions, an append-only audit log and full data export.",
    heading: "Security at Foxlator",
    intro: "How Foxlator keeps your business data safe and under your control.",
  },
  {
    path: "/blog", file: "blog.html", crumb: "Blog",
    title: "GST Guides for Small Business – Foxlator Blog",
    description: "Plain-English guides to GST in India: GST invoices, CGST, SGST and IGST, GSTR-1 and GSTR-3B, input tax credit and HSN codes, with examples.",
    heading: "GST guides for small business",
    intro: "Plain-English guides to GST invoices, returns, input tax credit and HSN codes, with worked examples.",
  },
  {
    path: "/privacy", file: "privacy.html", crumb: "Privacy policy",
    title: "Privacy Policy – Foxlator",
    description: "What data Foxlator collects, why, how long it is kept and how to export or delete it.",
    heading: "Privacy policy",
    intro: "What data Foxlator collects, why, and how you stay in control of it.",
  },
  {
    path: "/terms", file: "terms.html", crumb: "Terms of service",
    title: "Terms of Service – Foxlator",
    description: "The terms for using Foxlator accounting software, subscriptions and the free trial.",
    heading: "Terms of service",
    intro: "The terms for using Foxlator.",
  },
];

/** One page per blog article, at /blog/<slug> (dist/blog/<slug>.html). */
export const POST_PAGES: SeoPage[] = POSTS.map((post) => ({
  path: `/blog/${post.slug}`, file: `blog/${post.slug}.html`, crumb: post.title, title: post.title, description: post.description,
  heading: post.title, intro: post.description, post, updated: post.updated,
}));
export const ALL_PAGES: SeoPage[] = [...SEO_PAGES, ...POST_PAGES];

export const seoPage = (path: string): SeoPage | undefined => ALL_PAGES.find((p) => p.path === (path.replace(/\/+$/, "") || "/"));

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const url = (path: string) => (path === "/" ? `${SITE}/` : `${SITE}${path}`);
const rupees = (paise: number) => (paise / 100).toFixed(2);

const ORG = { "@type": "Organization", "@id": `${SITE}/#organization`, name: "Niyazio", url: `${SITE}/`, email: "info@niyazio.com", logo: { "@type": "ImageObject", url: `${SITE}/brand/icon-512.png`, width: 512, height: 512 }, contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: "info@niyazio.com", availableLanguage: ["English", "Hindi", "Tamil", "Malayalam", "Kannada", "Arabic"] } };

function software(version: string) {
  return {
    "@type": "SoftwareApplication", "@id": `${SITE}/#software`, name: SITE_NAME, alternateName: "Foxlator Accounting",
    description: SEO_PAGES[0].description, url: `${SITE}/`, isAccessibleForFree: false,
    applicationCategory: "BusinessApplication", applicationSubCategory: "Accounting software",
    operatingSystem: "Windows 10, Windows 11, macOS, Linux, Android, Web browser",
    softwareVersion: version, downloadUrl: `${SITE}/download`, installUrl: `${SITE}/download`,
    image: OG_IMAGE, screenshot: `${SITE}/brand/screenshot-dashboard.png`,
    featureList: ["GST invoices, quotations and POS billing", "Receipts, payments, cheques and UPI QR", "Purchase orders, RFQ and goods receipts", "Stock with batches, serials and warehouses", "Bank statement import and reconciliation", "Profit & loss, balance sheet and GST returns (GSTR-1, GSTR-3B)", "Leads & CRM", "Service desk and AMC contracts", "Customer and supplier portals", "Roles, branches, approvals and audit log"],
    inLanguage: "en-IN", publisher: { "@id": ORG["@id"] }, provider: { "@id": ORG["@id"] },
    offers: PAID_PLANS.map((id) => PLANS[id]).map((p) => ({
      "@type": "Offer", name: `${p.name} plan`, description: p.tagline, price: rupees(p.price.monthly), priceCurrency: "INR",
      url: `${SITE}/register`, availability: "https://schema.org/InStock", category: "subscription",
      priceSpecification: { "@type": "UnitPriceSpecification", price: rupees(p.price.monthly), priceCurrency: "INR", referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" }, valueAddedTaxIncluded: false },
    })),
  };
}

/** The schema.org graph for one page. */
export function structuredData(page: SeoPage, version: string) {
  const graph: object[] = [
    ORG,
    { "@type": "WebSite", "@id": `${SITE}/#website`, name: SITE_NAME, alternateName: ["Foxlator Accounting", "Foxlator GST Billing"], url: `${SITE}/`, inLanguage: "en-IN", publisher: { "@id": ORG["@id"] } },
    { "@type": "WebPage", "@id": `${url(page.path)}#webpage`, url: url(page.path), name: page.title, description: page.description, inLanguage: "en-IN", isPartOf: { "@id": `${SITE}/#website` }, primaryImageOfPage: OG_IMAGE, ...(page.path === "/" || page.path === "/download" ? { about: { "@id": `${SITE}/#software` } } : {}), ...(page.crumb ? { breadcrumb: { "@id": `${url(page.path)}#breadcrumb` } } : {}) },
  ];
  if (page.path === "/" || page.path === "/download") graph.push(software(version));
  if (page.crumb) {
    const trail = [{ name: SITE_NAME, item: `${SITE}/` }, ...(page.post ? [{ name: "Blog", item: url("/blog") }] : []), { name: page.crumb, item: url(page.path) }];
    graph.push({ "@type": "BreadcrumbList", "@id": `${url(page.path)}#breadcrumb`, itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, ...t })) });
  }
  if (page.path === "/blog") graph.push({ "@type": "Blog", "@id": `${url("/blog")}#blog`, name: "Foxlator Blog", url: url("/blog"), inLanguage: "en-IN", publisher: { "@id": ORG["@id"] }, blogPost: POSTS.map((p) => ({ "@id": `${url(`/blog/${p.slug}`)}#article` })) });
  if (page.post) {
    const p = page.post;
    graph.push({
      "@type": "BlogPosting", "@id": `${url(page.path)}#article`, headline: p.title, description: p.description, url: url(page.path),
      mainEntityOfPage: { "@id": `${url(page.path)}#webpage` }, datePublished: p.published, dateModified: p.updated,
      author: { "@id": ORG["@id"] }, publisher: { "@id": ORG["@id"] }, image: OG_IMAGE, inLanguage: "en-IN",
      keywords: p.keywords.join(", "), wordCount: p.body.split(/\s+/).filter(Boolean).length,
      isPartOf: { "@id": `${url("/blog")}#blog` }, articleSection: "GST",
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/** Everything that goes in <head> for one public page (between the <!--seo--> markers of index.html). */
export function seoHead(page: SeoPage, version: string): string {
  const u = url(page.path);
  const json = JSON.stringify(structuredData(page, version)).replace(/</g, "\\u003c");
  return [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    `<link rel="canonical" href="${u}" />`,
    `<meta property="og:type" content="${page.post ? "article" : "website"}" />`,
    ...(page.post ? [`<meta property="article:published_time" content="${page.post.published}" />`, `<meta property="article:modified_time" content="${page.post.updated}" />`] : []),
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${u}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Foxlator accounting software dashboard" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`,
    `<script type="application/ld+json">${json}</script>`,
  ].join("\n    ");
}

/** Plain HTML shown inside #root until the app starts (and to crawlers that do not run JavaScript). */
export function seoBody(page: SeoPage): string {
  const links = SEO_PAGES.filter((p) => p.path !== page.path).map((p) => `<a href="${p.path}">${esc(p.crumb ?? "Home")}</a>`).join(" · ");
  const cta = `<p><a href="/register">Start a 30-day free trial</a> · <a href="/login">Sign in</a> · ${links}</p>`;
  const wrap = (inner: string) => `<main style="max-width:48rem;margin:3rem auto;padding:0 1rem;font-family:system-ui,sans-serif;line-height:1.6">${inner}${cta}</main>`;
  // Articles are written out in full, so search engines read them without running the app.
  if (page.post) return wrap(`<article><h1>${esc(page.post.title)}</h1><p>${esc(page.post.updated)}</p>${mdToHtml(page.post.body)}</article>`);
  if (page.path === "/blog") return wrap(`<h1>${esc(page.heading)}</h1><p>${esc(page.intro)}</p><ul>${POST_PAGES.map((p) => `<li><a href="${p.path}">${esc(p.title)}</a>: ${esc(p.description)}</li>`).join("")}</ul>`);
  return wrap(`<h1>${esc(page.heading)}</h1><p>${esc(page.intro)}</p>`);
}

export function sitemapXml(lastmod: string): string {
  const rows = ALL_PAGES.map((p) => `  <url><loc>${url(p.path)}</loc><lastmod>${p.updated ?? lastmod}</lastmod><changefreq>${p.path === "/" || p.path === "/download" || p.path === "/blog" ? "weekly" : "monthly"}</changefreq><priority>${p.path === "/" ? "1.0" : p.path === "/download" ? "0.9" : p.post || p.path === "/blog" ? "0.7" : "0.5"}</priority></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`;
}

/** Pages that are private to a user or a link (never useful in search results). */
export const PRIVATE_PREFIXES = ["/api/", "/app", "/portal/", "/pay/", "/verify", "/billing/", "/print", "/vendor", "/invite", "/reset", "/scan"];

export function robotsTxt(): string {
  return ["User-agent: *", "Allow: /", ...PRIVATE_PREFIXES.map((p) => `Disallow: ${p}`), "", `Sitemap: ${SITE}/sitemap.xml`, ""].join("\n");
}
