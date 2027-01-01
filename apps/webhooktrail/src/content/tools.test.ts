import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { WEBHOOKTRAIL_CATALOG } from "@repo/billing";
import { GUIDES } from "@/app/guides/guides";
import { captureResponseHeaders } from "@/lib/capture";
import { formatBytesShort, formatCount, limits, planLimitsFor } from "@/lib/plans";
import { isSensitiveHeader } from "@/lib/sensitive";
import { CAPTURE_METHODS } from "@/lib/types";
import { customResponseSchema } from "@/lib/validation";
import { REPLAY_PLANS, TOOLS, freePlanFacts, passAddsNote, paidPlanFacts, replayFromPrice, replayPlanNames } from "./tools";

vi.mock("@/lib/platform", () => ({
  getPlatform: async () => ({ support: { articleSlugs: async () => [] } }),
}));

const src = (rel: string) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");
const pageText = (t: (typeof TOOLS)[number]) => [t.title, t.h1, t.description, t.intro, ...t.howTo, ...t.faq.flatMap((f) => [f.q, f.a])].join("\n");
const free = WEBHOOKTRAIL_CATALOG.plans.find((p) => p.id === WEBHOOKTRAIL_CATALOG.freePlanId)!;

describe("tool landing pages", () => {
  it("have unique slugs and search-sized titles and descriptions", () => {
    expect(TOOLS.length).toBeGreaterThanOrEqual(8);
    expect(TOOLS.length).toBeLessThanOrEqual(50);
    expect(new Set(TOOLS.map((t) => t.slug)).size).toBe(TOOLS.length);
    expect(new Set(TOOLS.map((t) => t.title)).size).toBe(TOOLS.length);
    for (const t of TOOLS) {
      expect(t.slug).toMatch(/^[a-z0-9-]+$/);
      expect(t.title.length).toBeLessThanOrEqual(70);
      expect(t.description.length, t.slug).toBeGreaterThan(80);
      expect(t.description.length, t.slug).toBeLessThanOrEqual(170);
      expect(t.howTo.length).toBeGreaterThanOrEqual(3);
      expect(t.faq.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("quote only prices that exist in WEBHOOKTRAIL_CATALOG", () => {
    const prices = new Set([
      ...WEBHOOKTRAIL_CATALOG.plans.map((p) => `$${p.priceMonthlyCents / 100}`),
      ...(WEBHOOKTRAIL_CATALOG.passes ?? []).map((p) => `$${p.priceCents / 100}`),
    ]);
    for (const t of TOOLS) {
      for (const m of pageText(t).match(/\$\d+(?:\.\d+)?/g) ?? []) expect(prices, `${t.slug}: ${m}`).toContain(m);
    }
  });

  it("render plan numbers from the catalog", () => {
    expect(freePlanFacts).toContain(`up to ${formatCount(free.limits.endpoints!)} endpoints`);
    expect(freePlanFacts).toContain(`${formatCount(free.limits.requestsPerMonth!)} captured requests a month`);
    expect(freePlanFacts).toContain(`newest ${formatCount(free.limits.requestsStored!)} requests`);
    for (const p of WEBHOOKTRAIL_CATALOG.plans.filter((x) => x.priceMonthlyCents > 0)) {
      expect(paidPlanFacts).toContain(`${p.name} ($${p.priceMonthlyCents / 100}/month)`);
      expect(paidPlanFacts).toContain(`${formatCount(p.limits.requestsPerMonth!)} requests a month`);
    }
  });

  it("only promise replay on plans whose catalog `replay` feature is on", () => {
    expect(free.features.replay).toBe(false);
    const withReplay = WEBHOOKTRAIL_CATALOG.plans.filter((p) => p.features.replay).map((p) => p.name);
    expect(REPLAY_PLANS.map((p) => p.def.name)).toEqual(withReplay);
    expect(withReplay.length).toBeGreaterThan(0);
    for (const n of withReplay) expect(replayPlanNames).toContain(n);
    expect(replayPlanNames).not.toContain(free.name);
    const cheapest = Math.min(...WEBHOOKTRAIL_CATALOG.plans.filter((p) => p.features.replay).map((p) => p.priceMonthlyCents));
    expect(replayFromPrice).toBe(`$${cheapest / 100}/month`);
    const replay = TOOLS.find((t) => t.slug === "replay-webhook")!;
    expect(replay.feature).toBe("replay");
    expect(replay.description).toContain(replayPlanNames);
    // The replay UI and the per-plan gate exist.
    expect(src("../components/inspector/ReplayPanel.tsx")).toContain("Replay once");
    expect(src("../lib/plans.ts")).toContain("replay: Boolean(features.replay)");
    // The tool page tells visitors replay needs a captured request, placed before the buttons.
    expect(src("../app/tools/[slug]/page.tsx")).toContain("Replay needs a captured request to send");
  });

  it("custom responses exist on every plan with the promised options", () => {
    expect(TOOLS.some((t) => t.feature === "customResponses")).toBe(true);
    for (const p of WEBHOOKTRAIL_CATALOG.plans) expect(p.features.customResponses, p.id).toBe(true);
    expect(customResponseSchema.safeParse({ status: 500, contentType: "application/json", body: '{"error":"down"}' }).success).toBe(true);
    expect(customResponseSchema.safeParse({ status: 503, contentType: "text/plain", body: "busy" }).success).toBe(true);
    expect(customResponseSchema.safeParse({ status: 199, contentType: "text/plain", body: "" }).success).toBe(false);
    expect(customResponseSchema.safeParse({ status: 200, contentType: "text/html", body: "<b>" }).success).toBe(false);
    expect(customResponseSchema.safeParse({ status: 204, contentType: "text/plain", body: "x" }).success).toBe(false);
    expect(limits.responseBodyMaxBytes).toBe(4096);
    const settings = src("../components/inspector/EndpointSettings.tsx");
    expect(settings).toContain("Save response");
    expect(settings).toContain("Reset to default");
  });

  it("inspector features named on the pages exist", () => {
    const body = src("../components/inspector/BodyViewer.tsx");
    for (const label of ['label: "Raw"', 'label: "Hex"', '"JSON tree"', '"Form fields"']) expect(body).toContain(label);
    expect(body).toContain("hidden while secrets are masked");
    expect(src("../components/inspector/RequestDetail.tsx")).toContain("Copy as cURL");
    expect(isSensitiveHeader("stripe-signature")).toBe(true);
    expect(isSensitiveHeader("x-hub-signature-256")).toBe(true);
    expect([...CAPTURE_METHODS]).toEqual(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]);
    expect(captureResponseHeaders("application/json").get("access-control-allow-origin")).toBe("*");
  });

  it("test payload samples named on the page exist", () => {
    const payloads = src("../components/inspector/TestPayloads.tsx");
    for (const s of ["JSON event", "Form post", "Plain text", "Oversized payload (1.1 MB)", "Malformed JSON", "Send a test payload"]) {
      expect(payloads).toContain(s);
    }
    expect(payloads).toContain(".repeat(1_150_000)");
  });

  it("provider pages stay honest about signatures, masking and static responses", () => {
    const twilio = TOOLS.find((t) => t.slug === "twilio-webhook-tester")!;
    const slack = TOOLS.find((t) => t.slug === "slack-webhook-tester")!;
    expect(isSensitiveHeader("x-twilio-signature")).toBe(true);
    expect(isSensitiveHeader("x-slack-signature")).toBe(true);
    expect(src("../components/inspector/BodyViewer.tsx")).toContain('"Form fields"');
    for (const t of [twilio, slack]) expect(t.faq.some((f) => f.a.includes("does not check signatures"))).toBe(true);
    expect(pageText(slack)).toContain(String(limits.responseBodyMaxBytes));
  });

  it("PayPal, SendGrid and Mailgun pages stay honest about signatures and integrations", () => {
    for (const slug of ["paypal-webhook-tester", "sendgrid-webhook-tester", "mailgun-webhook-tester", "zapier-webhook-tester", "typeform-webhook-tester", "gitlab-webhook-tester", "bitbucket-webhook-tester", "jira-webhook-tester", "calendly-webhook-tester", "hubspot-webhook-tester", "linear-webhook-tester", "intercom-webhook-tester", "postmark-webhook-tester", "paddle-webhook-tester", "lemon-squeezy-webhook-tester", "woocommerce-webhook-tester", "razorpay-webhook-tester", "mollie-webhook-tester", "square-webhook-tester"]) {
      const t = TOOLS.find((x) => x.slug === slug)!;
      expect(t.faq.some((f) => f.a.includes("does not check signatures")), slug).toBe(true);
      expect(t.faq.some((f) => f.a.includes("No. WebhookTrail treats")), slug).toBe(true);
      expect(pageText(t)).toContain(freePlanFacts);
    }
    expect(isSensitiveHeader("x-twilio-email-event-webhook-signature")).toBe(true);
    expect(src("../components/inspector/BodyViewer.tsx")).toContain("Raw");
  });

  it("provider tester pages put the no-account Create endpoint action first under the headline", () => {
    const page = src("../app/tools/[slug]/page.tsx");
    expect(page).toContain('providerTester = t.slug.endsWith("-webhook-tester")');
    expect(page.indexOf('data-testid="provider-cta"')).toBeLessThan(page.indexOf("<p>{t.intro}</p>"));
    expect(page).toContain("One click, no account needed: your test URL appears right away, and each request sent to it shows up live on that same page");
    expect(page).toContain('"tool-cta"');
    expect(page).toContain("Replaying it later needs an account.");
    // The replay page shows an example of the replay history, using the real panel's columns and statuses.
    expect(page).toContain('data-testid="replay-example"');
    const panel = src("../components/inspector/ReplayPanel.tsx");
    for (const w of ["destination", "try", "result", "Replay history (audit)", "delivered", "failed"]) expect(panel).toContain(w);
    expect(page.indexOf('data-testid="replay-example"')).toBeGreaterThan(page.indexOf("<p>{t.intro}</p>"));
    expect(page.match(/<CreateEndpointButton \/>/g)?.length).toBe(1);
    expect(src("../components/CreateEndpointButton.tsx")).toContain('"/api/endpoints"');
    for (const slug of ["linear-webhook-tester", "intercom-webhook-tester", "hubspot-webhook-tester", "postmark-webhook-tester"]) {
      expect(TOOLS.find((t) => t.slug === slug)!.feature, slug).toBe("inspector");
    }
  });

  it("request-bin explains what happens after creating the endpoint, with catalog limits", () => {
    const t = TOOLS.find((x) => x.slug === "request-bin")!;
    const f = t.faq.find((x) => x.q === "What happens after I create the endpoint?")!;
    expect(f.a).toContain(freePlanFacts);
    expect(f.a).toContain("no account");
    expect(f.a).toContain("Copy as cURL".toLowerCase() === "" ? "" : "cURL");
  });

  it("tools index leads with request-bin and states the no-account limits from the catalog", () => {
    const page = src("../app/tools/page.tsx");
    expect(page).toContain('slugs: ["request-bin", "webhook-tester"');
    expect(page).toContain("freePlanFacts");
    expect(page).toContain('data-testid="tools-start-here"');
    expect(src("../app/page.tsx")).toContain('href="/tools/request-bin"');
  });

  it("tools index and homepage put the create-endpoint action before any list of pages", () => {
    const idx = src("../app/tools/page.tsx");
    const btn = idx.indexOf("<CreateEndpointButton />");
    expect(btn).toBeGreaterThan(-1);
    expect(btn).toBeLessThan(idx.indexOf('data-testid="tools-start-here"'));
    const home = src("../app/page.tsx");
    expect(home.indexOf("<CreateEndpointButton full />")).toBeLessThan(home.indexOf('href="/tools/request-bin"'));
  });

  it("tool pages show the step after the first capture, linking to pricing", () => {
    const page = src("../app/tools/[slug]/page.tsx");
    expect(page).toContain('data-testid="after-capture"');
    expect(page).toContain("copy it as cURL");
    expect(page).toContain("replay needs a paid plan or pass");
  });

  it("webhook-not-received page is honest and listed", () => {
    const t = TOOLS.find((x) => x.slug === "webhook-not-received")!;
    expect(t.feature).toBe("capture");
    expect(pageText(t)).toContain(freePlanFacts);
    expect(src("../app/tools/page.tsx")).toContain('"webhook-not-received"');
    expect(src("../app/tools/page.tsx")).toContain("After you click, the next screen shows your real capture URL");
    expect(src("../app/tools/page.tsx")).toContain('"linear-webhook-tester"');
    expect(src("../app/tools/page.tsx")).toContain('"intercom-webhook-tester"');
    expect(src("../app/page.tsx")).toContain('"intercom-webhook-tester"');
    expect(src("../app/tools/page.tsx")).toContain('"postmark-webhook-tester"');
    expect(src("../app/page.tsx")).toContain('"postmark-webhook-tester"');
    expect(src("../app/tools/page.tsx")).toContain('"paddle-webhook-tester"');
    expect(src("../app/page.tsx")).toContain('"paddle-webhook-tester"');
    expect(src("../app/tools/page.tsx")).toContain('"lemon-squeezy-webhook-tester"');
    expect(src("../app/page.tsx")).toContain('"lemon-squeezy-webhook-tester"');
    expect(src("../app/tools/page.tsx")).toContain('"woocommerce-webhook-tester"');
    expect(src("../app/page.tsx")).toContain('"woocommerce-webhook-tester"');
    expect(isSensitiveHeader("x-signature")).toBe(true);
  });

  it("never claim forwarding to localhost or automatic forwarding", () => {
    for (const t of TOOLS) {
      const text = pageText(t).toLowerCase();
      expect(text, t.slug).not.toMatch(/forwards? (every|each|all|incoming)|auto-?forward|to localhost (works|is supported)/);
    }
  });

  it("link only to guides, help articles and docs sections that exist", () => {
    const docs = src("../app/docs/page.tsx");
    for (const t of TOOLS) {
      for (const l of t.links) {
        if (l.href.startsWith("/guides/")) expect(GUIDES.map((g) => `/guides/${g.slug}`), l.href).toContain(l.href);
        else if (l.href.startsWith("/help/")) {
          const slug = l.href.slice("/help/".length);
          expect(existsSync(fileURLToPath(new URL(`../../content/help/${slug}.md`, import.meta.url))), l.href).toBe(true);
        } else if (l.href.startsWith("/tools/")) expect(TOOLS.map((o) => `/tools/${o.slug}`), l.href).toContain(l.href);
        else if (l.href.startsWith("/docs#")) expect(docs, l.href).toContain(`id="${l.href.slice("/docs#".length)}"`);
        else throw new Error(`unexpected link ${l.href}`);
      }
    }
  });

  it("are all in the sitemap, with /tools", async () => {
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/tools");
    for (const t of TOOLS) expect(urls).toContain(`/tools/${t.slug}`);
  });

  it("links the Slack tool page and the Slack guide to each other and lists the guide in the sitemap", async () => {
    const slack = TOOLS.find((t) => t.slug === "slack-webhook-tester")!;
    expect(slack.links.map((l) => l.href)).toContain("/guides/verify-slack-request-signatures");
    expect(GUIDES.map((g) => g.slug)).toContain("verify-slack-request-signatures");
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/guides/verify-slack-request-signatures");
  });

  it("links the Twilio tool page and the Twilio guide to each other and lists the guide in the sitemap", async () => {
    const twilio = TOOLS.find((t) => t.slug === "twilio-webhook-tester")!;
    expect(twilio.links.map((l) => l.href)).toContain("/guides/verify-twilio-request-signatures");
    expect(GUIDES.map((g) => g.slug)).toContain("verify-twilio-request-signatures");
    const page = src("../app/guides/verify-twilio-request-signatures/page.tsx");
    expect(page).toContain("/tools/twilio-webhook-tester");
    expect(page).toContain("HMAC-SHA1");
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/guides/verify-twilio-request-signatures");
  });

  it("links the SendGrid tool page and the SendGrid guide to each other and lists the guide in the sitemap", async () => {
    const sg = TOOLS.find((t) => t.slug === "sendgrid-webhook-tester")!;
    expect(sg.links.map((l) => l.href)).toContain("/guides/verify-sendgrid-event-webhook-signatures");
    expect(GUIDES.map((g) => g.slug)).toContain("verify-sendgrid-event-webhook-signatures");
    const page = src("../app/guides/verify-sendgrid-event-webhook-signatures/page.tsx");
    expect(page).toContain("/tools/sendgrid-webhook-tester");
    expect(page).toContain("/tools/send-test-webhook");
    expect(page).toContain("ECDSA");
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/guides/verify-sendgrid-event-webhook-signatures");
  });

  it("links the Mailgun tool page and the Mailgun guide to each other and lists the guide in the sitemap", async () => {
    const mg = TOOLS.find((t) => t.slug === "mailgun-webhook-tester")!;
    expect(mg.links.map((l) => l.href)).toContain("/guides/verify-mailgun-webhook-signatures");
    expect(GUIDES.map((g) => g.slug)).toContain("verify-mailgun-webhook-signatures");
    const page = src("../app/guides/verify-mailgun-webhook-signatures/page.tsx");
    expect(page).toContain("/tools/mailgun-webhook-tester");
    expect(page).toContain("/tools/send-test-webhook");
    expect(page).toContain("HMAC-SHA256");
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/guides/verify-mailgun-webhook-signatures");
  });

  it("links the Shopify tool page and the Shopify guide to each other and lists the guide in the sitemap", async () => {
    const shop = TOOLS.find((t) => t.slug === "shopify-webhook-tester")!;
    expect(shop.links.map((l) => l.href)).toContain("/guides/verify-shopify-webhook-signatures");
    expect(GUIDES.map((g) => g.slug)).toContain("verify-shopify-webhook-signatures");
    const page = src("../app/guides/verify-shopify-webhook-signatures/page.tsx");
    expect(page).toContain("/tools/shopify-webhook-tester");
    expect(page).toContain("/tools/send-test-webhook");
    expect(page).toContain("X-Shopify-Hmac-Sha256");
    expect(page).toContain("/guides/verify-mailgun-webhook-signatures");
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/guides/verify-shopify-webhook-signatures");
  });

  it("links the retries tool page and the why-sender-retries guide to each other and lists the guide in the sitemap", async () => {
    const t = TOOLS.find((x) => x.slug === "test-webhook-retries")!;
    expect(t.links.map((l) => l.href)).toContain("/guides/why-webhook-sender-keeps-retrying");
    expect(GUIDES.map((g) => g.slug)).toContain("why-webhook-sender-keeps-retrying");
    const page = src("../app/guides/why-webhook-sender-keeps-retrying/page.tsx");
    expect(page).toContain("/tools/test-webhook-retries");
    expect(page).toContain("/tools/send-test-webhook");
    expect(page).toContain("/tools/mock-webhook-response");
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/guides/why-webhook-sender-keeps-retrying");
  });

  it("links the timeout guide with two tool pages and lists it in the sitemap", async () => {
    for (const slug of ["test-webhook-retries", "webhook-not-received"]) {
      const t = TOOLS.find((x) => x.slug === slug)!;
      expect(t.links.map((l) => l.href)).toContain("/guides/webhook-timeout-respond-fast-process-later");
    }
    expect(GUIDES.map((g) => g.slug)).toContain("webhook-timeout-respond-fast-process-later");
    const page = src("../app/guides/webhook-timeout-respond-fast-process-later/page.tsx");
    expect(page).toContain("/tools/webhook-not-received");
    expect(page).toContain("/tools/test-webhook-retries");
    expect(page).toContain("/tools/replay-webhook");
    expect(page).toContain("cannot add a delay");
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/guides/webhook-timeout-respond-fast-process-later");
  });

  it("links the Bitbucket tool page and the Bitbucket guide to each other and lists the guide in the sitemap", async () => {
    const bb = TOOLS.find((t) => t.slug === "bitbucket-webhook-tester")!;
    expect(bb.links.map((l) => l.href)).toContain("/guides/verify-bitbucket-webhook-signatures");
    expect(GUIDES.map((g) => g.slug)).toContain("verify-bitbucket-webhook-signatures");
    const page = src("../app/guides/verify-bitbucket-webhook-signatures/page.tsx");
    expect(page).toContain("/tools/bitbucket-webhook-tester");
    expect(page).toContain("/tools/send-test-webhook");
    expect(page).toContain("X-Hub-Signature");
    expect(page).toContain("public");
  });

  it("links the GitLab tool page and the GitLab guide to each other and lists the guide in the sitemap", async () => {
    const gl = TOOLS.find((t) => t.slug === "gitlab-webhook-tester")!;
    expect(gl.links.map((l) => l.href)).toContain("/guides/verify-gitlab-webhook-secret-token");
    expect(GUIDES.map((g) => g.slug)).toContain("verify-gitlab-webhook-secret-token");
    const page = src("../app/guides/verify-gitlab-webhook-secret-token/page.tsx");
    expect(page).toContain("/tools/gitlab-webhook-tester");
    expect(page).toContain("/tools/send-test-webhook");
    expect(page).toContain("X-Gitlab-Token");
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/guides/verify-gitlab-webhook-secret-token");
  });

  it("links the Calendly tool page and the Calendly guide to each other and lists the guide in the sitemap", async () => {
    const c = TOOLS.find((t) => t.slug === "calendly-webhook-tester")!;
    expect(c.links.map((l) => l.href)).toContain("/guides/verify-calendly-webhook-signatures");
    expect(GUIDES.map((g) => g.slug)).toContain("verify-calendly-webhook-signatures");
    const page = src("../app/guides/verify-calendly-webhook-signatures/page.tsx");
    expect(page).toContain("/tools/calendly-webhook-tester");
    expect(page).toContain("/tools/send-test-webhook");
    expect(page).toContain("Calendly-Webhook-Signature");
    expect(page).toContain("public");
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/guides/verify-calendly-webhook-signatures");
  });

  it("links the Typeform tool page and the Typeform guide to each other and lists the guide in the sitemap", async () => {
    const c = TOOLS.find((t) => t.slug === "typeform-webhook-tester")!;
    expect(c.links.map((l) => l.href)).toContain("/guides/verify-typeform-webhook-signatures");
    expect(GUIDES.map((g) => g.slug)).toContain("verify-typeform-webhook-signatures");
    const page = src("../app/guides/verify-typeform-webhook-signatures/page.tsx");
    expect(page).toContain("/tools/typeform-webhook-tester");
    expect(page).toContain("/tools/send-test-webhook");
    expect(page).toContain("Typeform-Signature");
    expect(page).toContain("public");
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/guides/verify-typeform-webhook-signatures");
  });

  it("links the HubSpot tool page and the HubSpot guide to each other and lists the guide in the sitemap", async () => {
    const c = TOOLS.find((t) => t.slug === "hubspot-webhook-tester")!;
    expect(c.links.map((l) => l.href)).toContain("/guides/verify-hubspot-webhook-signatures");
    expect(GUIDES.map((g) => g.slug)).toContain("verify-hubspot-webhook-signatures");
    const page = src("../app/guides/verify-hubspot-webhook-signatures/page.tsx");
    expect(page).toContain("/tools/hubspot-webhook-tester");
    expect(page).toContain("/tools/send-test-webhook");
    expect(page).toContain("X-HubSpot-Signature-v3");
    expect(page).toContain("public");
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/guides/verify-hubspot-webhook-signatures");
  });

  it("links the Linear tool page and the Linear guide to each other and lists the guide in the sitemap", async () => {
    const c = TOOLS.find((t) => t.slug === "linear-webhook-tester")!;
    expect(c.links.map((l) => l.href)).toContain("/guides/verify-linear-webhook-signatures");
    expect(GUIDES.map((g) => g.slug)).toContain("verify-linear-webhook-signatures");
    const page = src("../app/guides/verify-linear-webhook-signatures/page.tsx");
    expect(page).toContain("/tools/linear-webhook-tester");
    expect(page).toContain("/tools/send-test-webhook");
    expect(page).toContain("Linear-Signature");
    expect(page).toContain("public");
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/guides/verify-linear-webhook-signatures");
  });

  it("links the Intercom tool page and the Intercom guide to each other and lists the guide in the sitemap", async () => {
    const c = TOOLS.find((t) => t.slug === "intercom-webhook-tester")!;
    expect(c.links.map((l) => l.href)).toContain("/guides/verify-intercom-webhook-signatures");
    expect(GUIDES.map((g) => g.slug)).toContain("verify-intercom-webhook-signatures");
    expect(GUIDES.map((g) => g.slug)).toContain("stripe-no-signatures-found-matching-expected-signature");
    expect(TOOLS.find((t) => t.slug === "stripe-webhook-tester")!.links.map((l) => l.href)).toContain(
      "/guides/stripe-no-signatures-found-matching-expected-signature",
    );
    const page = src("../app/guides/verify-intercom-webhook-signatures/page.tsx");
    expect(page).toContain("/tools/intercom-webhook-tester");
    expect(page).toContain("/tools/send-test-webhook");
    expect(page).toContain("X-Hub-Signature");
    expect(page).toContain("public");
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/guides/verify-intercom-webhook-signatures");
  });

  it("states what the pass adds beyond the free endpoint on provider tester pages, from the catalog", () => {
    const pass = WEBHOOKTRAIL_CATALOG.passes![0]!;
    expect(passAddsNote).toContain(`$${pass.priceCents / 100} once`);
    expect(passAddsNote).toContain(`${pass.limits.endpoints} endpoints`);
    expect(passAddsNote).toContain("replay");
    const page = src("../app/tools/[slug]/page.tsx");
    expect(page).toContain("providerTester && passAddsNote");
    expect(page).toContain('href="/pricing"');
  });

  it("lists the generic signature-mismatch guide, links it from the verify tool page and the sitemap", async () => {
    expect(GUIDES.map((g) => g.slug)).toContain("webhook-signature-mismatch-raw-body");
    expect(TOOLS.find((t) => t.slug === "verify-webhook-signature")!.links.map((l) => l.href)).toContain(
      "/guides/webhook-signature-mismatch-raw-body",
    );
    const page = src("../app/guides/webhook-signature-mismatch-raw-body/page.tsx");
    expect(page).toContain("/tools/verify-webhook-signature");
    expect(page).toContain("/tools/send-test-webhook");
    expect(page).toContain("constant time");
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/guides/webhook-signature-mismatch-raw-body");
  });

  it("shows a labelled example capture on provider tester pages", () => {
    const page = src("../app/tools/[slug]/page.tsx");
    expect(page).toContain('data-testid="sample-capture"');
    expect(page).toContain("Example only, not a real request");
    expect(page).toContain("captureExample && (\n              <div data-testid=\"sample-capture\"");
    for (const slug of ["request-bin", "send-test-webhook", "webhook-catcher"]) expect(page).toContain(`"${slug}"`);
  });

  it("capture pages say what appears right after the Create endpoint click, matching the inspector's empty state", () => {
    const page = src("../app/tools/[slug]/page.tsx");
    const insp = src("../components/inspector/Inspector.tsx");
    for (const w of ["Any method and any sub-path work", "Copy curl command", "within about two"]) expect(insp.replace(/\s+/g, " ")).toContain(w);
    expect(page).toContain('data-testid="after-click"');
    expect(page).toContain("Right after the click: your capture URL (any method and sub-path work), a copy button and a ready curl command.");
    expect(page.indexOf('data-testid="after-click"')).toBeLessThan(page.indexOf("<p>{t.intro}</p>"));
    expect(page.indexOf("<CreateEndpointButton />")).toBeLessThan(page.indexOf('data-testid="after-click"'));
  });

  it("provider tester example capture uses the real inspector fields, directly under the intro and create button", () => {
    const page = src("../app/tools/[slug]/page.tsx");
    const detail = src("../components/inspector/RequestDetail.tsx");
    for (const f of ["received", "size", "content-type", "source ip", "Copy as cURL"]) expect(detail).toContain(f);
    for (const f of ["received", "size", "content-type", "source ip"]) expect(page).toContain(`>${f}</dt>`);
    expect(page.indexOf("<CreateEndpointButton />")).toBeLessThan(page.indexOf('data-testid="sample-capture"'));
  });

  it("shows a labelled example capture on the homepage, after the create action and before the provider links", () => {
    const page = src("../app/page.tsx");
    expect(page).toContain("Example only, not a real request");
    const at = (x: string) => page.indexOf(x);
    expect(at("<CreateEndpointButton full />")).toBeLessThan(at('data-testid="home-sample-capture"'));
    expect(at('data-testid="home-sample-capture"')).toBeLessThan(at("Testing a provider?"));
  });

  it("homepage example capture sits right under the create action and uses the real inspector fields", () => {
    const page = src("../app/page.tsx");
    const detail = src("../components/inspector/RequestDetail.tsx");
    const at = (x: string) => page.indexOf(x);
    expect(at('data-testid="home-sample-capture"')).toBeLessThan(at("Then send your first test"));
    for (const f of ["received", "size", "content-type", "source ip", "Copy as cURL"]) expect(detail).toContain(f);
    for (const f of ["received", "size", "content-type", "source ip"]) expect(page).toContain(`>${f}</dt>`);
  });

  it("homepage links to pricing right under the create action, naming only paid-plan features that exist", () => {
    const page = src("../app/page.tsx");
    const at = (x: string) => page.indexOf(x);
    expect(at("<CreateEndpointButton full />")).toBeLessThan(at('data-testid="home-plans-link"'));
    expect(at('data-testid="home-plans-link"')).toBeLessThan(at('data-testid="home-sample-capture"'));
    expect(page).toContain("Need longer history or replay?");
    const paid = WEBHOOKTRAIL_CATALOG.plans.filter((p) => p.id !== WEBHOOKTRAIL_CATALOG.freePlanId);
    expect(paid.every((p) => p.features.replay && (p.limits.historyDays ?? 0) > 1)).toBe(true);
  });

  it("homepage says no account is needed above the create action (true: endpoints are created without signup)", () => {
    const page = src("../app/page.tsx");
    const at = (x: string) => page.indexOf(x);
    expect(at('data-testid="home-no-account"')).toBeGreaterThan(-1);
    expect(at('data-testid="home-no-account"')).toBeLessThan(at("<CreateEndpointButton full />"));
    expect(page).toContain("No account needed: one click gives you a test URL right away, and every request sent to it shows up live on that page.");
  });

  it("signup and login pages point to the no-account request bin first (home has #create)", () => {
    expect(src("../app/page.tsx")).toContain('id="create"');
    for (const [f, id] of [["../app/signup/page.tsx", "signup-no-account"], ["../app/login/page.tsx", "login-no-account"]] as [string, string][]) {
      const page = src(f);
      expect(page).toContain(`data-testid="${id}"`);
      expect(page).toContain('href="/#create"');
      expect(page.indexOf(id)).toBeLessThan(page.indexOf("Form />"));
    }
  });

  it("webhook-405-method-not-allowed page states the real accepted methods and is listed", async () => {
    const t = TOOLS.find((x) => x.slug === "webhook-405-method-not-allowed")!;
    expect(t).toBeTruthy();
    const faq = t.faq.map((f) => f.a).join(" ");
    for (const m of CAPTURE_METHODS) expect(faq).toContain(m);
    expect(faq).toContain("Other methods get 405");
    expect(src("../app/tools/page.tsx")).toContain('"webhook-405-method-not-allowed"');
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/tools/webhook-405-method-not-allowed");
  });

  it("webhook-413-payload-too-large page pins plan size limits to the catalog and is listed", async () => {
    const t = TOOLS.find((x) => x.slug === "webhook-413-payload-too-large")!;
    expect(t).toBeTruthy();
    const faq = t.faq.map((f) => f.a).join(" ");
    for (const p of WEBHOOKTRAIL_CATALOG.plans) expect(faq).toContain(`${formatBytesShort(planLimitsFor(p.id).maxBodyBytes)} on ${p.name}`);
    expect(faq).toContain("payload_too_large");
    expect(src("../lib/capture.ts")).toContain('captureError(413, "payload_too_large"');
    expect(src("../app/tools/page.tsx")).toContain('"webhook-413-payload-too-large"');
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/tools/webhook-413-payload-too-large");
  });

  it("webhook-401-unauthorized page claims match the code and is listed", async () => {
    const t = TOOLS.find((x) => x.slug === "webhook-401-unauthorized")!;
    expect(t).toBeTruthy();
    expect(src("../lib/sensitive.ts")).toContain('"authorization"');
    expect(src("../lib/sensitive.ts")).toContain("MASK");
    expect(src("../lib/validation.ts")).toContain("max(599)");
    expect(src("../app/tools/page.tsx")).toContain('"webhook-401-unauthorized"');
    expect(TOOLS.find((x) => x.slug === "webhook-405-method-not-allowed")!.faq.some((f) => f.a.includes("/tools/webhook-401-unauthorized"))).toBe(true);
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/tools/webhook-401-unauthorized");
  });

  it("webhook-404-not-found page claims match the code, links replay and is listed", async () => {
    const t = TOOLS.find((x) => x.slug === "webhook-404-not-found")!;
    expect(t).toBeTruthy();
    expect(src("../lib/capture.ts")).toContain("subpathFromUrl");
    expect(src("../lib/capture.ts")).toContain("query: url.search");
    expect(src("../lib/capture.ts")).toContain('captureError(404, "not_found"');
    expect(t.faq.map((f) => f.a).join(" ")).toContain("/tools/replay-webhook");
    expect(TOOLS.find((x) => x.slug === "replay-webhook")!.faq.some((f) => f.a.includes("/tools/webhook-404-not-found"))).toBe(true);
    expect(TOOLS.find((x) => x.slug === "webhook-401-unauthorized")!.faq.some((f) => f.a.includes("/tools/webhook-404-not-found"))).toBe(true);
    expect(src("../app/tools/page.tsx")).toContain('"webhook-404-not-found"');
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/tools/webhook-404-not-found");
  });

  it("webhook-400-bad-request page claims match the code and is listed", async () => {
    const t = TOOLS.find((x) => x.slug === "webhook-400-bad-request")!;
    expect(t).toBeTruthy();
    expect(t.faq.map((f) => f.a).join(" ")).toContain("200 to 599");
    expect(src("../lib/validation.ts")).toContain("max(599)");
    expect(src("../components/inspector/BodyViewer.tsx")).toContain('label: "Raw"');
    expect(src("../app/tools/page.tsx")).toContain('"webhook-400-bad-request"');
    expect(TOOLS.find((x) => x.slug === "webhook-500-internal-server-error")!.faq.some((f) => f.a.includes("/tools/webhook-400-bad-request"))).toBe(true);
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/tools/webhook-400-bad-request");
  });

  it("webhook-500-internal-server-error page claims match the code and is listed", async () => {
    const t = TOOLS.find((x) => x.slug === "webhook-500-internal-server-error")!;
    expect(t).toBeTruthy();
    const faq = t.faq.map((f) => f.a).join(" ");
    expect(faq).toContain("200 to 599");
    expect(faq).toContain("/tools/mock-webhook-response");
    expect(faq).toContain("/tools/replay-webhook");
    expect(src("../components/inspector/RequestDetail.tsx")).toContain("Copy as cURL");
    expect(src("../components/inspector/BodyViewer.tsx")).toContain('label: "Raw"');
    expect(src("../app/tools/page.tsx")).toContain('"webhook-500-internal-server-error"');
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/tools/webhook-500-internal-server-error");
  });

  it("webhook-payload-viewer page claims match the code and is listed", async () => {
    const t = TOOLS.find((x) => x.slug === "webhook-payload-viewer")!;
    expect(t).toBeTruthy();
    const bv = src("../components/inspector/BodyViewer.tsx");
    expect(bv).toContain("JSON tree");
    expect(bv).toContain("Form fields");
    expect(bv).toContain("hexDump");
    expect(bv).toContain('label: "Raw"');
    expect(src("../components/inspector/RequestDetail.tsx")).toContain("Copy as cURL");
    expect(src("../app/tools/page.tsx")).toContain('"webhook-payload-viewer"');
    expect(TOOLS.find((x) => x.slug === "webhook-catcher")!.faq.some((f) => f.a.includes("/tools/webhook-payload-viewer"))).toBe(true);
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/tools/webhook-payload-viewer");
  });

  it("webhook-catcher page claims match the code and is listed", async () => {
    const t = TOOLS.find((x) => x.slug === "webhook-catcher")!;
    expect(t).toBeTruthy();
    const faq = t.faq.map((f) => f.a).join(" ");
    for (const m of CAPTURE_METHODS) expect(faq).toContain(m);
    expect(faq).toContain("Other methods get 405");
    expect(faq).toContain("/tools/mock-webhook-response");
    expect(faq).toContain("/tools/replay-webhook");
    expect(src("../lib/capture.ts")).toContain("subpathFromUrl");
    expect(src("../app/tools/page.tsx")).toContain('"webhook-catcher"');
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/tools/webhook-catcher");
  });
  it("webhook-headers-viewer page claims match the code, is linked and listed", async () => {
    const t = TOOLS.find((x) => x.slug === "webhook-headers-viewer")!;
    expect(t).toBeTruthy();
    expect(src("../lib/sensitive.ts")).toContain('"authorization"');
    expect(src("../lib/sensitive.ts")).toContain("MASK");
    expect(src("../components/inspector/RequestDetail.tsx")).toContain('title="Headers"');
    expect(src("../components/inspector/RequestDetail.tsx")).toContain("Copy as cURL");
    expect(TOOLS.find((x) => x.slug === "webhook-source-ip")!.faq.some((f) => f.a.includes("/tools/webhook-headers-viewer"))).toBe(true);
    expect(src("../app/tools/page.tsx")).toContain('"webhook-headers-viewer"');
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/tools/webhook-headers-viewer");
  });

  it("webhook-source-ip page claims match the code, is linked and listed", async () => {
    const t = TOOLS.find((x) => x.slug === "webhook-source-ip")!;
    expect(t).toBeTruthy();
    expect(src("../lib/capture.ts")).toContain("sourceIp: ip");
    expect(src("../components/inspector/RequestList.tsx")).toContain("r.sourceIp");
    expect(src("../components/inspector/RequestDetail.tsx")).toContain("source ip");
    expect(t.faq.map((f) => f.a).join(" ")).toContain("/tools/send-test-webhook");
    expect(TOOLS.find((x) => x.slug === "webhook-catcher")!.faq.some((f) => f.a.includes("/tools/webhook-source-ip"))).toBe(true);
    expect(TOOLS.find((x) => x.slug === "webhook-405-method-not-allowed")!.faq.some((f) => f.a.includes("/tools/webhook-source-ip"))).toBe(true);
    expect(src("../app/tools/page.tsx")).toContain('"webhook-source-ip"');
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = (await sitemap()).map((e) => new URL(e.url).pathname);
    expect(urls).toContain("/tools/webhook-source-ip");
  });
  it("GitHub signature guide links to the send-test-webhook and replay-webhook pages near the top", () => {
    const page = src("../app/guides/verify-github-webhook-signatures/page.tsx");
    const top = page.slice(0, page.indexOf("<h2>Steps</h2>"));
    expect(top).toContain("Create a test URL");
    expect(top).toContain("/tools/send-test-webhook");
    expect(top).toContain("/tools/replay-webhook");
    expect(TOOLS.map((t) => t.slug)).toContain("send-test-webhook");
    expect(TOOLS.map((t) => t.slug)).toContain("replay-webhook");
  });
  it("request-bin, send-test-webhook, webhook-catcher and replay-webhook cross-link each other with real tool slugs", () => {
    const hrefs = (slug: string) => TOOLS.find((x) => x.slug === slug)!.links.map((l) => l.href);
    expect(hrefs("request-bin")).toEqual(expect.arrayContaining(["/tools/send-test-webhook", "/tools/webhook-catcher", "/tools/replay-webhook"]));
    expect(hrefs("send-test-webhook")).toEqual(expect.arrayContaining(["/tools/request-bin", "/tools/webhook-catcher", "/tools/replay-webhook"]));
    expect(hrefs("webhook-catcher")).toEqual(expect.arrayContaining(["/tools/request-bin", "/tools/send-test-webhook", "/tools/replay-webhook"]));
    expect(hrefs("replay-webhook")).toEqual(expect.arrayContaining(["/tools/request-bin", "/tools/send-test-webhook"]));
  });
  it("Razorpay tester page exists, is listed on the tools index and home, and PayPal links to it", () => {
    const rz = TOOLS.find((x) => x.slug === "razorpay-webhook-tester")!;
    expect(rz.feature).toBe("inspector");
    expect(pageText(rz)).toContain("X-Razorpay-Signature");
    expect(src("../app/tools/page.tsx")).toContain('"razorpay-webhook-tester"');
    expect(src("../app/page.tsx")).toContain('"razorpay-webhook-tester"');
    expect(TOOLS.find((x) => x.slug === "paypal-webhook-tester")!.links.map((l) => l.href)).toContain("/tools/razorpay-webhook-tester");
  });
});

describe("sample payloads on provider pages", () => {
  it("paypal and razorpay carry valid JSON examples and link to request-bin", () => {
    for (const slug of ["paypal-webhook-tester", "razorpay-webhook-tester"]) {
      const t = TOOLS.find((x) => x.slug === slug)!;
      expect(t.samplePayload).toBeTruthy();
      expect(() => JSON.parse(t.samplePayload!.body)).not.toThrow();
      expect(t.samplePayload!.caption).toMatch(/not a real event/);
      expect(t.links.map((l) => l.href)).toContain("/tools/request-bin");
    }
    expect(src("../app/tools/[slug]/page.tsx")).toContain("sample-payload");
  });
  it("tool pages lead with a no-account line above the Create endpoint button", () => {
    const page = src("../app/tools/[slug]/page.tsx");
    expect(page).toContain('data-testid="no-account-line"');
    expect(page.indexOf('data-testid="no-account-line"')).toBeLessThan(page.indexOf("<CreateEndpointButton />"));
    expect(page).toContain("Free, no account needed: create an endpoint now");
  });
});

describe("first test event steps on PayPal and Paddle tester pages", () => {
  it("show three steps ahead of the intro and link to the no-account request bin", () => {
    for (const slug of ["paypal-webhook-tester", "paddle-webhook-tester"]) {
      const t = TOOLS.find((x) => x.slug === slug)!;
      expect(t.firstSteps).toHaveLength(3);
      expect(t.firstSteps![0]).toMatch(/no account/);
    }
    const page = src("../app/tools/[slug]/page.tsx");
    expect(page).toContain('data-testid="first-steps"');
    expect(page).toContain('href="/tools/request-bin"');
    expect(page.indexOf('data-testid="first-steps"')).toBeLessThan(page.indexOf("<p>{t.intro}</p>"));
  });
});

describe("free plan coverage is stated before the pricing links", () => {
  it("tool pages and /pricing show freePlanFacts next to the pricing pitch", async () => {
    const fs = await import("node:fs");
    const tool = fs.readFileSync(new URL("../app/tools/[slug]/page.tsx", import.meta.url), "utf8");
    expect(tool).toContain("free-covers");
    expect(tool).toContain("freePlanFacts");
    const pricing = fs.readFileSync(new URL("../app/pricing/page.tsx", import.meta.url), "utf8");
    expect(pricing).toContain("freePlanFacts");
  });
});

describe("Mollie and Square tester pages", () => {
  it("exist, are listed on the tools index and home, and are linked from PayPal, request bin and send-test-webhook", () => {
    for (const slug of ["mollie-webhook-tester", "square-webhook-tester"]) {
      const t = TOOLS.find((x) => x.slug === slug)!;
      expect(t.feature).toBe("inspector");
      expect(t.firstSteps).toHaveLength(3);
      expect(t.samplePayload!.caption).toMatch(/not a real event/);
      expect(t.links.map((l) => l.href)).toContain("/tools/request-bin");
      expect(src("../app/tools/page.tsx")).toContain(`"${slug}"`);
      expect(src("../app/page.tsx")).toContain(`"${slug}"`);
      for (const from of ["paypal-webhook-tester", "request-bin", "send-test-webhook"]) {
        expect(TOOLS.find((x) => x.slug === from)!.links.map((l) => l.href), from).toContain(`/tools/${slug}`);
      }
    }
    expect(pageText(TOOLS.find((x) => x.slug === "square-webhook-tester")!)).toContain("x-square-hmacsha256-signature");
    expect(() => JSON.parse(TOOLS.find((x) => x.slug === "square-webhook-tester")!.samplePayload!.body)).not.toThrow();
    expect(src("../components/inspector/BodyViewer.tsx")).toContain('"Form fields"');
  });

  it("search-landed pages use the searched wording in title and description and keep two sibling testers", () => {
    const get = (s: string) => TOOLS.find((x) => x.slug === s)!;
    expect(get("request-bin").title.toLowerCase()).toContain("request bin");
    expect(get("send-test-webhook").title.toLowerCase()).toContain("send a test webhook");
    expect(get("paypal-webhook-tester").title.toLowerCase()).toContain("paypal webhook tester");
    for (const s of ["request-bin", "send-test-webhook", "paypal-webhook-tester"]) {
      const sib = get(s).links.map((l) => l.href).filter((h) => h.endsWith("-webhook-tester") && h !== `/tools/${s}`);
      expect(sib.length).toBeGreaterThanOrEqual(2);
      expect(get(s).description.length).toBeLessThanOrEqual(200);
    }
  });
});
