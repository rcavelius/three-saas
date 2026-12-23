import { describe, expect, it } from "vitest";
import { GUIDES, guideToolSlug } from "./guides";
import { TOOLS } from "./tools";

describe("guide cards lead with a tool", () => {
  it("every guide with a /tools/ link resolves to a real tool page", () => {
    for (const g of GUIDES) {
      const s = guideToolSlug(g);
      if (s) expect(TOOLS.some((t) => t.slug === s), `${g.slug} -> ${s}`).toBe(true);
    }
  });
  it("blank-rows-in-exports points at remove-blank-rows-csv", () => {
    const g = GUIDES.find((x) => x.slug === "blank-rows-in-exports")!;
    expect(guideToolSlug(g)).toBe("remove-blank-rows-csv");
  });
});
