// Builds the social preview image (public/brand/og-image.png, 1200 × 630, shown when a link is shared and used in
// search structured data) and the dashboard screenshot from the Store screenshots.   node scripts/brand/og.mjs
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { APP_ICON, BLUE } from "./fox.mjs";

const ROOT = join(import.meta.dirname, "..", "..");
const shot = `data:image/png;base64,${readFileSync(join(ROOT, "docs/store/screenshots/01-dashboard.png")).toString("base64")}`;
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<html><body style="margin:0;width:1200px;height:630px;overflow:hidden;font-family:system-ui,'Segoe UI',sans-serif;background:linear-gradient(135deg,${BLUE},#0b2a7a);color:#fff;position:relative">
  <div style="position:absolute;left:64px;top:72px;width:470px">
    <div style="display:flex;align-items:center;gap:18px">${APP_ICON.replace("<svg ", '<svg width="84" height="84" ')}<span style="font-size:56px;font-weight:700;letter-spacing:-1px">Foxlator</span></div>
    <div style="margin-top:36px;font-size:40px;font-weight:650;line-height:1.15">GST billing &amp; accounting for small business</div>
    <div style="margin-top:24px;font-size:24px;line-height:1.4;opacity:.85">Invoices, stock, banking, CRM and reports. Windows, Mac, Android and web.</div>
    <div style="margin-top:34px;display:inline-block;background:#fff;color:${BLUE};font-weight:700;font-size:22px;padding:12px 22px;border-radius:12px">30-day free trial</div>
  </div>
  <img src="${shot}" style="position:absolute;left:580px;top:90px;width:820px;border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.45)">
</body></html>`);
await page.screenshot({ path: join(ROOT, "public/brand/og-image.png") });
await page.setViewportSize({ width: 1280, height: 720 });
await page.setContent(`<html><body style="margin:0"><img src="${shot}" style="width:1280px;height:720px;display:block"></body></html>`);
await page.screenshot({ path: join(ROOT, "public/brand/screenshot-dashboard.png") });
await browser.close();
console.log("public/brand/og-image.png, public/brand/screenshot-dashboard.png");
