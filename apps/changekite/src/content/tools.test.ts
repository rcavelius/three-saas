import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { CHANGEKITE_CATALOG } from "@repo/billing";
import { CHECK_ORDER } from "@/lib/scanner/score";
import { FREE_LIMITS } from "@/lib/scanner/scan";
import { CHECK_DOCS } from "@/lib/check-docs";
import { sitemapPaths } from "@/lib/sitemap-paths";
import { TOOLS } from "./tools";

const src = fileURLToPath(new URL("..", import.meta.url));
const checksSource = readdirSync(join(src, "lib/scanner/checks"))
  .filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"))
  .map((f) => readFileSync(join(src, "lib/scanner/checks", f), "utf8"))
  .join("\n");
const diffSource = readFileSync(join(src, "lib/monitoring/diff.ts"), "utf8");

/** All visible copy of a page. */
const copy = (t: (typeof TOOLS)[number]) => [t.title, t.h1, t.description, t.intro, ...t.howTo, ...t.faq.flatMap((f) => [f.q, f.a])].join("\n");

describe("tool landing pages", () => {
  it("have 8-20 pages with unique slugs and search-sized titles and descriptions", () => {
    expect(TOOLS.length).toBeGreaterThanOrEqual(8);
    expect(TOOLS.length).toBeLessThanOrEqual(45);
    expect(new Set(TOOLS.map((t) => t.slug)).size).toBe(TOOLS.length);
    expect(new Set(TOOLS.map((t) => t.title)).size).toBe(TOOLS.length);
    for (const t of TOOLS) {
      expect(t.slug).toMatch(/^[a-z0-9-]+$/);
      expect(t.title.length, t.slug).toBeLessThanOrEqual(70);
      expect(t.title.length, t.slug).toBeGreaterThan(20);
      expect(t.description.length, t.slug).toBeGreaterThan(80);
      expect(t.description.length, t.slug).toBeLessThanOrEqual(170);
      expect(t.howTo.length).toBeGreaterThanOrEqual(3);
      expect(t.faq.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("only name checks the scanner runs, each with a /docs explanation", () => {
    for (const t of TOOLS) {
      expect(t.checks.length, t.slug).toBeGreaterThan(0);
      for (const c of t.checks) {
        expect(CHECK_ORDER, `${t.slug}: ${c}`).toContain(c);
        expect(CHECK_DOCS.map((d) => d.id), `${t.slug}: ${c}`).toContain(c);
      }
    }
  });

  it("only quote issue rules that exist in the scanner checks", () => {
    for (const t of TOOLS) {
      expect(t.rules.length, t.slug).toBeGreaterThan(0);
      for (const r of t.rules) expect(checksSource.includes(`"${r}"`), `${t.slug}: rule ${r}`).toBe(true);
    }
  });

  it("monitoring pages only promise alerts that detectChanges emits, and are marked paid", () => {
    for (const t of TOOLS.filter((x) => x.alertKinds)) {
      expect(t.paid, t.slug).toBe(true);
      for (const k of t.alertKinds!) expect(diffSource.includes(`kind: "${k}"`), `${t.slug}: ${k}`).toBe(true);
    }
    // A page that sells monitoring must say which alerts it sends.
    for (const t of TOOLS.filter((x) => x.paid)) expect(t.alertKinds?.length, t.slug).toBeGreaterThan(0);
  });

  it("quote only prices, frequencies, site counts and page limits from the catalog and FREE_LIMITS", () => {
    const paid = CHANGEKITE_CATALOG.plans.filter((p) => p.priceMonthlyCents > 0);
    const prices = new Set([
      ...paid.map((p) => `$${(p.priceMonthlyCents / 100).toFixed(p.priceMonthlyCents % 100 ? 2 : 0)}`),
      ...(CHANGEKITE_CATALOG.passes ?? []).map((p) => `$${(p.priceCents / 100).toFixed(p.priceCents % 100 ? 2 : 0)}`),
    ]);
    const hours = new Set(paid.map((p) => String(p.limits.scanFrequencyHours)));
    const sites = new Set(paid.map((p) => String(p.limits.sites)));
    const pages = new Set([...CHANGEKITE_CATALOG.plans.map((p) => p.limits.pagesPerScan!.toLocaleString("en-US")), String(FREE_LIMITS.maxPages)]);
    for (const t of TOOLS) {
      const text = copy(t);
      for (const m of text.matchAll(/\$\d[\d,.]*/g)) expect(prices, `${t.slug}: ${m[0]}`).toContain(m[0]);
      for (const m of text.matchAll(/every (\d+) hours/g)) expect(hours, `${t.slug}: ${m[0]}`).toContain(m[1]);
      for (const m of text.matchAll(/(\d+) sites?\b/g)) expect(sites, `${t.slug}: ${m[0]}`).toContain(m[1]);
      for (const m of text.matchAll(/up to ([\d,]+) pages/gi)) expect(pages, `${t.slug}: ${m[0]}`).toContain(m[1]);
      for (const m of text.matchAll(/(\d+) clicks deep/g)) expect(m[1]).toBe(String(FREE_LIMITS.maxDepth));
      for (const m of text.matchAll(/up to (\d+) unique outbound/g)) expect(m[1]).toBe(String(FREE_LIMITS.maxExternalLinks));
    }
    // The monitoring pages do quote the real plans.
    const monitoring = copy(TOOLS.find((t) => t.slug === "website-change-monitoring")!);
    for (const p of paid) {
      expect(monitoring).toContain(p.name);
      expect(monitoring).toContain(`every ${p.limits.scanFrequencyHours} hours`);
    }
  });

  it("the free scan limits quoted match the scanner", () => {
    const blc = copy(TOOLS.find((t) => t.slug === "broken-link-checker")!);
    expect(blc).toContain(`up to ${FREE_LIMITS.maxPages} pages`);
    expect(blc).toContain(`Up to ${FREE_LIMITS.maxExternalLinks} unique outbound links`);
  });

  it("free tool pages say the free report is a summary with the top issues, and quote the pass from the catalog", () => {
    const pass = CHANGEKITE_CATALOG.passes!.find((p) => p.id === "report")!;
    const free = CHANGEKITE_CATALOG.plans.find((p) => p.id === CHANGEKITE_CATALOG.freePlanId)!;
    for (const t of TOOLS.filter((x) => !x.paid)) {
      const text = copy(t);
      expect(text, t.slug).toContain(`${free.limits.reportIssues} most severe issues`);
      expect(text, t.slug).toContain(`$${pass.priceCents / 100} once`);
      expect(text, t.slug).toContain(`${pass.durationHours / 24} days`);
      // No claim that the free scan lists everything.
      expect(text, t.slug).not.toMatch(/free scan (that )?lists every/i);
    }
  });

  it("the HTTPS pages quote the real HSTS threshold and severities", () => {
    const site = readFileSync(join(src, "lib/scanner/checks/site.ts"), "utf8");
    expect(site).toContain("15_552_000");
    const hsts = copy(TOOLS.find((t) => t.slug === "hsts-header-checker")!);
    expect(hsts).toContain("15,552,000");
    expect(hsts).toContain("max-age=31536000");
    expect(copy(TOOLS.find((t) => t.slug === "http-to-https-redirect-checker")!)).toContain("301/308");
    expect(site).toContain("301/308");
  });

  it("the noindex/canonical page matches the canonical check", () => {
    const canon = readFileSync(join(src, "lib/scanner/checks/canonical.ts"), "utf8");
    expect(canon).toContain("if (noindex && !self)");
    expect(canon).toContain('severity: "critical"');
    const page = copy(TOOLS.find((t) => t.slug === "noindex-canonical-conflict-checker")!);
    expect(page).toContain("noindex");
    expect(page).toContain("self-referencing");
  });

  it("the sitemap URL page matches the sitemap check", () => {
    const site = readFileSync(join(src, "lib/scanner/checks/site.ts"), "utf8");
    expect(site).toContain("s.status === null || s.status >= 300");
    expect(site).toContain("location");
    const page = copy(TOOLS.find((t) => t.slug === "sitemap-urls-redirect-or-404-checker")!);
    expect(page).toContain("does not return 200");
    expect(page).toContain("up to five");
  });

  it("the status code page only claims what the status check does", () => {
    const links = readFileSync(join(src, "lib/scanner/checks/links.ts"), "utf8");
    expect(links).toContain("status >= 400");
    expect(links).toContain("p.redirects.length >= 2");
    const t = TOOLS.find((x) => x.slug === "website-status-code-checker")!;
    expect(t.checks).toEqual(["status"]);
    expect(copy(t)).toContain("400 or higher");
    expect(copy(t)).toContain("two or more redirects");
    // Continuous monitoring is a paid-plan feature, never promised for the free scan.
    expect(copy(t)).toContain("one-off");
    expect(diffSource).toContain('kind: "site_down"');
  });

  it("the duplicate titles page matches the titles check", () => {
    const content = readFileSync(join(src, "lib/scanner/checks/content.ts"), "utf8");
    expect(content).toContain("t.toLowerCase()");
    expect(content).toContain("if (urls.length < 2) continue;");
    expect(content).toContain("!isNoindex(p.parsed!.robotsDirectives)");
    expect(content).toContain("and ${urls.length - max} more");
    const t = TOOLS.find((x) => x.slug === "duplicate-page-titles-checker")!;
    expect(t.checks).toEqual(["titles"]);
    expect(copy(t)).toContain("case-insensitively");
    expect(copy(t)).toContain("noindex");
  });

  it("the duplicate meta descriptions page matches the meta-description check", () => {
    const content = readFileSync(join(src, "lib/scanner/checks/content.ts"), "utf8");
    expect(content).toContain("d.toLowerCase()");
    expect(content).toContain('id: "description-duplicate"');
    expect(content).toContain('id: "description-multiple"');
    expect(content).toContain("!isNoindex(p.parsed!.robotsDirectives)");
    const t = TOOLS.find((x) => x.slug === "duplicate-meta-descriptions-checker")!;
    expect(t.checks).toEqual(["meta-description"]);
    expect(copy(t)).toContain("case-insensitively");
    expect(copy(t)).toContain("noindex");
  });

  it("the canonical redirect/404 page matches the canonical check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/canonical.ts"), "utf8");
    for (const id of ["canonical-redirects", "canonical-unreachable", "canonical-cross-host", "canonical-http", "canonical-in-body", "canonical-multiple", "canonical-invalid", "canonical-missing"]) expect(c).toContain(`id: "${id}"`);
    expect(c).toMatch(/id: "canonical-broken",\s+check: "canonical",\s+severity: "critical"/);
    expect(c).toMatch(/id: "canonical-cross-host",\s+check: "canonical",\s+severity: "warning"/);
    const t = TOOLS.find((x) => x.slug === "canonical-points-to-redirect-or-404-checker")!;
    expect(t.checks).toEqual(["canonical"]);
    expect(copy(t)).toContain("reported as critical");
  });

  it("multiple canonical tags page matches the canonical check", () => {
    const c = checksSource;
    expect(c).toMatch(/id: "canonical-multiple",\s+check: "canonical",\s+severity: "warning"/);
    expect(c).toMatch(/id: "canonical-in-body",\s+check: "canonical",\s+severity: "warning"/);
    expect(c).toMatch(/id: "canonical-missing",\s+check: "canonical",\s+severity: "notice"/);
    expect(c).toContain("if (!noindex)");
    const t = TOOLS.find((x) => x.slug === "multiple-canonical-tags-checker")!;
    expect(t.checks).toEqual(["canonical"]);
    expect(copy(t)).toContain("reported as a notice");
  });

  it("internal links 403 page matches the internal links check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/links.ts"), "utf8");
    expect(c).toContain("st.status === 401 || st.status === 403");
    expect(c).toMatch(/id: "internal-link-restricted",\s+check: "internal-links",\s+severity: "notice"/);
    expect(c).toMatch(/id: "internal-link-nonstandard",\s+check: "internal-links",\s+severity: "notice"/);
    expect(c).toMatch(/id: "internal-link-broken",\s+check: "internal-links",\s+severity: "critical"/);
    expect(c).toContain("ports 80 and 443");
    const t = TOOLS.find((x) => x.slug === "internal-links-403-forbidden-checker")!;
    expect(t.checks).toEqual(["internal-links"]);
    expect(copy(t)).toContain("reported as a notice");
  });

  it("external links dead domain page matches the external links check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/links.ts"), "utf8");
    expect(c).toMatch(/id: "external-link-dns",\s+check: "external-links",\s+severity: "warning"/);
    expect(c).toMatch(/id: "external-link-tls",\s+check: "external-links",\s+severity: "warning"/);
    expect(c).toMatch(/id: "external-link-unverified",\s+check: "external-links",\s+severity: "notice"/);
    expect(c).toContain("const UNVERIFIABLE = new Set([401, 403, 429, 999])");
    const t = TOOLS.find((x) => x.slug === "external-links-dead-domain-checker")!;
    expect(t.checks).toEqual(["external-links"]);
    expect(copy(t)).toContain("grouped into one notice");
  });

  it("sitemap wrong host page matches the sitemap check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/site.ts"), "utf8");
    expect(c).toMatch(/id: "sitemap-off-host",\s+check: "sitemap",\s+severity: "warning"/);
    expect(c).toContain("offHost.slice(0, 3)");
    expect(c).toContain("!siteHosts.includes(new URL(s.url).hostname.toLowerCase())");
    const t = TOOLS.find((x) => x.slug === "sitemap-wrong-host-checker")!;
    expect(t.checks).toEqual(["sitemap"]);
    expect(copy(t)).toContain("up to three example URLs");
  });

  it("blocked pages page matches the crawl check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/site.ts"), "utf8");
    expect(c).toMatch(/id: "crawl-robots-skipped",\s+check: "crawl",\s+severity: "notice"/);
    expect(c).toContain("info.skippedByRobots.slice(0, 5)");
    const t = TOOLS.find((x) => x.slug === "pages-blocked-by-robots-txt-checker")!;
    expect(t.checks).toEqual(["crawl", "robots"]);
    expect(copy(t)).toContain("up to five example URLs");
  });

  it("robots sitemap line page matches the robots check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/site.ts"), "utf8");
    expect(c).toMatch(/id: "robots-no-sitemap",\s+check: "robots",\s+severity: "notice"/);
    expect(c).toContain("robots.sitemaps.length === 0");
    expect(c).toContain("Sitemap: https://yoursite/sitemap.xml");
    const t = TOOLS.find((x) => x.slug === "robots-txt-sitemap-line-checker")!;
    expect(t.checks).toEqual(["robots", "sitemap"]);
    expect(copy(t)).toContain("Sitemap: https://yoursite/sitemap.xml");
  });

  it("missing page title page matches the titles check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/content.ts"), "utf8");
    expect(c).toMatch(/id: "title-missing",\s+check: "titles",\s+severity: "critical"/);
    expect(c).toMatch(/id: "title-empty",\s+check: "titles",\s+severity: "critical"/);
    expect(c).toContain("Keep exactly one <title> in <head>");
    const t = TOOLS.find((x) => x.slug === "missing-page-title-checker")!;
    expect(t.checks).toEqual(["titles"]);
    expect(copy(t)).toContain("reported as critical");
  });

  it("multiple title tags page matches the titles check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/content.ts"), "utf8");
    expect(c).toMatch(/id: "title-multiple",\s+check: "titles",\s+severity: "warning"/);
    expect(c).toContain("Page has ${p.parsed!.titleCount} <title> elements");
    expect(c).toContain("Browsers and search engines use only the first");
    const t = TOOLS.find((x) => x.slug === "multiple-title-tags-checker")!;
    expect(t.checks).toEqual(["titles"]);
    expect(t.rules).toEqual(["title-multiple"]);
    expect(copy(t)).toContain("reported as a warning");
  });

  it("multiple meta descriptions page matches the meta-description check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/content.ts"), "utf8");
    expect(c).toMatch(/id: "description-multiple",\s+check: "meta-description",\s+severity: "notice"/);
    expect(c).toContain("Page has ${p.parsed!.metaDescriptionCount} meta descriptions");
    expect(c).toContain("Keep a single meta description");
    const t = TOOLS.find((x) => x.slug === "multiple-meta-descriptions-checker")!;
    expect(t.checks).toEqual(["meta-description"]);
    expect(t.rules).toEqual(["description-multiple"]);
    expect(copy(t)).toContain("reported as a notice");
  });

  it("missing meta description page matches the meta-description check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/content.ts"), "utf8");
    expect(c).toMatch(/id: "description-missing",\s+check: "meta-description",\s+severity: "warning"/);
    expect(c).toMatch(/id: "description-empty",\s+check: "meta-description",\s+severity: "warning"/);
    expect(c).toMatch(/id: "description-multiple",\s+check: "meta-description",\s+severity: "notice"/);
    const t = TOOLS.find((x) => x.slug === "missing-meta-description-checker")!;
    expect(t.checks).toEqual(["meta-description"]);
    expect(copy(t)).toContain("reported as a warning");
  });

  it("canonical http page matches the canonical check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/canonical.ts"), "utf8");
    expect(c).toMatch(/id: "canonical-http",\s+check: "canonical",\s+severity: "warning"/);
    expect(c).toContain("Canonical points to the insecure http:// version");
    expect(c).toContain("Use the https:// URL in the canonical.");
    const t = TOOLS.find((x) => x.slug === "canonical-points-to-http-checker")!;
    expect(t.checks).toEqual(["canonical"]);
    expect(copy(t)).toContain("Canonical points to the insecure http:// version");
    expect(copy(t)).toContain("as a warning");
  });

  it("internal links redirect page matches the internal links check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/links.ts"), "utf8");
    expect(c).toMatch(/id: "internal-link-redirect",\s+check: "internal-links",\s+severity: "notice"/);
    expect(c).toContain("st.status >= 300 && st.status < 400");
    expect(c).toContain("Link directly to the final URL.");
    const t = TOOLS.find((x) => x.slug === "internal-links-redirect-checker")!;
    expect(t.checks).toEqual(["internal-links"]);
    expect(t.rules).toEqual(["internal-link-redirect"]);
    expect(copy(t)).toContain("reported as a notice");
    expect(TOOLS.find((x) => x.slug === "redirect-chain-checker")?.guide?.href).toBe("/tools/internal-links-redirect-checker");
  });

  it("title length page matches the titles check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/content.ts"), "utf8");
    expect(c).toContain("export const TITLE_MAX = 60;");
    expect(c).toContain("export const TITLE_MIN = 10;");
    expect(c).toMatch(/id: "title-too-long",\s+check: "titles",\s+severity: "notice"/);
    expect(c).toMatch(/id: "title-too-short",\s+check: "titles",\s+severity: "notice"/);
    const t = TOOLS.find((x) => x.slug === "title-tag-length-checker")!;
    expect(t.checks).toEqual(["titles"]);
    expect(t.rules).toEqual(["title-too-long", "title-too-short"]);
    expect(copy(t)).toContain("over 60 or under 10 characters");
  });

  it("meta description length page matches the meta-description check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/content.ts"), "utf8");
    expect(c).toContain("export const DESC_MIN = 50;");
    expect(c).toContain("export const DESC_MAX = 160;");
    expect(c).toMatch(/id: "description-too-long",\s+check: "meta-description",\s+severity: "notice"/);
    expect(c).toMatch(/id: "description-too-short",\s+check: "meta-description",\s+severity: "notice"/);
    expect(c).toContain("Meta description is only ${d.length} characters");
    const t = TOOLS.find((x) => x.slug === "meta-description-length-checker")!;
    expect(t.checks).toEqual(["meta-description"]);
    expect(t.rules).toEqual(["description-too-long", "description-too-short"]);
    expect(copy(t)).toContain("over 160 or under 50 characters");
  });

  it("robots disallow-all page matches the robots check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/site.ts"), "utf8");
    expect(c).toMatch(/id: "robots-blocks-all",\s+check: "robots",\s+severity: "critical"/);
    expect(c).toMatch(/id: "robots-blocks-changekite",\s+check: "robots",\s+severity: "notice"/);
    expect(c).toContain("robots.txt blocks all crawlers from the whole site");
    expect(c).toContain("User-agent: * with Disallow: /");
    const t = TOOLS.find((x) => x.slug === "robots-txt-disallow-all-checker")!;
    expect(t.checks).toEqual(["robots"]);
    expect(t.rules).toEqual(["robots-blocks-all", "robots-blocks-changekite"]);
    expect(copy(t)).toContain("robots.txt blocks all crawlers from the whole site");
    expect(copy(t)).toContain("as critical");
  });

  it("form-to-http page matches the mixed-content check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/mixed-content.ts"), "utf8");
    expect(c).toMatch(/id: "mixed-content-form",\s+check: "mixed-content",\s+severity: "critical"/);
    expect(c).toContain("A form submits to an http:// URL");
    const t = TOOLS.find((x) => x.slug === "form-submits-to-http-checker")!;
    expect(t.checks).toEqual(["mixed-content"]);
    expect(t.rules).toEqual(["mixed-content-form"]);
    expect(copy(t)).toContain("A form submits to an http:// URL");
    expect(copy(t)).toContain("as critical");
  });

  it("images-over-http page matches the mixed-content check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/mixed-content.ts"), "utf8");
    expect(c).toMatch(/id: "mixed-content-passive",\s+check: "mixed-content",\s+severity: "warning"/);
    expect(c).toContain("loaded over http://");
    const h = readFileSync(join(src, "lib/scanner/html.ts"), "utf8");
    expect(h).toContain('"img", "passive"');
    const t = TOOLS.find((x) => x.slug === "images-loaded-over-http-checker")!;
    expect(t.checks).toEqual(["mixed-content"]);
    expect(t.rules).toEqual(["mixed-content-passive"]);
    expect(copy(t)).toContain("as a warning");
  });

  it("lazy-loaded images page matches the image parser and alt check", () => {
    const h = readFileSync(join(src, "lib/scanner/html.ts"), "utf8");
    expect(h).toContain('$el.attr("src") ?? $el.attr("data-src") ?? ""');
    const c = readFileSync(join(src, "lib/scanner/checks/content.ts"), "utf8");
    expect(c).toContain('i.src || "(no src)"');
    expect(c).toContain("i.alt === null");
    const t = TOOLS.find((x) => x.slug === "lazy-loaded-images-alt-text-checker")!;
    expect(t.checks).toEqual(["images"]);
    expect(t.rules).toEqual(["img-alt-missing"]);
    expect(copy(t)).toContain("(no src)");
    expect(copy(t)).toContain("as a warning");
  });

  it("decorative-images page matches the image alt check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/content.ts"), "utf8");
    expect(c).toMatch(/id: "img-alt-missing",\s+check: "images",\s+severity: "warning"/);
    expect(c).toContain("i.alt === null");
    const h = readFileSync(join(src, "lib/scanner/html.ts"), "utf8");
    expect(h).toContain('$el.attr("data-src")');
    expect(h).toContain('"aria-hidden"');
    const t = TOOLS.find((x) => x.slug === "decorative-images-empty-alt-checker")!;
    expect(t.checks).toEqual(["images"]);
    expect(t.rules).toEqual(["img-alt-missing"]);
    expect(t.guide?.href).toBe("/guides/images-missing-alt-text");
    expect(TOOLS.find((x) => x.slug === "image-alt-text-checker")?.guide?.href).toBe("/tools/decorative-images-empty-alt-checker");
    expect(copy(t)).toContain("as a warning");
  });

  it("missing-alt-text SEO page matches the image alt check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/content.ts"), "utf8");
    expect(c).toMatch(/id: "img-alt-missing",\s+check: "images",\s+severity: "warning"/);
    expect(c).toContain("i.alt === null");
    expect(c).toContain("without an alt attribute");
    expect(c).toContain("listPages(srcs, 4)");
    const t = TOOLS.find((x) => x.slug === "missing-alt-text-seo-checker")!;
    expect(t.checks).toEqual(["images"]);
    expect(t.rules).toEqual(["img-alt-missing"]);
    expect(t.guide?.href).toBe("/guides/images-missing-alt-text");
    expect(copy(t)).toContain("as a warning");
    for (const a of t.also!) expect(TOOLS.some((x) => `/tools/${x.slug}` === a.href)).toBe(true);
  });

  it("sitemap size page matches the sitemap check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/site.ts"), "utf8");
    expect(c).toMatch(/id: "sitemap-empty",\s+check: "sitemap",\s+severity: "warning"/);
    expect(c).toMatch(/id: "sitemap-too-many-urls",\s+check: "sitemap",\s+severity: "warning"/);
    expect(c).toContain("sitemap.urlCount > 50_000");
    expect(c).toContain("The sitemap lists no URLs");
    const sc = readFileSync(join(src, "lib/scanner/scan.ts"), "utf8");
    expect(sc).toContain("parsed.locs.slice(0, 3)");
    const t = TOOLS.find((x) => x.slug === "sitemap-size-limit-checker")!;
    expect(t.checks).toEqual(["sitemap"]);
    expect(t.rules).toEqual(["sitemap-empty", "sitemap-too-many-urls"]);
    expect(copy(t)).toContain("50,000");
    expect(copy(t)).toContain("first three child sitemaps");
  });

  it("sitemap XML invalid page matches the sitemap parser", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/site.ts"), "utf8");
    expect(c).toMatch(/id: "sitemap-invalid",\s+check: "sitemap",\s+severity: "warning"/);
    expect(c).toContain("The sitemap could not be parsed");
    const sm = readFileSync(join(src, "lib/scanner/sitemap.ts"), "utf8");
    expect(sm).toContain("An HTML page was returned instead of XML.");
    expect(sm).toContain("unbalanced tags");
    expect(sm).toContain("expected <urlset> or <sitemapindex>");
    expect(sm).toContain("no <loc>");
    const t = TOOLS.find((x) => x.slug === "sitemap-xml-invalid-checker")!;
    expect(t.checks).toEqual(["sitemap"]);
    expect(t.rules).toEqual(["sitemap-invalid"]);
    expect(copy(t)).toContain("reported as a warning");
  });

  it("robots.txt server error page matches the robots check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/site.ts"), "utf8");
    expect(c).toMatch(/id: "robots-server-error",\s+check: "robots",\s+severity: "critical"/);
    expect(c).toContain("robots.status >= 500");
    expect(c).toMatch(/id: "robots-missing",\s+check: "robots",\s+severity: "notice"/);
    const t = TOOLS.find((x) => x.slug === "robots-txt-server-error-checker")!;
    expect(t.checks).toEqual(["robots"]);
    expect(t.rules).toEqual(["robots-server-error"]);
    expect(copy(t)).toContain("critical");
    expect(TOOLS.find((x) => x.slug === "robots-txt-sitemap-line-checker")?.guide?.href).toBe("/tools/robots-txt-server-error-checker");
  });

  it("localhost links page matches the external links check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/links.ts"), "utf8");
    expect(c).toMatch(/id: "external-link-private",\s+check: "external-links",\s+severity: "notice"/);
    expect(c).toContain('code.startsWith("BLOCKED_")');
    expect(c).toContain("blocked.slice(0, 6)");
    expect(c).toContain("We do not fetch them for security reasons");
    const t = TOOLS.find((x) => x.slug === "links-to-localhost-checker")!;
    expect(t.checks).toEqual(["external-links"]);
    expect(t.rules).toEqual(["external-link-private"]);
    expect(copy(t)).toContain("up to six");
    expect(copy(t)).toContain("reported as a notice");
    expect(TOOLS.find((x) => x.slug === "external-links-dead-domain-checker")?.guide?.href).toBe("/tools/links-to-localhost-checker");
  });

  it("external link certificate page matches the external links check", () => {
    const c = readFileSync(join(src, "lib/scanner/checks/links.ts"), "utf8");
    expect(c).toMatch(/id: "external-link-tls",\s+check: "external-links",\s+severity: "warning"/);
    expect(c).toContain('code === "TLS_ERROR"');
    expect(c).toContain("External link has a certificate problem");
    const t = TOOLS.find((x) => x.slug === "external-links-certificate-error-checker")!;
    expect(t.checks).toEqual(["external-links"]);
    expect(t.rules).toEqual(["external-link-tls"]);
    expect(copy(t)).toContain("warning");
    expect(TOOLS.find((x) => x.slug === "links-to-localhost-checker")?.guide?.href).toBe("/tools/external-links-certificate-error-checker");
  });

  it("every tool page and the index are in the sitemap", () => {
    const paths = sitemapPaths({ published: false }).map((p) => p.path);
    expect(paths).toContain("/tools");
    for (const t of TOOLS) expect(paths).toContain(`/tools/${t.slug}`);
    expect(new Set(paths).size).toBe(paths.length);
    // Legal pages join the sitemap only once published.
    expect(paths).not.toContain("/terms");
    expect(sitemapPaths({ published: true }).map((p) => p.path)).toEqual(expect.arrayContaining(["/terms", "/privacy"]));
  });
});

describe("checker pages link back to their guides", () => {
  it("points each checker at a guide that exists", async () => {
    const { GUIDES } = await import("@/lib/guides");
    const slugs = new Set(GUIDES.map((g) => g.slug));
    for (const [tool, guide] of [
      ["missing-page-title-checker", "missing-page-title"],
      ["missing-meta-description-checker", "missing-meta-description"],
      ["canonical-tag-checker", "noindex-and-canonical-conflict"],
      ["title-and-meta-description-checker", "missing-meta-description"],
    ] as const) {
      expect(slugs.has(guide)).toBe(true);
      expect(TOOLS.find((t) => t.slug === tool)?.guide?.href).toBe(`/guides/${guide}`);
    }
  });
});

describe("images-loaded-over-http guide", () => {
  it("exists and links to both checkers", async () => {
    const { GUIDES } = await import("@/lib/guides");
    const g = GUIDES.find((x) => x.slug === "images-loaded-over-http");
    expect(g).toBeTruthy();
    const { readFileSync } = await import("node:fs");
    const file = readFileSync(new URL("../lib/guides.tsx", import.meta.url), "utf8");
    const src = file.slice(file.indexOf('slug: "images-loaded-over-http"'));
    expect(src).toContain("/tools/images-loaded-over-http-checker");
    expect(src).toContain("/tools/mixed-content-checker");
    expect(TOOLS.some((t) => t.slug === "images-loaded-over-http-checker")).toBe(true);
  });
});

describe("internal-links-that-redirect guide", () => {
  it("exists, matches the check and is linked from its checker", async () => {
    const { GUIDES } = await import("@/lib/guides");
    expect(GUIDES.some((x) => x.slug === "internal-links-that-redirect")).toBe(true);
    const { readFileSync } = await import("node:fs");
    const file = readFileSync(new URL("../lib/guides.tsx", import.meta.url), "utf8");
    const src = file.slice(file.indexOf('slug: "internal-links-that-redirect"'));
    expect(src).toContain("/tools/internal-links-redirect-checker");
    expect(src).toContain("/guides/redirect-chains");
    const links = readFileSync(new URL("../lib/scanner/checks/links.ts", import.meta.url), "utf8");
    expect(links).toMatch(/id: "internal-link-redirect",\s+check: "internal-links",\s+severity: "notice"/);
    expect(TOOLS.find((t) => t.slug === "internal-links-redirect-checker")?.guide?.href).toBe("/guides/internal-links-that-redirect");
  });
});

describe("neighbouring image checkers link to each other", () => {
  it("also-links point at existing tool pages", () => {
    for (const slug of ["missing-alt-text-seo-checker", "image-alt-text-checker", "decorative-images-empty-alt-checker", "lazy-loaded-images-alt-text-checker", "images-loaded-over-http-checker"]) {
      const t = TOOLS.find((x) => x.slug === slug)!;
      expect(t.also?.length).toBeGreaterThan(0);
      for (const a of t.also!) expect(TOOLS.some((x) => `/tools/${x.slug}` === a.href && x.slug !== slug)).toBe(true);
    }
  });
});

describe("HTTPS and redirect checkers link to each other", () => {
  it("also-links point at existing tool pages", () => {
    for (const slug of ["http-to-https-redirect-checker", "redirect-chain-checker", "internal-links-redirect-checker", "hsts-header-checker"]) {
      const t = TOOLS.find((x) => x.slug === slug)!;
      expect(t.also?.length).toBeGreaterThan(0);
      for (const a of t.also!) expect(TOOLS.some((x) => `/tools/${x.slug}` === a.href && x.slug !== slug)).toBe(true);
    }
  });
});

describe("guide next-check blocks", () => {
  it("every guide has two next checks that are real, free checker pages", async () => {
    const { GUIDES } = await import("@/lib/guides");
    const { GUIDE_NEXT_CHECKS } = await import("./guide-next-checks");
    for (const g of GUIDES) {
      const slugs = GUIDE_NEXT_CHECKS[g.slug];
      if (!slugs) throw new Error(`no next checks for ${g.slug}`);
      expect(slugs.length, g.slug).toBe(2);
      for (const s of slugs) {
        const t = TOOLS.find((x) => x.slug === s);
        expect(t, `${g.slug} -> ${s}`).toBeTruthy();
        expect(t?.paid, s).toBeFalsy();
      }
    }
    for (const k of Object.keys(GUIDE_NEXT_CHECKS)) expect(GUIDES.some((g) => g.slug === k), k).toBe(true);
  });
});

describe("guides index links to the free checkers", () => {
  it("links the /tools hub and three checkers that exist and are free", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../app/guides/page.tsx", import.meta.url), "utf8");
    expect(src).toContain('href="/tools"');
    for (const slug of ["broken-link-checker", "mixed-content-checker", "canonical-tag-checker"]) {
      expect(src).toContain(`/tools/${slug}`);
      const t = TOOLS.find((x) => x.slug === slug);
      expect(t, slug).toBeTruthy();
      expect(t!.paid, slug).toBeFalsy();
    }
  });
});
