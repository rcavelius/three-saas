import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "verify-hubspot-webhook-signatures")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "Find the client secret of your HubSpot app (see HubSpot's developer documentation); it is the signing secret.",
  "Read the raw request body as bytes, before any JSON parsing.",
  "Read the X-HubSpot-Signature-v3 and X-HubSpot-Request-Timestamp headers.",
  "Compute the HMAC-SHA256 of the HTTP method, the full request URI, the raw body and the timestamp, in that order, with the client secret, base64-encode it and compare it, in constant time, with the header.",
  "Reject old timestamps and mismatches with 401 or 403; otherwise respond with a 2xx quickly, then process the events.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        <Link href="/tools/hubspot-webhook-tester">Test a HubSpot webhook</Link> or{" "}
        <Link href="/tools/send-test-webhook">send a test webhook</Link> first to see a real request. This guide follows HubSpot&apos;s public
        developer documentation on validating requests; check it for the current details. According to that documentation, v3 requests carry
        an <code>X-HubSpot-Signature-v3</code> header and an <code>X-HubSpot-Request-Timestamp</code> header (milliseconds), and the signature
        is a base64 HMAC-SHA256 of the method, URI, body and timestamp joined together, keyed with your app&apos;s client secret. Older
        <code>X-HubSpot-Signature</code> versions exist too; the documentation describes them.
      </p>
      <p data-testid="guide-first-screen-links">
        No receiver yet? <Link href="/tools/request-bin">Create a free test URL (request bin)</Link>, no account, then point HubSpot at it. Or open the{" "}
        <Link href="/tools/hubspot-webhook-tester">HubSpot webhook tester</Link> for a ready-made walkthrough.
      </p>
      <h2>Steps</h2>
      <ol>
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <pre>
        <code>{`import { createHmac, timingSafeEqual } from "node:crypto";

function verifyHubSpotV3(method: string, fullUrl: string, rawBody: Buffer, signature: string | undefined, timestamp: string | undefined, clientSecret: string, toleranceMs = 300000): boolean {
  if (!signature || !timestamp) return false;
  if (Math.abs(Date.now() - Number(timestamp)) > toleranceMs) return false;
  const source = method + fullUrl + rawBody.toString("utf8") + timestamp;
  const expected = createHmac("sha256", clientSecret).update(source).digest("base64");
  const a = Buffer.from(signature);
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
          <strong>URI differs from the one HubSpot called.</strong> The signed text includes the full URL. Behind a proxy or load balancer the
          scheme, host or path your code sees can differ from the target URL you configured.
        </li>
        <li>
          <strong>Wrong signature version.</strong> Check which signature headers arrived on a captured request, and verify that version.
        </li>
        <li>
          <strong>Wrong secret.</strong> The key is the app&apos;s client secret, and a trailing newline or space changes every signature.
        </li>
        <li>
          <strong>Timestamp unit or drift.</strong> The timestamp header is in milliseconds, and a server with a wrong clock rejects valid requests.
        </li>
        <li>
          <strong>Retries.</strong> HubSpot can resend notifications that fail, per its documentation, so make your handler idempotent.
          The <Link href="/guides/test-webhook-retries-with-replay">replay guide</Link> shows how to test that.
        </li>
      </ul>
      <h2>Inspecting a real request</h2>
      <p>
        Use a <Link href="/">WebhookTrail endpoint</Link> as the target URL of your HubSpot app&apos;s webhook subscription, trigger a change in
        a test account, and open the request: the headers show which signature headers arrived, and the Raw tab shows the exact body.
        WebhookTrail does not check the HubSpot signature for you and does not connect to your HubSpot account. See{" "}
        <Link href="/tools/hubspot-webhook-tester">the HubSpot webhook tester</Link> for what it can and cannot do.
      </p>
      <p>
        Related: <Link href="/guides/verify-calendly-webhook-signatures">Calendly signatures</Link>,{" "}
        <Link href="/guides/verify-shopify-webhook-signatures">Shopify signatures</Link> and <Link href="/tools">all webhook tools</Link>.
      </p>
    </GuideShell>
  );
}
