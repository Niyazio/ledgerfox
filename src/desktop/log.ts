/**
 * A small diary of what went wrong on this computer: freezes, crashes and failed background jobs, with the time.
 * Kept in the settings folder (logs/foxlator.log, about 1 MB at most; the older half moves to foxlator.old.log).
 * Help → Open log folder shows it, so a customer can email it to support. It never holds passwords or business data.
 */
import { appendFile, mkdir, rename, stat } from "node:fs/promises";
import { join } from "node:path";

const MAX_BYTES = 1_000_000;
let dir = "";
let chain: Promise<void> = Promise.resolve();

export function setLogFolder(folder: string) { dir = folder; }
export const logFolder = () => dir;

/** Adds one line (in order, never blocking the caller); problems writing the log are ignored. */
export function log(event: string, details: Record<string, unknown> = {}) {
  if (!dir) return;
  const line = `${new Date().toISOString()} ${event} ${JSON.stringify(details)}\n`;
  chain = chain.then(async () => {
    await mkdir(dir, { recursive: true });
    const file = join(dir, "foxlator.log");
    const size = await stat(file).then((s) => s.size, () => 0);
    if (size > MAX_BYTES) await rename(file, join(dir, "foxlator.old.log"));
    await appendFile(file, line);
  }).catch(() => undefined);
}

/** Waits for the lines written so far (for tests and before quitting). */
export const flushLog = () => chain;
