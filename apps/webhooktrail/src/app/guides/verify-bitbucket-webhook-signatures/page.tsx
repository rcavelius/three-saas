import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "verify-bitbucket-webhook-signatures")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "Set a secret when you add the webhook in your Bitbucket repository (Repository settings > Webhooks).",
  "Read the raw request body as bytes, before any JSON parsing.",
  "Compute the HMAC-SHA256 of those bytes with your secret and compare it, in constant time, with the value in the X-Hub-Signature header.",
  "Reject the request with 401 or 403 on a mismatch; respond with a 2xx quickly on a match, then process the event.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        <Link href="/tools/bitbucket-webhook-tester">Test a Bitbucket webhook</Link> or{" "}
        <Link href="/tools/send-test-webhook">send a test webhook</Link> first to see a real request. This guide follows Bitbucket&apos;s public
        documentation on webhooks; check it for the current details. According to that documentation, when a secret is set on a Bitbucket Cloud
        webhook, requests carry an <code>X-Hub-Signature</code> header with an HMAC-SHA256 of the request body, written as{" "}
        <code>sha256=</code> followed by hex digits.
      </p>
      <p data-testid="guide-first-screen-links">
        No receiver yet? <Link href="/tools/request-bin">Create a free test URL (request bin)</Link>, no account, then point Bitbucket at it. Or open the{" "}
        <Link href="/tools/bitbucket-webhook-tester">Bitbucket webhook tester</Link> for a ready-made walkthrough.
      </p>
      <h2>Try it now: capture a real Bitbucket request</h2>
      <ol>
        <li>
          <Link href="/tools/request-bin">Create a test URL (a request bin)</Link>. It is free and needs no signup. Or start from the{" "}
          <Link href="/tools/bitbucket-webhook-tester">Bitbucket webhook tester</Link>.
        </li>
        <li>Paste that URL as the webhook URL in your Bitbucket settings and trigger an event.</li>
        <li>
          Open the request in the inspector to see the <code>X-Hub-Signature</code> header and the raw body, then{" "}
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

function verifyBitbucket(rawBody: Buffer, header: string | undefined, secret: string): boolean {
  const expected = "sha256=" + createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(header ?? "");
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}`}</code>
      </pre>
      <h2>Why the check fails</h2>
      <ul>
        <li>
          <strong>No secret configured.</strong> If the webhook has no secret, there is nothing to sign with, so a receiver that requires the
          header rejects every request. Check the headers of a captured request to see whether it arrived.
        </li>
        <li>
          <strong>Parsed body instead of raw bytes.</strong> Re-serialising parsed JSON changes whitespace and key order. Hash the exact bytes
          received; the Raw tab of a captured request shows them.
        </li>
        <li>
          <strong>Missing prefix.</strong> Compare against the full header value, including the <code>sha256=</code> prefix, or strip it from
          both sides.
        </li>
        <li>
          <strong>Wrong secret.</strong> A trailing newline or space copied into the secret field or the environment variable changes every
          signature.
        </li>
        <li>
          <strong>Retries.</strong> Bitbucket can retry or disable failing webhooks per its documentation, so make your handler idempotent.
          The <Link href="/guides/test-webhook-retries-with-replay">replay guide</Link> shows how to test that.
        </li>
      </ul>
      <h2>Inspecting a real request</h2>
      <p>
        Add a <Link href="/">WebhookTrail endpoint</Link> as the webhook URL in your Bitbucket repository, trigger an event, and open the
        request: the headers show which signature and event headers arrived, and the Raw tab shows the exact body. WebhookTrail does not check
        the Bitbucket signature for you and does not connect to your Bitbucket account. See{" "}
        <Link href="/tools/bitbucket-webhook-tester">the Bitbucket webhook tester</Link> for what it can and cannot do.
      </p>
      <p>
        Related: <Link href="/guides/verify-gitlab-webhook-secret-token">GitLab secret token</Link>,{" "}
        <Link href="/guides/verify-github-webhook-signatures">GitHub signatures</Link> and <Link href="/tools">all webhook tools</Link>.
      </p>
    </GuideShell>
  );
}
