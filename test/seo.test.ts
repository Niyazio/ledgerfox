import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PRIVATE_PREFIXES, SEO_PAGES, robotsTxt, seoHead, seoPage, sitemapXml, structuredData } from "../src/shared/seo";
import { PAID_PLANS, PLANS } from "../src/shared/plans";

describe("search engine data", () => {
  it("gives every public page its own short title, description and file", () => {
    expect(new Set(SEO_PAGES.map((p) => p.title)).size).toBe(SEO_PAGES.length);
    expect(new Set(SEO_PAGES.map((p) => p.file)).size).toBe(SEO_PAGES.length);
    for (const p of SEO_PAGES) {
      expect(p.title.length, p.title).toBeLessThanOrEqual(70);
      expect(p.description.length, p.description).toBeGreaterThan(50);
      expect(p.description.length, p.description).toBeLessThanOrEqual(160);
    }
    expect(seoPage("/download/")?.file).toBe("download.html");
    expect(seoPage("/app/1/dashboard")).toBeUndefined();
  });

  it("writes valid schema.org data with the real plan prices and no made-up ratings", () => {
    const home = structuredData(SEO_PAGES[0], "1.2.3");
    const parsed = JSON.parse(JSON.stringify(home));
    expect(parsed["@context"]).toBe("https://schema.org");
    const types = parsed["@graph"].map((n: { "@type": string }) => n["@type"]);
    expect(types).toEqual(expect.arrayContaining(["Organization", "WebSite", "WebPage", "SoftwareApplication"]));
    const app = parsed["@graph"].find((n: { "@type": string }) => n["@type"] === "SoftwareApplication");
    expect(app.softwareVersion).toBe("1.2.3");
    expect(app.offers.map((o: { price: string }) => o.price)).toEqual(PAID_PLANS.map((id) => (PLANS[id].price.monthly / 100).toFixed(2)));
    expect(JSON.stringify(home)).not.toMatch(/aggregateRating|"review"/);
    const privacy = structuredData(seoPage("/privacy")!, "1.2.3")["@graph"] as { "@type": string; itemListElement?: unknown[] }[];
    expect(privacy.find((n) => n["@type"] === "BreadcrumbList")?.itemListElement).toHaveLength(2);
    expect(privacy.some((n) => n["@type"] === "SoftwareApplication")).toBe(false);
  });

  it("puts the canonical link, social preview and JSON-LD in the page head safely", () => {
    const head = seoHead(seoPage("/download")!, "1.2.3");
    expect(head).toContain('<link rel="canonical" href="https://foxlator.niyazio.com/download" />');
    expect(head).toContain('property="og:image" content="https://foxlator.niyazio.com/brand/og-image.png"');
    const json = head.match(/<script type="application\/ld\+json">(.*)<\/script>/)![1];
    expect(json).not.toContain("<");
    expect(() => JSON.parse(json)).not.toThrow();
  });

  it("lists public pages in the sitemap and keeps private pages out of search", () => {
    const xml = sitemapXml("2026-12-23");
    for (const p of SEO_PAGES) expect(xml).toContain(`<loc>https://foxlator.niyazio.com${p.path === "/" ? "/" : p.path}</loc>`);
    const robots = robotsTxt();
    expect(robots).toContain("Sitemap: https://foxlator.niyazio.com/sitemap.xml");
    for (const p of ["/app", "/api/", "/portal/", "/pay/"]) expect(robots).toContain(`Disallow: ${p}`);
    for (const p of SEO_PAGES) expect(PRIVATE_PREFIXES.some((x) => p.path.startsWith(x))).toBe(false);
  });

  it("keeps the markers the build fills in index.html", () => {
    const html = readFileSync("src/web/index.html", "utf8");
    expect(html).toMatch(/<!--seo-->[\s\S]*<!--\/seo-->/);
    expect(html).toContain('<div id="root"><!--seo-body--></div>');
  });
});
