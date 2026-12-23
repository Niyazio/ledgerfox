import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { ALL_PAGES, robotsTxt, seoBody, seoHead, sitemapXml } from "./src/shared/seo";

const BUILD_ID = Date.now().toString(36);
// From package.json, so the version is right however the build is started (npm script or npx).
const VERSION: string = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")).version;

/** Emits the list of files the service worker precaches so the app shell works offline. */
function precacheManifest(): Plugin {
  return {
    name: "ledgerfox-precache-manifest",
    apply: "build",
    generateBundle(_opts, bundle) {
      // The PDF reader (about 1.7 MB) is left out: it loads only when someone imports a PDF price list.
      const built = Object.keys(bundle).filter((f) => !f.endsWith(".html") && !f.endsWith(".map") && !/^assets\/pdf(\.worker)?[.-]/.test(f)).map((f) => `/${f}`);
      const statics = ["/", "/favicon.svg", "/theme.js", "/manifest.webmanifest", "/brand/icon-192.png"];
      this.emitFile({ type: "asset", fileName: "precache-manifest.json", source: JSON.stringify({ version: BUILD_ID, files: [...statics, ...built] }) });
      // Open tabs compare this with their own build to offer "Reload to update".
      this.emitFile({ type: "asset", fileName: "version.json", source: JSON.stringify({ build: BUILD_ID, version: VERSION }) });
    },
  };
}

/**
 * Search engines: each public page gets its own HTML file with its title, description, canonical link, social
 * preview and schema.org data (index.html for "/", download.html for "/download"...), plus sitemap.xml and robots.txt.
 */
function seoPages(): Plugin {
  let template = "";
  const fill = (html: string, i: number) =>
    html.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => seoHead(ALL_PAGES[i], VERSION)).replace("<!--seo-body-->", () => seoBody(ALL_PAGES[i]));
  return {
    name: "foxlator-seo-pages",
    enforce: "post",
    apply: "build",
    // "post": the HTML already has the built script and style tags, so every page loads the same app.
    transformIndexHtml: { order: "post", handler: (html) => ((template = html), fill(html, 0)) },
    generateBundle() {
      if (!template) throw new Error("seo: index.html was not processed");
      ALL_PAGES.forEach((p, i) => { if (i > 0) this.emitFile({ type: "asset", fileName: p.file, source: fill(template, i) }); });
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemapXml(new Date().toISOString().slice(0, 10)) });
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robotsTxt() });
    },
  };
}

export default defineConfig({
  define: { __BUILD_ID__: JSON.stringify(BUILD_ID), __APP_VERSION__: JSON.stringify(VERSION) },
  root: "src/web",
  publicDir: fileURLToPath(new URL("./public", import.meta.url)),
  plugins: [react(), tailwindcss(), precacheManifest(), seoPages()],
  resolve: { alias: { "@shared": fileURLToPath(new URL("./src/shared", import.meta.url)) } },
  build: { outDir: fileURLToPath(new URL("./dist", import.meta.url)), emptyOutDir: true, sourcemap: false },
  server: { proxy: { "/api": "http://127.0.0.1:8787" } },
});
