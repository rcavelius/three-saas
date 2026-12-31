import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "verify-shopify-webhook-signatures")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "Read the raw request body bytes before any JSON parsing.",
  "Compute an HMAC-SHA256 of those bytes using your app's client secret (the API secret key) as the key.",
  "Base64-encode the digest and compare it with the X-Shopify-Hmac-Sha256 header in constant time.",
  "Reject the request if it differs, and respond with a 2xx quickly when it matches.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        <Link href="/tools/shopify-webhook-tester">Test a Shopify webhook</Link> or{" "}
        <Link href="/tools/send-test-webhook">send a test webhook</Link> first to see a real request. This guide follows Shopify&apos;s public
        documentation on webhooks; check it for the current details, and prefer Shopify&apos;s own guidance in production. Shopify sends the
        signature in the <code>X-Shopify-Hmac-Sha256</code> header: a base64-encoded HMAC-SHA256 of the raw request body, keyed with your app&apos;s
        client secret.
      </p>
      <p data-testid="guide-first-screen-links">
        No receiver yet? <Link href="/tools/request-bin">Create a free test URL (request bin)</Link>, no account, then point Shopify at it. Or open the{" "}
        <Link href="/tools/shopify-webhook-tester">Shopify webhook tester</Link> for a ready-made walkthrough.
      </p>
      <h2>Try it now: capture a real Shopify request</h2>
      <ol>
        <li>
          <Link href="/tools/request-bin">Create a test URL (a request bin)</Link>. It is free and needs no signup. Or start from the{" "}
          <Link href="/tools/shopify-webhook-tester">Shopify webhook tester</Link>.
        </li>
        <li>Paste that URL into a Shopify webhook subscription and trigger a delivery.</li>
        <li>
          Open the request in the inspector to see the <code>X-Shopify-Hmac-Sha256</code> header and the raw body, then{" "}
          <Link href="/tools/replay-webhook">replay the captured request</Link> to your own staging server.
        </li>
      </ol>
      <h2>Steps</h2>
      <ol>
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <pre>
        <code>{`import { createHmac, timingSafeEqual } from "node:crypto";

// rawBody: the exact bytes received (Buffer), not re-serialised JSON
function verifyShopify(rawBody: Buffer, headerHmac: string, clientSecret: string): boolean {
  const expected = createHmac("sha256", clientSecret).update(rawBody).digest("base64");
  const a = Buffer.from(expected);
  const b = Buffer.from(headerHmac ?? "");
  return a.length === b.length && timingSafeEqual(a, b);
}`}</code>
      </pre>
      <h2>Why verification fails</h2>
      <ul>
        <li>
          <strong>Parsed body.</strong> Parsing and re-stringifying the JSON changes the bytes. Hash the raw body.
        </li>
        <li>
          <strong>Wrong secret.</strong> Use the app&apos;s client secret, not an access token. Webhooks created by hand in a store&apos;s admin may
          be signed with a different secret than app webhooks, so check Shopify&apos;s documentation for your case.
        </li>
        <li>
          <strong>Digest encoding.</strong> The header is base64, not hex. Compare base64 to base64.
        </li>
        <li>
          <strong>Proxies and middleware.</strong> Anything that re-encodes or decompresses the body before your handler can change the bytes.
        </li>
        <li>
          <strong>Retries.</strong> Shopify retries failed deliveries, so make your handler idempotent. The{" "}
          <Link href="/guides/test-webhook-retries-with-replay">replay guide</Link> shows how to test that.
        </li>
      </ul>
      <h2>Inspecting a real request</h2>
      <p>
        Add a <Link href="/">WebhookTrail endpoint</Link> as a webhook URL in Shopify, trigger a test notification, and open the request: the headers
        show <code>X-Shopify-Topic</code> and <code>X-Shopify-Hmac-Sha256</code>, and the Raw tab shows the exact bytes. That lets you test your
        verifier against a real payload. WebhookTrail does not check Shopify signatures for you. See{" "}
        <Link href="/tools/shopify-webhook-tester">the Shopify webhook tester</Link> for what it can and cannot do.
      </p>
      <p>
        Related: <Link href="/guides/verify-mailgun-webhook-signatures">Mailgun signatures</Link>,{" "}
        <Link href="/guides/verify-github-webhook-signatures">GitHub signatures</Link>,{" "}
        <Link href="/guides/verify-typeform-webhook-signatures">Typeform signatures</Link>,{" "}
        <Link href="/guides/verify-lemon-squeezy-webhook-signatures">Lemon Squeezy signatures</Link> and the general{" "}
        <Link href="/tools/verify-webhook-signature">signature debugging page</Link>.
      </p>
    </GuideShell>
  );
}
