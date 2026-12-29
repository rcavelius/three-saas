import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "verify-calendly-webhook-signatures")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "Create the Calendly webhook subscription with a signing key of your own (see Calendly's developer documentation for the field).",
  "Read the raw request body as bytes, before any JSON parsing.",
  "Split the Calendly-Webhook-Signature header into its t (timestamp) and v1 (signature) parts.",
  "Compute the HMAC-SHA256 of the timestamp, a dot, and the raw body with your signing key, and compare it, in constant time, with v1.",
  "Reject old timestamps and mismatches with 401 or 403; otherwise respond with a 2xx quickly, then process the event.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        <Link href="/tools/calendly-webhook-tester">Test a Calendly webhook</Link> or{" "}
        <Link href="/tools/send-test-webhook">send a test webhook</Link> first to see a real request. This guide follows Calendly&apos;s public
        developer documentation on webhook signatures; check it for the current details. According to that documentation, when a subscription
        has a signing key, requests carry a <code>Calendly-Webhook-Signature</code> header of the form <code>t=timestamp,v1=signature</code>,
        where the signature is a hex HMAC-SHA256 of the timestamp, a dot and the raw request body.
      </p>
      <p data-testid="guide-first-screen-links">
        No receiver yet? <Link href="/tools/request-bin">Create a free test URL (request bin)</Link>, no account, then point Calendly at it. Or open the{" "}
        <Link href="/tools/calendly-webhook-tester">Calendly webhook tester</Link> for a ready-made walkthrough.
      </p>
      <h2>Steps</h2>
      <ol>
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <pre>
        <code>{`import { createHmac, timingSafeEqual } from "node:crypto";

function verifyCalendly(rawBody: Buffer, header: string | undefined, signingKey: string, toleranceSec = 180): boolean {
  const parts = Object.fromEntries((header ?? "").split(",").map((p) => p.trim().split("=")));
  const t = parts["t"];
  const v1 = parts["v1"];
  if (!t || !v1) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > toleranceSec) return false;
  const expected = createHmac("sha256", signingKey).update(t + "." + rawBody.toString("utf8")).digest("hex");
  const a = Buffer.from(v1);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}`}</code>
      </pre>
      <h2>Why the check fails</h2>
      <ul>
        <li>
          <strong>No signing key on the subscription.</strong> Without a key there is nothing to sign with, so a receiver that requires the
          header rejects every request. Check the headers of a captured request to see whether the signature header arrived.
        </li>
        <li>
          <strong>Parsed body instead of raw bytes.</strong> Re-serialising parsed JSON changes whitespace and key order. Hash the exact bytes
          received; the Raw tab of a captured request shows them.
        </li>
        <li>
          <strong>Timestamp left out.</strong> The signed text is the timestamp, a dot, then the body, not the body alone.
        </li>
        <li>
          <strong>Wrong key.</strong> A trailing newline or space copied into the signing key or the environment variable changes every
          signature.
        </li>
        <li>
          <strong>Tolerance too tight or clock drift.</strong> A timestamp check on a server with a wrong clock rejects valid requests.
        </li>
        <li>
          <strong>Retries.</strong> Calendly can resend deliveries that fail, per its documentation, so make your handler idempotent.
          The <Link href="/guides/test-webhook-retries-with-replay">replay guide</Link> shows how to test that.
        </li>
      </ul>
      <h2>Inspecting a real request</h2>
      <p>
        Use a <Link href="/">WebhookTrail endpoint</Link> as the callback URL of a Calendly webhook subscription, book or cancel a test
        meeting, and open the request: the headers show which signature header arrived, and the Raw tab shows the exact body. WebhookTrail does
        not check the Calendly signature for you and does not connect to your Calendly account. See{" "}
        <Link href="/tools/calendly-webhook-tester">the Calendly webhook tester</Link> for what it can and cannot do.
      </p>
      <p>
        Related: <Link href="/guides/verify-shopify-webhook-signatures">Shopify signatures</Link>,{" "}
        <Link href="/guides/verify-slack-request-signatures">Slack signatures</Link> and <Link href="/tools">all webhook tools</Link>.
      </p>
    </GuideShell>
  );
}
