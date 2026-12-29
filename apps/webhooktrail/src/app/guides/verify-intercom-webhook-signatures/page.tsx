import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "verify-intercom-webhook-signatures")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "Find the client secret of your Intercom app (see Intercom's developer documentation).",
  "Read the raw request body as bytes, before any JSON parsing.",
  "Read the X-Hub-Signature header; per Intercom's documentation its value starts with sha1= followed by a hex digest.",
  "Compute the HMAC-SHA1 of the raw body with the client secret, hex-encode it and compare it, in constant time, with the part after sha1=.",
  "Respond with a 2xx quickly and process the notification afterwards.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        <Link href="/tools/intercom-webhook-tester">Test an Intercom webhook</Link> or{" "}
        <Link href="/tools/send-test-webhook">send a test webhook</Link> first to see a real request. This guide follows Intercom&apos;s public
        developer documentation on webhooks; check it for the current details. According to that documentation, notifications can carry an{" "}
        <code>X-Hub-Signature</code> header holding an HMAC of the raw body keyed with your app&apos;s client secret, so your handler can
        confirm the request came from Intercom.
      </p>
      <p data-testid="guide-first-screen-links">
        No receiver yet? <Link href="/tools/request-bin">Create a free test URL (request bin)</Link>, no account, then point Intercom at it. Or open the{" "}
        <Link href="/tools/intercom-webhook-tester">Intercom webhook tester</Link> for a ready-made walkthrough.
      </p>
      <h2>Steps</h2>
      <ol>
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <pre>
        <code>{`import { createHmac, timingSafeEqual } from "node:crypto";

function verifyIntercom(rawBody: Buffer, header: string | undefined, clientSecret: string): boolean {
  if (!header?.startsWith("sha1=")) return false;
  const expected = createHmac("sha1", clientSecret).update(rawBody).digest("hex");
  const a = Buffer.from(header.slice(5));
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
          <strong>Wrong secret.</strong> Use the client secret of the app that sends the notifications, and a trailing newline or space changes every signature.
        </li>
        <li>
          <strong>The sha1= prefix.</strong> Compare only the digest after the prefix, and look at the header you captured to see its exact
          form.
        </li>
        <li>
          <strong>Retries.</strong> Intercom can resend deliveries that fail, per its documentation, so make your handler idempotent.
          The <Link href="/guides/test-webhook-retries-with-replay">replay guide</Link> shows how to test that, and the{" "}
          <Link href="/tools/replay-webhook">replay webhook tool page</Link> explains what replay does.
        </li>
      </ul>
      <h2>Inspecting a real request</h2>
      <p>
        Use a <Link href="/">WebhookTrail endpoint</Link> as the URL of an Intercom webhook, trigger a test event, and open the request:
        the headers show the signature header that arrived, and the Raw tab shows the exact body. WebhookTrail does not check the Intercom
        signature for you and does not connect to your Intercom workspace. See{" "}
        <Link href="/tools/intercom-webhook-tester">the Intercom webhook tester</Link> for what it can and cannot do.
      </p>
      <p>
        Related: <Link href="/guides/verify-linear-webhook-signatures">Linear signatures</Link>,{" "}
        <Link href="/guides/verify-github-webhook-signatures">GitHub signatures</Link> and <Link href="/tools">all webhook tools</Link>.
      </p>
    </GuideShell>
  );
}
