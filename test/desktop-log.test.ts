import { describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { flushLog, log, setLogFolder } from "../src/desktop/log";

describe("desktop log", () => {
  it("writes timestamped lines in order and keeps the file small", async () => {
    const dir = mkdtempSync(join(tmpdir(), "fx-log-"));
    setLogFolder(dir);
    log("start", { version: "1.2.3" });
    log("page-unresponsive", { url: "https://foxlator.niyazio.com/app" });
    await flushLog();
    const lines = readFileSync(join(dir, "foxlator.log"), "utf8").trim().split("\n");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/^\d{4}-\d{2}-\d{2}T\S+ start \{"version":"1.2.3"\}$/);
    expect(lines[1]).toContain("page-unresponsive");

    writeFileSync(join(dir, "foxlator.log"), "x".repeat(1_000_001));
    log("after-rotate");
    await flushLog();
    expect(existsSync(join(dir, "foxlator.old.log"))).toBe(true);
    expect(readFileSync(join(dir, "foxlator.log"), "utf8")).toMatch(/after-rotate/);
  });
});
