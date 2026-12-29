import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "verify-linear-webhook-signatures")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "Copy the signing secret that Linear shows for your webhook (see Linear's developer documentation).",
  "Read the raw request body as bytes, before any JSON parsing.",
  "Read the Linear-Signature header.",
  "Compute the HMAC-SHA256 of the raw body with the signing secret, hex-encode it and compare it, in constant time, with the header.",
  "Check the webhookTimestamp field in the body against your clock to reject old deliveries, then respond with a 2xx quickly and process the event.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        <Link href="/tools/linear-webhook-tester">Test a Linear webhook</Link> or{" "}
        <Link href="/tools/send-test-webhook">send a test webhook</Link> first to see a real request. This guide follows Linear&apos;s public
        developer documentation on webhooks; check it for the current details. According to that documentation, each delivery carries a{" "}
        <code>Linear-Signature</code> header holding a hex HMAC-SHA256 of the raw body keyed with the webhook&apos;s signing secret, and the
        JSON body includes a <code>webhookTimestamp</code> you can compare with the current time to guard against replayed requests.
      </p>
      <p data-testid="guide-first-screen-links">
        No receiver yet? <Link href="/tools/request-bin">Create a free test URL (request bin)</Link>, no account, then point Linear at it. Or open the{" "}
        <Link href="/tools/linear-webhook-tester">Linear webhook tester</Link> for a ready-made walkthrough.
      </p>
      <h2>Steps</h2>
      <ol>
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <pre>
        <code>{`import { createHmac, timingSafeEqual } from "node:crypto";

function verifyLinear(rawBody: Buffer, signature: string | undefined, signingSecret: string, toleranceMs = 60000): boolean {
  if (!signature) return false;
  const expected = createHmac("sha256", signingSecret).update(rawBody).digest("hex");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  const { webhookTimestamp } = JSON.parse(rawBody.toString("utf8"));
  return typeof webhookTimestamp === "number" && Math.abs(Date.now() - webhookTimestamp) <= toleranceMs;
}`}</code>
      </pre>
      <h2>Why the check fails</h2>
      <ul>
        <li>
          <strong>Parsed body instead of raw bytes.</strong> Re-serialising parsed JSON changes whitespace and key order. Hash the exact bytes
          received; the Raw tab of a captured request shows them.
        </li>
        <li>
          <strong>Wrong secret.</strong> Each webhook has its own signing secret, and a trailing newline or space changes every signature.
        </li>
        <li>
          <strong>Hex versus base64.</strong> Compare in the encoding of the header you captured; look at it in the request headers.
        </li>
        <li>
          <strong>Timestamp drift.</strong> A server with a wrong clock rejects valid deliveries when you check webhookTimestamp.
        </li>
        <li>
          <strong>Retries.</strong> Linear can resend deliveries that fail, per its documentation, so make your handler idempotent.
          The <Link href="/guides/test-webhook-retries-with-replay">replay guide</Link> shows how to test that.
        </li>
      </ul>
      <h2>Inspecting a real request</h2>
      <p>
        Use a <Link href="/">WebhookTrail endpoint</Link> as the URL of a Linear webhook, create or update a test issue, and open the request:
        the headers show the signature header that arrived, and the Raw tab shows the exact body. WebhookTrail does not check the Linear
        signature for you and does not connect to your Linear workspace. See{" "}
        <Link href="/tools/linear-webhook-tester">the Linear webhook tester</Link> for what it can and cannot do.
      </p>
      <p>
        Related: <Link href="/guides/verify-hubspot-webhook-signatures">HubSpot signatures</Link>,{" "}
        <Link href="/guides/verify-github-webhook-signatures">GitHub signatures</Link> and <Link href="/tools">all webhook tools</Link>.
      </p>
    </GuideShell>
  );
}
