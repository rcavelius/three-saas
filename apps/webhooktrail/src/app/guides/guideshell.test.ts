import { readdirSync } from "node:fs";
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

describe("guides link two tool pages near the top", () => {
  const dirs = readdirSync(__dirname, { withFileTypes: true }).filter((d) => d.isDirectory());
  for (const d of dirs) {
    it(`${d.name} links two /tools pages before its first h2`, () => {
      const src = readFileSync(join(__dirname, d.name, "page.tsx"), "utf8");
      const start = src.indexOf("<GuideShell");
      const end = src.indexOf("<h2", start);
      const links = new Set(src.slice(start, end).match(/\/tools\/[a-z-]+/g) ?? []);
      expect(links.size).toBeGreaterThanOrEqual(2);
    });
  }
});

describe("raw-body guide try-it line", () => {
  it("links the endpoint creator context and a provider tester before the first h2", () => {
    const src = readFileSync(join(__dirname, "webhook-signature-mismatch-raw-body", "page.tsx"), "utf8");
    const start = src.indexOf('data-testid="guide-try-it"');
    expect(start).toBeGreaterThan(-1);
    expect(start).toBeLessThan(src.indexOf("<h2"));
    expect(src.slice(start, src.indexOf("<h2"))).toContain("/tools/stripe-webhook-tester");
  });
});

describe("every guide links a related guide", () => {
  const dirs = readdirSync(__dirname, { withFileTypes: true }).filter((d) => d.isDirectory());
  for (const d of dirs) {
    it(`${d.name} links at least one other guide`, () => {
      const src = readFileSync(join(__dirname, d.name, "page.tsx"), "utf8");
      const links = (src.match(/\/guides\/[a-z0-9-]+/g) ?? []).filter((l) => l !== `/guides/${d.name}`);
      expect(links.length).toBeGreaterThanOrEqual(1);
    });
  }
});

describe("cross-links to newer provider pages", () => {
  it("Stripe guide links the Paddle tester and Shopify guide links the Typeform guide", () => {
    const stripe = readFileSync(join(__dirname, "verify-stripe-webhook-signatures", "page.tsx"), "utf8");
    const shopify = readFileSync(join(__dirname, "verify-shopify-webhook-signatures", "page.tsx"), "utf8");
    expect(stripe).toContain("/tools/paddle-webhook-tester");
    expect(shopify).toContain("/guides/verify-typeform-webhook-signatures");
  });
});

describe("newest guides name the create-a-test-URL action in tool links", () => {
  for (const name of ["verify-typeform-webhook-signatures", "webhook-timeout-respond-fast-process-later"]) {
    it(`${name} has a tool link with "create a test URL" text`, () => {
      const src = readFileSync(join(__dirname, name, "page.tsx"), "utf8");
      expect(src).toMatch(/\/tools\/[a-z-]+">[^<]*[Cc]reate a test URL/);
    });
  }
});

describe("older guides link the replay tool page", () => {
  it("Intercom guide links /tools/replay-webhook", () => {
    const src = readFileSync(join(__dirname, "verify-intercom-webhook-signatures", "page.tsx"), "utf8");
    expect(src).toContain("/tools/replay-webhook");
  });
});

describe("end-of-guide and tools index calls say what happens next", () => {
  it("guide footer states free, no account and the capture URL + curl screen", () => {
    const src = readFileSync(join(__dirname, "GuideShell.tsx"), "utf8");
    const aside = src.slice(src.indexOf("<aside"));
    expect(aside).toContain("Free, no account");
    expect(aside).toContain("curl command");
    expect(aside).toContain("<CreateEndpointButton");
  });
  it("tools index has a Create endpoint call after the last group", () => {
    const src = readFileSync(join(__dirname, "..", "tools", "page.tsx"), "utf8");
    const bottom = src.indexOf('data-testid="tools-bottom-call"');
    expect(bottom).toBeGreaterThan(src.indexOf("</section>"));
    expect(src.slice(bottom)).toContain("<CreateEndpointButton");
  });
  it("tools index bottom call links to /pricing without weakening free capture", () => {
    const src = readFileSync(join(__dirname, "..", "tools", "page.tsx"), "utf8");
    const line = src.slice(src.indexOf('data-testid="tools-pricing-line"'));
    expect(line).toContain('href="/pricing"');
    expect(line).toContain("Capturing stays free");
  });
});

describe("duplicate-events guide", () => {
  const src = readFileSync(join(__dirname, "handle-duplicate-webhook-events-idempotency", "page.tsx"), "utf8");
  it("links a create-a-test-URL tool and the replay tool page before the first h2", () => {
    const top = src.slice(src.indexOf("<GuideShell"), src.indexOf("<h2"));
    expect(top).toMatch(/\/tools\/request-bin">[^<]*[Cc]reate a test URL/);
    expect(top).toContain("/tools/replay-webhook");
  });
});

describe("test-locally guide", () => {
  const src = readFileSync(join(__dirname, "test-webhooks-locally-without-a-tunnel", "page.tsx"), "utf8");
  it("links a create-a-test-URL tool and the replay tool page before the first h2", () => {
    const top = src.slice(src.indexOf("<GuideShell"), src.indexOf("<h2"));
    expect(top).toMatch(/\/tools\/request-bin">[^<]*[Cc]reate a test URL/);
    expect(top).toContain("/tools/replay-webhook");
  });
});

describe("test-locally guide provider links", () => {
  it("links provider tester pages that exist", () => {
    const src = readFileSync(join(__dirname, "test-webhooks-locally-without-a-tunnel", "page.tsx"), "utf8");
    for (const slug of ["stripe", "github", "shopify", "slack", "twilio", "paypal"]) {
      expect(src).toContain(`/tools/${slug}-webhook-tester`);
    }
  });
});

describe("github signature guide try-it-now step", () => {
  const src = readFileSync(join(__dirname, "verify-github-webhook-signatures", "page.tsx"), "utf8");
  it("has a try-it-now block linking request-bin and the GitHub tester before the signature explanation", () => {
    const top = src.slice(src.indexOf("Try it now"), src.indexOf("When a GitHub webhook has a secret"));
    expect(top).toContain("Try it now");
    expect(top).toContain("/tools/request-bin");
    expect(top).toContain("/tools/github-webhook-tester");
  });
});

describe("provider signature guides try-it-now step", () => {
  const cases: [string, string, string][] = [
    ["verify-stripe-webhook-signatures", "stripe-webhook-tester", "Stripe-Signature"],
    ["verify-shopify-webhook-signatures", "shopify-webhook-tester", "X-Shopify-Hmac-Sha256"],
    ["verify-slack-request-signatures", "slack-webhook-tester", "X-Slack-Signature"],
    ["verify-twilio-request-signatures", "twilio-webhook-tester", "X-Twilio-Signature"],
    ["verify-gitlab-webhook-secret-token", "gitlab-webhook-tester", "X-Gitlab-Token"],
    ["verify-bitbucket-webhook-signatures", "bitbucket-webhook-tester", "X-Hub-Signature"],
    ["verify-sendgrid-event-webhook-signatures", "sendgrid-webhook-tester", "X-Twilio-Email-Event-Webhook-Signature"],
  ];
  for (const [slug, tester, header] of cases) {
    it(`${slug} has a try-it-now block`, () => {
      const src = readFileSync(join(__dirname, slug, "page.tsx"), "utf8");
      const top = src.slice(src.indexOf("Try it now"), src.indexOf("Try it now") + 900);
      expect(top).toContain("/tools/request-bin");
      expect(top).toContain(`/tools/${tester}`);
      expect(top).toContain("/tools/replay-webhook");
      expect(top).toContain(header);
    });
  }
});

describe("provider guides end with a link to their tester page", () => {
  const cases: [string, string][] = [
    ["paypal-webhook-signature-verification-failed", "paypal"],
    ["stripe-no-signatures-found-matching-expected-signature", "stripe"],
    ["verify-woocommerce-webhook-signatures", "woocommerce"],
  ];
  for (const [slug, p] of cases) {
    it(`${slug} links /tools/${p}-webhook-tester in its last section`, () => {
      const src = readFileSync(join(__dirname, slug, "page.tsx"), "utf8");
      expect(src.slice(-900)).toContain(`/tools/${p}-webhook-tester`);
    });
  }
});

describe("guides with a send-a-test-request curl snippet near the top", () => {
  for (const slug of [
    "paypal-webhook-signature-verification-failed",
    "stripe-no-signatures-found-matching-expected-signature",
    "why-webhook-sender-keeps-retrying",
  ]) {
    it(`${slug} shows the no-account curl line before the main content`, () => {
      const src = readFileSync(join(__dirname, slug, "page.tsx"), "utf8");
      const i = src.indexOf("Send a test request now");
      expect(i).toBeGreaterThan(0);
      const block = src.slice(i, i + 700);
      expect(block).toContain("no account needed");
      expect(block).toContain("https://webhooktrail.com/h/<your-slug>/hello");
      expect(block).toContain("/tools/request-bin");
    });
  }
});

describe("verification guides link request-bin and their tester before the first h2", () => {
  for (const d of readdirSync(__dirname, { withFileTypes: true })) {
    if (!d.isDirectory() || !d.name.startsWith("verify-")) continue;
    it(`${d.name} links /tools/request-bin and a provider tester in the first screen`, () => {
      const src = readFileSync(join(__dirname, d.name, "page.tsx"), "utf8");
      const head = src.slice(0, src.indexOf("<h2>"));
      expect(head).toContain("/tools/request-bin");
      expect(head).toMatch(/\/tools\/[a-z-]+-webhook-tester/);
    });
  }
});

describe("Lemon Squeezy signature guide", () => {
  const src = readFileSync(join(__dirname, "verify-lemon-squeezy-webhook-signatures", "page.tsx"), "utf8");
  it("is listed, linked from its tester, and says WebhookTrail does not verify", () => {
    expect(readFileSync(join(__dirname, "guides.ts"), "utf8")).toContain('slug: "verify-lemon-squeezy-webhook-signatures"');
    expect(readFileSync(join(__dirname, "..", "..", "content", "tools.ts"), "utf8")).toContain("/guides/verify-lemon-squeezy-webhook-signatures");
    expect(src).toContain("/tools/lemon-squeezy-webhook-tester");
    expect(src).toContain("public");
    expect(src).toContain("does");
    expect(src).toContain("not check the Lemon Squeezy signature");
  });
});

describe("Lemon Squeezy guide cross-links", () => {
  it("is linked from the Shopify and WooCommerce guides and links them back plus its tester", () => {
    const read = (n: string) => readFileSync(join(__dirname, n, "page.tsx"), "utf8");
    const ls = read("verify-lemon-squeezy-webhook-signatures");
    expect(read("verify-shopify-webhook-signatures")).toContain("/guides/verify-lemon-squeezy-webhook-signatures");
    expect(read("verify-woocommerce-webhook-signatures")).toContain("/guides/verify-lemon-squeezy-webhook-signatures");
    expect(ls).toContain("/guides/verify-shopify-webhook-signatures");
    expect(ls).toContain("/guides/verify-woocommerce-webhook-signatures");
    expect(ls).toContain("/tools/lemon-squeezy-webhook-tester");
  });
});
