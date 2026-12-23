import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { ALL_PAGES, POST_PAGES, PRIVATE_PREFIXES, SEO_PAGES, robotsTxt, seoBody, seoHead, seoPage, sitemapXml, structuredData } from "../src/shared/seo";
import { POSTS, mdToHtml } from "../src/shared/blog";
import { PAID_PLANS, PLANS } from "../src/shared/plans";

describe("search engine data", () => {
  it("gives every public page its own short title, description and file", () => {
    expect(new Set(ALL_PAGES.map((p) => p.title)).size).toBe(ALL_PAGES.length);
    expect(new Set(ALL_PAGES.map((p) => p.file)).size).toBe(ALL_PAGES.length);
    for (const p of ALL_PAGES) {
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
    for (const p of ALL_PAGES) expect(xml).toContain(`<loc>https://foxlator.niyazio.com${p.path === "/" ? "/" : p.path}</loc>`);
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

  it("publishes each GST article as its own page with article data and the full text", () => {
    expect(POST_PAGES.length).toBe(POSTS.length);
    expect(new Set(POSTS.map((p) => p.slug)).size).toBe(POSTS.length);
    for (const page of POST_PAGES) {
      const post = page.post!;
      expect(post.slug).toMatch(/^[a-z0-9-]+$/);
      expect(page.file).toBe(`blog/${post.slug}.html`);
      expect(post.updated >= post.published).toBe(true);
      const graph = structuredData(page, "1.2.3")["@graph"] as Record<string, unknown>[];
      const article = graph.find((n) => n["@type"] === "BlogPosting")!;
      expect(article).toMatchObject({ headline: post.title, datePublished: post.published, dateModified: post.updated });
      expect((graph.find((n) => n["@type"] === "BreadcrumbList")!.itemListElement as unknown[]).length).toBe(3);
      const body = seoBody(page);
      expect(body).toContain(`<h1>${post.title}</h1>`);
      expect(body).toMatch(/<h2>/);
      // Every internal link in an article points at a real page.
      for (const [, href] of mdToHtml(post.body).matchAll(/href="([^"]+)"/g)) expect(href.startsWith("https://") || !!seoPage(href)).toBe(true);
      expect(post.body).toMatch(/not tax advice/);
    }
    const blog = structuredData(seoPage("/blog")!, "1.2.3")["@graph"] as { "@type": string; blogPost?: unknown[] }[];
    expect(blog.find((n) => n["@type"] === "Blog")?.blogPost).toHaveLength(POSTS.length);
  });

  it("turns the article Markdown into escaped HTML", () => {
    const html = mdToHtml("## Head <x>\n\nA **bold** [link](/blog) and [bad](javascript:alert(1)).\n\n- one\n- two\n\n1. first\n\n| a | b |\n| --- | --- |\n| 1 | 2 |");
    expect(html).toContain("<h2>Head &lt;x&gt;</h2>");
    expect(html).toContain('<strong>bold</strong> <a href="/blog">link</a>');
    expect(html).not.toContain('href="javascript');
    expect(html).toContain("<ul><li>one</li><li>two</li></ul>");
    expect(html).toContain("<ol><li>first</li></ol>");
    expect(html).toContain("<thead><tr><th>a</th><th>b</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody>");
  });
});
