import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "verify-lemon-squeezy-webhook-signatures")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "In your Lemon Squeezy webhook settings, enter a signing secret for the webhook (see Lemon Squeezy's developer documentation).",
  "Read the raw request body as bytes, before any JSON parsing.",
  "Compute the HMAC-SHA256 of the raw body with your signing secret and hex-encode it.",
  "Compare that value, in constant time, with the X-Signature header.",
  "Reject mismatches with 401 or 403; otherwise respond with a 2xx quickly, then process the event.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        <Link href="/tools/lemon-squeezy-webhook-tester">Create a test URL for Lemon Squeezy</Link> or{" "}
        <Link href="/tools/request-bin">create a test URL (request bin)</Link> first to see a real request. This guide follows Lemon Squeezy&apos;s public
        developer documentation on webhook signing; check it for the current details. According to that documentation, requests carry an{" "}
        <code>X-Signature</code> header containing the hex HMAC-SHA256 of the raw request body, computed with the signing secret you entered for the webhook.
      </p>
      <p data-testid="guide-first-screen-links">
        No receiver yet? <Link href="/tools/request-bin">Create a free test URL (request bin)</Link>, no account, then set it as the webhook URL in Lemon Squeezy. Or open the{" "}
        <Link href="/tools/lemon-squeezy-webhook-tester">Lemon Squeezy webhook tester</Link> for a ready-made walkthrough.
      </p>
      <h2>Steps</h2>
      <ol>
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <pre>
        <code>{`import { createHmac, timingSafeEqual } from "node:crypto";

function verifyLemonSqueezy(rawBody: Buffer, header: string | undefined, secret: string): boolean {
  if (!header) return false;
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}`}</code>
      </pre>
      <h2>Why the check fails</h2>
      <ul>
        <li>
          <strong>Parsed body instead of raw bytes.</strong> Re-serialising parsed JSON changes whitespace and key order. Hash the exact bytes
          received; the Raw tab of a captured request shows them.
        </li>
        <li>
          <strong>Wrong secret.</strong> The signing secret is the one you typed into the webhook settings, not an API key. A trailing newline
          or space copied into the secret or the environment variable changes every signature.
        </li>
        <li>
          <strong>Base64 instead of hex.</strong> The header is a hex digest; encoding your own digest as base64 never matches.
        </li>
        <li>
          <strong>Test mode and live mode mix-up.</strong> If the webhook was created in one mode and your server holds the secret from another,
          every request fails. Capture a request and check which webhook sent it.
        </li>
        <li>
          <strong>Retries.</strong> Lemon Squeezy can resend deliveries that fail, per its documentation, so make your handler idempotent.
          The <Link href="/guides/handle-duplicate-webhook-events-idempotency">idempotency guide</Link> and the{" "}
          <Link href="/guides/test-webhook-retries-with-replay">replay guide</Link> show how to test that.
        </li>
      </ul>
      <h2>Inspecting a real request</h2>
      <p>
        Use a <Link href="/">WebhookTrail endpoint</Link> as the webhook URL, make a test purchase in test mode, and open the request: the headers show
        the <code>X-Signature</code> and <code>X-Event-Name</code> values that arrived, and the Raw tab shows the exact body. WebhookTrail does
        not check the Lemon Squeezy signature for you and does not connect to your Lemon Squeezy account. See{" "}
        <Link href="/tools/lemon-squeezy-webhook-tester">the Lemon Squeezy webhook tester</Link> for what it can and cannot do.
      </p>
      <p>
        Related: <Link href="/guides/verify-typeform-webhook-signatures">Typeform signatures</Link>,{" "}
        <Link href="/guides/verify-shopify-webhook-signatures">Shopify signatures</Link>,{" "}
        <Link href="/guides/verify-woocommerce-webhook-signatures">WooCommerce signatures</Link>,{" "}
        <Link href="/guides/webhook-signature-mismatch-raw-body">signature mismatch and the raw body</Link> and <Link href="/tools">all webhook tools</Link>.
      </p>
    </GuideShell>
  );
}
