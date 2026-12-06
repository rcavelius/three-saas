import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("GuideShell top call", () => {
  const src = readFileSync(join(__dirname, "GuideShell.tsx"), "utf8");
  it("puts a Create endpoint call before the article body", () => {
    const top = src.indexOf('data-testid="guide-top-call"');
    expect(top).toBeGreaterThan(-1);
    expect(top).toBeLessThan(src.indexOf("<article"));
    expect(src.slice(top, src.indexOf("<article"))).toContain("<CreateEndpointButton");
  });
});

describe("guides index call", () => {
  it("has a Create endpoint call above the guide list", () => {
    const src = readFileSync(join(__dirname, "page.tsx"), "utf8");
    const top = src.indexOf('data-testid="guides-top-call"');
    expect(top).toBeGreaterThan(-1);
    expect(top).toBeLessThan(src.indexOf("<ul"));
    expect(src.slice(top, src.indexOf("<ul"))).toContain("<CreateEndpointButton");
  });
});
