import { checkPracticeAccess } from "./services/education";
import { parseModulesOff, type ModuleKey } from "@shared/modules";
import { education } from "./routes/education";
import { collect, payPublic, portalPublic } from "./routes/collect";
import { customise } from "./routes/customise";
import { projects } from "./routes/projects";
import { taxcheck } from "./routes/taxcheck";
import { cheques } from "./routes/cheques";
import { interest } from "./routes/interest";
import { purchasing } from "./routes/purchasing";
import { crm } from "./routes/crm";
import { service } from "./routes/service";
import { advanced } from "./routes/advanced";
import { Hono } from "hono";
import type { AppEnv, Env } from "./env";
import { TRIAL_DAYS } from "@shared/plans";
import { AppError, fromDbError } from "./lib/errors";
import { requireAuth, requireCompany } from "./lib/auth";
import { idempotency } from "./lib/idempotency";
import { newId } from "./lib/crypto";
import authRoutes from "./routes/auth";
import orgRoutes, { invitations } from "./routes/orgs";
import settings from "./routes/settings";
import accounts from "./routes/accounts";
import journals from "./routes/journals";
import contacts from "./routes/contacts";
import items from "./routes/items";
import documents from "./routes/documents";
import payments from "./routes/payments";
import expenses from "./routes/expenses";
import banking from "./routes/banking";
import assets from "./routes/assets";
import reports from "./routes/reports";
import daybook from "./routes/daybook";
import imports from "./routes/imports";
import recurring from "./routes/recurring";
import priceLists from "./routes/priceLists";
import production from "./routes/production";
import clients from "./routes/clients";
import assistant from "./routes/assistant";
import pos from "./routes/pos";
import files from "./routes/files";
import exportdata from "./routes/exportdata";
import payroll from "./routes/payroll";
import { verifyPublic, verifyToken } from "./routes/verify";
import backups from "./routes/backups";
import { VERSION } from "./version";
import billing from "./routes/billing";
import { licenceCloud, licenceDesktop } from "./routes/licence";
import { autopayRequired, hasFeature, renewRequired, requireFeature } from "./services/billing";
import { desktopLicenceState, licensingOn } from "./services/licence";


const app = new Hono<AppEnv>();

app.use("*", async (c, next) => {
  const requestId = c.req.header("cf-ray") ?? newId();
  c.set("requestId", requestId);
  await next();
  c.header("X-Request-Id", requestId);
  c.header("X-Content-Type-Options", "nosniff");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
  c.header("X-Frame-Options", "DENY");
  if (new URL(c.req.url).protocol === "https:") c.header("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  c.header("Cache-Control", c.res.headers.get("Cache-Control") ?? "no-store");
});

/**
 * CSRF defence for cookie-authenticated mutations: require a custom header (forces a CORS preflight that
 * we never approve cross-origin) and, when present, an Origin matching the request host.
 */
app.use("/api/*", async (c, next) => {
  const m = c.req.method;
  // Razorpay's webhook carries no cookies and is authenticated by its HMAC signature instead.
  if (c.req.path === "/api/billing/webhook" || c.req.path.startsWith("/api/pay/webhook/")) return next();
  // API keys (Authorization: Bearer lfk_…) carry no cookies, so a forged browser request cannot use them.
  if (/^Bearer lfk_/.test(c.req.header("authorization") ?? "") && !c.req.header("cookie")) return next();
  if (m !== "GET" && m !== "HEAD" && m !== "OPTIONS") {
    if (c.req.header("x-requested-with") !== "ledgerfox") throw new AppError(403, "CSRF", "Missing request header");
    const origin = c.req.header("origin");
    if (origin && new URL(origin).host !== new URL(c.req.url).host) throw new AppError(403, "CSRF", "Cross-origin request rejected");
  }
  await next();
});

/** Where the download page sends people. Installers (~100 MB) live on GitHub Releases: free, and too big for Workers assets. */
const DOWNLOADS: Record<string, { pattern: RegExp; file: string }> = {
  windows: { pattern: /-Setup-x64\.exe$/, file: "Foxlator-Setup-x64.exe" },
  mac_arm64: { pattern: /-mac-arm64\.dmg$/, file: "Foxlator-mac-arm64.dmg" },
  mac_x64: { pattern: /-mac-x64\.dmg$/, file: "Foxlator-mac-x64.dmg" },
  linux: { pattern: /-linux-x86_64\.AppImage$/, file: "Foxlator-linux-x86_64.AppImage" },
  android: { pattern: /^Foxlator-android\.apk$|-android\.apk$/, file: "Foxlator-android.apk" },
};
const repoOf = (env: Env) => (env.GITHUB_REPO && /^[\w.-]+\/[\w.-]+$/.test(env.GITHUB_REPO) ? env.GITHUB_REPO : null);
app.get("/api/downloads", (c) => {
  const repo = repoOf(c.env);
  return c.json({
    available: Boolean(repo),
    releases_page: repo ? `https://github.com/${repo}/releases/latest` : null,
    files: repo ? Object.fromEntries(Object.keys(DOWNLOADS).map((k) => [k, `/api/downloads/${k}`])) : null,
  });
});
/**
 * Sends the visitor to the newest release that has a file for their system, whatever the file is called there. A
 * release can leave a system out (e.g. no macOS build that day); its visitors then get the previous version.
 */
app.get("/api/downloads/:platform", async (c) => {
  const repo = repoOf(c.env);
  const d = DOWNLOADS[c.req.param("platform")];
  if (!repo || !d) return c.json({ error: { code: "NOT_FOUND", message: "Unknown download" } }, 404);
  const fallback = `https://github.com/${repo}/releases/latest/download/${d.file}`;
  try {
    // The release list is cached for 10 minutes, so GitHub is asked a few times an hour at most.
    const api = `https://api.github.com/repos/${repo}/releases?per_page=10`;
    const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
    let res = cache ? await cache.match(api) : undefined;
    if (!res) {
      const fresh = await fetch(api, { headers: { "user-agent": "foxlator-downloads", accept: "application/vnd.github+json" } });
      if (!fresh.ok) return c.redirect(fallback, 302);
      res = new Response(await fresh.text(), { headers: { "content-type": "application/json", "cache-control": "public, max-age=600" } });
      if (cache) await cache.put(api, res.clone());
    }
    type Release = { draft?: boolean; prerelease?: boolean; assets?: { name: string; browser_download_url: string }[] };
    const list = (await res.json()) as Release[];
    for (const rel of Array.isArray(list) ? list : []) {
      if (rel.draft || rel.prerelease) continue;
      const asset = rel.assets?.find((a) => a.name === d.file) ?? rel.assets?.find((a) => d.pattern.test(a.name));
      if (asset) return c.redirect(asset.browser_download_url, 302);
    }
    return c.redirect(fallback, 302);
  } catch {
    return c.redirect(fallback, 302);
  }
});

app.get("/api/health", async (c) => {
  let db = "ok";
  try {
    await c.env.DB.prepare("SELECT 1").first();
  } catch {
    db = "error";
  }
  // Public and non-sensitive; readable cross-origin so the Android launcher can confirm an address is a Foxlator server.
  c.header("Access-Control-Allow-Origin", "*");
  return c.json({ status: db === "ok" ? "ok" : "degraded", db, version: VERSION, brand: c.env.BRAND_NAME ?? "Foxlator", time: new Date().toISOString() }, db === "ok" ? 200 : 503);
});

app.route("/api/auth", authRoutes);
app.route("/api/orgs", orgRoutes);
app.route("/api/invitations", invitations);
app.route("/api/verify", verifyPublic);
app.route("/api/backups", backups);
app.route("/api/billing", billing);
app.route("/api/pay", payPublic);
app.route("/api/portal", portalPublic);
app.route("/api/education", education);
app.route("/api/licence", licenceCloud);
app.route("/api/desktop/licence", licenceDesktop);
app.route("/api/clients", clients);

async function renewMessage(env: Env) {
  const keep = "Your data is safe: you can still view, print and export everything.";
  if (!licensingOn(env)) return `Your free trial or plan has ended. Renew in Settings → Plan & billing to continue adding entries. ${keep}`;
  const l = await desktopLicenceState(env);
  if (l.reason === "not_connected") return `Sign in to your Foxlator account in Settings → Plan & billing to continue (new accounts get a ${TRIAL_DAYS}-day free trial). ${keep}`;
  if (l.reason === "check_overdue") return `Connect this computer to the internet so it can check your plan, then click “Check now” in Settings → Plan & billing. ${keep}`;
  if (l.reason === "autopay_required") return `Start your free trial on the Foxlator website first (set up auto-pay), then click “Check now” in Settings → Plan & billing. ${keep}`;
  return `Your free trial or plan has ended. Renew on the Foxlator website, then click “Check now” in Settings → Plan & billing. ${keep}`;
}

const company = new Hono<AppEnv>();
company.use("*", requireAuth, requireCompany, idempotency);
// An old desktop data file opened view-only: Foxlator works online now, so this copy is for looking up and exporting.
company.use("*", async (c, next) => {
  if (c.env.DESKTOP_READONLY === "true" && c.req.method !== "GET") {
    throw new AppError(403, "READ_ONLY_FILE", "This old data file is open to view and export only. Foxlator now works online: use File → Work online, and sign in with your Foxlator account.");
  }
  await next();
});
// Education mode: only for organisations Foxlator approved, on a limited number of devices.
company.use("*", async (c, next) => { await checkPracticeAccess(c); await next(); });
// Free trial with auto-pay required: everything can be viewed, but new entries wait until auto-pay is set up.
company.use("*", async (c, next) => {
  // Company set-up (details, logo, payment QR, branches) is always allowed: it comes before the trial screen.
  const setup = /^\/api\/c\/[^/]+\/settings(\/|$)/.test(c.req.path) || c.req.path.endsWith("/recurring/run");
  if (c.req.method !== "GET" && !setup && !c.get("company").is_practice) {
    // Both checks at once: a save waits for one database round trip instead of two.
    const [autopay, renew] = await Promise.all([
      autopayRequired(c.env, c.get("company").org_id, c.get("user").email),
      renewRequired(c.env, c.get("company").org_id, c.get("user").email),
    ]);
    if (autopay) throw new AppError(402, "AUTOPAY_REQUIRED", "Start your free trial first: set up auto-pay in Settings → Plan & billing. Razorpay takes ₹5 to check your UPI or card and refunds it; nothing is charged until the trial ends.");
    if (renew) throw new AppError(402, "RENEW_REQUIRED", await renewMessage(c.env));
  }
  await next();
});
// Education mode: a practice company cannot produce documents that leave Foxlator as real ones (government
// e-invoice / e-way bill files, public verification QR codes).
company.use("*", async (c, next) => {
  if (c.get("company").is_practice && c.req.method !== "GET" && /\/(documents\/[^/]+\/gst\/(einvoice|eway)|verify)$/.test(c.req.path)) {
    throw new AppError(403, "PRACTICE_MODE", "Not available in a practice company (education mode): it is for learning, not for real business documents.");
  }
  await next();
});
// Features the company switched off (Settings → Features) are closed on the server too, with a clear message.
const MODULE_PATHS: [RegExp, ModuleKey, string][] = [
  [/^\/api\/c\/[^/]+\/pos(\/|$)/, "pos", "POS / counter billing"],
  [/^\/api\/c\/[^/]+\/production(\/|$)/, "manufacturing", "Manufacturing"],
  [/^\/api\/c\/[^/]+\/projects(\/|$)/, "projects", "Projects & time billing"],
  [/^\/api\/c\/[^/]+\/payroll(\/|$)/, "payroll", "Payroll"],
];
company.use("*", async (c, next) => {
  const off = parseModulesOff((c.get("company") as { modules_off?: string | null }).modules_off);
  if (off.length) {
    const hit = MODULE_PATHS.find(([re, key]) => off.includes(key) && re.test(c.req.path));
    if (hit) throw new AppError(403, "MODULE_OFF", `${hit[2]} is switched off for this company. Switch it on in Settings → Features.`);
  }
  await next();
});
// Plan features (hosted edition with billing on); registered before the routes so they run first.
company.use("/pos/*", async (c, next) => { await requireFeature(c, c.get("company").org_id, "pos"); await next(); });
company.use("/recurring/*", async (c, next) => {
  // The app's once-a-day background run has nothing to do on a plan without recurring invoices; say so quietly.
  if (c.req.method === "POST" && c.req.path.endsWith("/recurring/run") && c.req.query("auto") === "1" && !(await hasFeature(c, c.get("company").org_id, "recurring"))) return c.json({ created: [], errors: [] });
  await requireFeature(c, c.get("company").org_id, "recurring");
  await next();
});
company.use("/payroll/*", async (c, next) => { if (c.req.method !== "GET") await requireFeature(c, c.get("company").org_id, "payroll"); await next(); });
company.use("/reports/:gst{gstr1|gstr3b}", async (c, next) => { await requireFeature(c, c.get("company").org_id, "gst_returns"); await next(); });

company.route("/settings", settings);
company.route("/accounts", accounts);
company.route("/journals", journals);
company.route("/contacts", contacts);
company.route("/items", items);
company.route("/documents", documents);
company.route("/payments", payments);
company.route("/expenses", expenses);
company.route("/banking", banking);
company.route("/assets", assets);
company.route("/reports", reports);
company.route("/daybook", daybook);
company.route("/import", imports);
company.route("/recurring", recurring);
company.route("/pos", pos);
company.route("/price-lists", priceLists);
company.route("/production", production);
company.route("/assistant", assistant);
company.route("/attachments", files);
company.route("/export", exportdata);
company.route("/payroll", payroll);
company.route("/verify", verifyToken);
company.route("/collection", collect);
company.route("/", customise);
company.route("/projects", projects);
company.route("/tax-check", taxcheck);
company.route("/cheques", cheques);
company.route("/interest", interest);
company.route("/purchasing", purchasing);
company.route("/crm", crm);
company.route("/service", service);
company.route("/", advanced);
app.route("/api/c/:companyId", company);

app.all("/api/*", (c) => c.json({ error: { code: "NOT_FOUND", message: "Unknown API route" } }, 404));

// Non-API paths are served by static assets (SPA fallback is configured in wrangler.jsonc).
app.all("*", async (c) => {
  if (c.env.ASSETS) return c.env.ASSETS.fetch(c.req.raw);
  return c.text("Not found", 404);
});

app.onError((err, c) => {
  const e = err instanceof AppError ? err : fromDbError(err);
  if (e) {
    if (e.status >= 500) console.error(JSON.stringify({ level: "error", requestId: c.get("requestId"), code: e.code, message: e.message }));
    return c.json({ error: { code: e.code, message: e.message, details: e.details } }, e.status as 400);
  }
  console.error(JSON.stringify({ level: "error", requestId: c.get("requestId"), path: new URL(c.req.url).pathname, message: (err as Error)?.message, stack: (err as Error)?.stack?.slice(0, 2000) }));
  return c.json({ error: { code: "INTERNAL", message: "Something went wrong. The error has been logged.", request_id: c.get("requestId") } }, 500);
});

export default app;
