import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PaidPassNote } from "./PaidPassNote";
import { passOffer } from "@/server/plans";

describe("PaidPassNote", () => {
  it("states the day pass price and links to pricing, from the catalog", () => {
    const html = renderToStaticMarkup(<PaidPassNote />);
    const pass = passOffer()!;
    expect(html).toContain(`$${pass.price} day pass`);
    expect(html).toContain('href="/pricing"');
    expect(html).toContain("no subscription");
  });
});
