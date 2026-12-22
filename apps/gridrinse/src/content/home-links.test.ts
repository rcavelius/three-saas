import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TOOLS } from "./tools";

// The home page's first screen must keep a one-tap path to a tool page (phone width included).
describe("home page first screen", () => {
  const src = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
  it("links a tool page right under the headline", () => {
    const m = src.match(/<Link href="\/tools\/([a-z0-9-]+)" className="btn-pop/);
    expect(m).not.toBeNull();
    expect(TOOLS.some((t) => t.slug === m![1])).toBe(true);
  });
  it("lists only real tools as free sample links", () => {
    const m = src.match(/const QUICK_JOBS = \[([^\]]+)\]/);
    const slugs = [...(m?.[1] ?? "").matchAll(/"([a-z0-9-]+)"/g)].map((x) => x[1]!);
    expect(slugs.length).toBeGreaterThanOrEqual(3);
    for (const s of slugs) expect(TOOLS.some((t) => t.slug === s)).toBe(true);
  });
  it("leads the sample links with the top 3 jobs: duplicates, blank rows, dates", () => {
    const m = src.match(/const QUICK_JOBS = \[([^\]]+)\]/);
    const slugs = [...(m?.[1] ?? "").matchAll(/"([a-z0-9-]+)"/g)].map((x) => x[1]!);
    expect(slugs.slice(0, 3)).toEqual(["remove-duplicates-csv", "remove-blank-rows-csv", "fix-dates-csv"]);
  });
});
