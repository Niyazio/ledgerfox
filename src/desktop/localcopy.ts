/**
 * Automatic local copy: while the app is signed in and online, every company the person can open is saved as a full
 * data file in a folder on this computer (default Documents\Foxlator Data, changeable in File → Local copy folder).
 * The Foxlator cloud (D1) stays the main copy; this one is for the customer's own records, with no manual export.
 *
 * Layout: <folder>/<Company>/<Company> - latest.json (always the newest) and <Company> - YYYY-MM-DD.json (one per
 * day, the newest 30 kept). Files are written to a temporary name first and then renamed, so a copy is never half
 * written. The downloads run inside the signed-in page, with its own session; nothing else is sent anywhere.
 *
 * Every file step is asynchronous: this runs in the app's main process, which also keeps the window responding, so a
 * large company (or a slow disk or virus scanner) must never hold it up.
 */
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, writeFile, access } from "node:fs/promises";
import { join } from "node:path";

/** The part of Electron's WebContents used here (kept local so the website's checks need no Electron install). */
export interface PageRunner { executeJavaScript(code: string, userGesture?: boolean): Promise<unknown> }

const KEEP_DAYS = 30;
// eslint-disable-next-line no-control-regex -- control characters are not allowed in Windows file names
const safeName = (s: string) => s.replace(/[<>:"/\\|?*\u0000-\u001f]+/g, "_").replace(/[. ]+$/, "").slice(0, 80) || "Company";

/** Runs in the page: the signed-in person's companies, or null when signed out or offline. */
const LIST_JS = `(async () => {
  if (!navigator.onLine) return null;
  const r = await fetch("/api/auth/me", { headers: { "x-requested-with": "ledgerfox" }, cache: "no-store" });
  if (!r.ok) return null;
  const me = await r.json();
  return me.user ? me.companies.map((c) => ({ id: c.id, name: c.name })) : null;
})()`;

const exportJs = (id: string) => `(async () => {
  const r = await fetch("/api/c/${id}/export", { headers: { "x-requested-with": "ledgerfox", "x-ledgerfox-local-copy": "1" }, cache: "no-store" });
  return r.ok ? await r.text() : null;
})()`;

async function writeAtomic(file: string, text: string) {
  const tmp = `${file}.part`;
  await writeFile(tmp, text);
  await rename(tmp, file);
}
const exists = (f: string) => access(f).then(() => true, () => false);
// Skip rewriting when nothing changed since the last copy (the export time itself is ignored).
const digest = (t: string) => createHash("sha256").update(t.replace(/"exported_at":"[^"]*"/, "")).digest("hex");
/** Lets the window handle clicks and typing between two companies. */
const breathe = () => new Promise<void>((r) => setImmediate(r));

/** Save every company once. Returns how many were saved; throws only for problems with the folder. */
export async function saveLocalCopy(page: PageRunner, folder: string, onSaved?: (name: string, bytes: number) => void): Promise<number> {
  const list = (await page.executeJavaScript(LIST_JS, true).catch(() => null)) as { id: string; name: string }[] | null;
  if (!list?.length) return 0;
  await mkdir(folder, { recursive: true });
  const today = new Date().toISOString().slice(0, 10);
  let saved = 0;
  for (const co of list) {
    if (!/^[0-9a-f-]{36}$/.test(co.id)) continue;
    const text = (await page.executeJavaScript(exportJs(co.id), true).catch(() => null)) as string | null;
    if (!text || !text.startsWith("{")) continue;
    const name = safeName(co.name);
    const dir = join(folder, name);
    await mkdir(dir, { recursive: true });
    const latest = join(dir, `${name} - latest.json`);
    const previous = await readFile(latest, "utf8").catch(() => null);
    const same = previous !== null && digest(previous) === digest(text);
    if (!same) await writeAtomic(latest, text);
    const daily = join(dir, `${name} - ${today}.json`);
    if (!same || !(await exists(daily))) await writeAtomic(daily, text);
    const old = (await readdir(dir)).filter((f) => /^.+ - \d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse().slice(KEEP_DAYS);
    for (const f of old) await rm(join(dir, f), { force: true });
    saved++;
    onSaved?.(name, text.length);
    await breathe();
  }
  return saved;
}
