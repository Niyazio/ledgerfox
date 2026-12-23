# Search engines (SEO) and Google rich results

## What the site does
- **Own HTML for each public page** (`/`, `/download`, `/security`, `/privacy`, `/terms`): title, description, canonical link, Open Graph / Twitter preview, and schema.org JSON-LD. The build writes these from `src/shared/seo.ts` (vite.config.ts).
- **Structured data:**
  - `Organization` (Niyazio, logo, support email);
  - `WebSite` (site name "Foxlator" in results);
  - `WebPage`, with a `BreadcrumbList` on sub-pages;
  - `SoftwareApplication` on the home and download pages, with the real plan prices from `src/shared/plans.ts` and the current version.
- **Blog:** GST guides at `/blog`, written in `src/shared/blog.ts`. Each article is built as its own page (`dist/blog/<slug>.html`) with the full text, `BlogPosting` data and breadcrumbs. To add one, add an entry to `POSTS`, keeping `updated` honest.
- **Search files:** `sitemap.xml` and `robots.txt` (private areas such as `/app`, `/api/`, portals and payment links are disallowed).
- **Hidden from search:** every non-public page is marked `noindex` (`src/web/lib/seo.ts`).
- **Social preview image:** `public/brand/og-image.png` (1200 × 630). Rebuild it with `node scripts/brand/og.mjs`.
- **No star ratings are claimed.** Google shows star ratings for software only with real reviews; adding made-up ones breaks Google's rules and can get the site penalised.

## One-time steps for the owner (free)
1. **Google Search Console:**
   - Open https://search.google.com/search-console and add the property `https://foxlator.niyazio.com` (URL-prefix).
   - Verify it with the **HTML tag** method: send the tag's `content` value to the developer, who adds it to `src/web/index.html`. Or use the DNS method in Cloudflare.
2. **Sitemap:** Search Console → **Sitemaps** → submit `sitemap.xml`.
3. **Indexing:** Search Console → **URL inspection** → `https://foxlator.niyazio.com/` → **Request indexing**. Repeat for `/download`.
4. **Check the structured data:** https://search.google.com/test/rich-results with `https://foxlator.niyazio.com/`.
5. **Bing (optional):** https://www.bing.com/webmasters → import from Search Console.

Google usually takes a few days to a few weeks to show the new title, site name and logo.
