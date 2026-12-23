import { useEffect } from "react";
import { useLocation } from "react-router";
import { SEO_PAGES, SITE, seoPage } from "@shared/seo";

function meta(selector: string, make: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (!el) { el = make(); document.head.appendChild(el); }
  el.setAttribute(attr, value);
}
const tag = (name: string, attrs: Record<string, string>) => () => Object.assign(document.createElement(name), attrs);

/**
 * Keeps the title, description, canonical link and robots tag right as people move around the site. Public pages get
 * their own (the same as the build writes into their HTML, src/shared/seo.ts); every other page (sign-in, the app,
 * portals and payment links) is marked noindex so it never shows up in search results.
 */
export function useSeoHead() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = seoPage(pathname);
    meta('meta[name="robots"]', tag("meta", { name: "robots" }), "content", page ? "index, follow, max-image-preview:large, max-snippet:-1" : "noindex, nofollow");
    if (page) {
      document.title = page.title;
      meta('meta[name="description"]', tag("meta", { name: "description" }), "content", page.description);
      meta('link[rel="canonical"]', tag("link", { rel: "canonical" }), "href", page.path === "/" ? `${SITE}/` : `${SITE}${page.path}`);
    } else {
      document.head.querySelector('link[rel="canonical"]')?.remove();
      // Pages that set their own title (a company's name) do so after this; only replace a public page's title.
      if (SEO_PAGES.some((p) => p.title === document.title)) document.title = "Foxlator";
    }
  }, [pathname]);
}
