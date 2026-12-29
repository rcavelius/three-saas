import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "verify-typeform-webhook-signatures")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "In the Typeform webhook settings, set a secret for the webhook (see Typeform's developer documentation).",
  "Read the raw request body as bytes, before any JSON parsing.",
  "Compute the HMAC-SHA256 of the raw body with your secret and base64-encode it, then prefix it with sha256=.",
  "Compare that value, in constant time, with the Typeform-Signature header.",
  "Reject mismatches with 401 or 403; otherwise respond with a 2xx quickly, then process the response.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        <Link href="/tools/typeform-webhook-tester">Create a test URL for Typeform</Link> or{" "}
        <Link href="/tools/send-test-webhook">create a test URL to send a test webhook</Link> first to see a real request. This guide follows Typeform&apos;s public
        developer documentation on webhook security; check it for the current details. According to that documentation, when a secret is set,
        requests carry a <code>Typeform-Signature</code> header of the form <code>sha256=signature</code>, where the signature is the
        base64 HMAC-SHA256 of the raw request body.
      </p>
      <p data-testid="guide-first-screen-links">
        No receiver yet? <Link href="/tools/request-bin">Create a free test URL (request bin)</Link>, no account, then point Typeform at it. Or open the{" "}
        <Link href="/tools/typeform-webhook-tester">Typeform webhook tester</Link> for a ready-made walkthrough.
      </p>
      <h2>Steps</h2>
      <ol>
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <pre>
        <code>{`import { createHmac, timingSafeEqual } from "node:crypto";

function verifyTypeform(rawBody: Buffer, header: string | undefined, secret: string): boolean {
  if (!header) return false;
  const expected = "sha256=" + createHmac("sha256", secret).update(rawBody).digest("base64");
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}`}</code>
      </pre>
      <h2>Why the check fails</h2>
      <ul>
        <li>
          <strong>No secret on the webhook.</strong> Without a secret there is nothing to sign with, so a receiver that requires the header
          rejects every request. Check the headers of a captured request to see whether <code>Typeform-Signature</code> arrived.
        </li>
        <li>
          <strong>Parsed body instead of raw bytes.</strong> Re-serialising parsed JSON changes whitespace and key order. Hash the exact bytes
          received; the Raw tab of a captured request shows them.
        </li>
        <li>
          <strong>Hex instead of base64, or a missing prefix.</strong> The header value is base64 and starts with <code>sha256=</code>;
          comparing a hex digest, or the digest without the prefix, never matches.
        </li>
        <li>
          <strong>Wrong secret.</strong> A trailing newline or space copied into the secret or the environment variable changes every
          signature.
        </li>
        <li>
          <strong>Retries.</strong> Typeform can resend deliveries that fail, per its documentation, so make your handler idempotent.
          The <Link href="/guides/test-webhook-retries-with-replay">replay guide</Link> shows how to test that.
        </li>
      </ul>
      <h2>Inspecting a real request</h2>
      <p>
        Use a <Link href="/">WebhookTrail endpoint</Link> as the destination of a Typeform webhook, submit a test
        response, and open the request: the headers show which signature header arrived, and the Raw tab shows the exact body. WebhookTrail does
        not check the Typeform signature for you and does not connect to your Typeform account. See{" "}
        <Link href="/tools/typeform-webhook-tester">the Typeform webhook tester</Link> for what it can and cannot do.
      </p>
      <p>
        Related: <Link href="/guides/verify-shopify-webhook-signatures">Shopify signatures</Link>,{" "}
        <Link href="/guides/verify-slack-request-signatures">Slack signatures</Link> and <Link href="/tools">all webhook tools</Link>.
      </p>
    </GuideShell>
  );
}
