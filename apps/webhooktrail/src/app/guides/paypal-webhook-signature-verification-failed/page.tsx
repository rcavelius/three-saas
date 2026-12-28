import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "paypal-webhook-signature-verification-failed")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "Capture one real PayPal event notification and open it in the inspector.",
  "Check that the PayPal transmission headers (transmission id, time, signature, certificate URL and auth algorithm) reached your handler unchanged.",
  "Check you use the webhook ID of the webhook that sent the event (sandbox and live webhooks have different IDs).",
  "Pass PayPal the exact raw body, not a re-serialised JSON object.",
  "Replay the captured event to your staging receiver after each fix.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        When PayPal webhook verification fails, first <Link href="/tools/paypal-webhook-tester">create a test URL to capture a real PayPal event</Link>{" "}
        and read what actually arrived, then <Link href="/tools/replay-webhook">create a test URL to replay the event</Link> to your
        receiver while you fix it. This guide follows PayPal&apos;s public webhook documentation; WebhookTrail is not a PayPal integration and
        does not verify PayPal&apos;s signature for you. Check PayPal&apos;s own docs for the current details.
      </p>
      <h2>Send a test request now</h2>
      <p>
        %s Create a free capture URL (<Link href="/tools/request-bin">no account needed</Link>), then run this with the slug it shows you:
      </p>
      <pre>
        <code>{`curl -X POST 'https://webhooktrail.com/h/<your-slug>/hello' \\
  -H 'Content-Type: application/json' \\
  -d '{"event":"ping","ok":true}'`}</code>
      </pre>
      <h2>Steps</h2>
      <ol>
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <h2>The usual reasons verification fails</h2>
      <ul>
        <li>
          <strong>Wrong webhook ID.</strong> Per PayPal&apos;s documentation, verification needs the ID of the webhook that received the event.
          A sandbox webhook ID used against a live event (or the reverse) fails, as does an ID copied from a different webhook.
        </li>
        <li>
          <strong>The body was changed.</strong> PayPal&apos;s signature covers the event body as sent. Parsing the JSON and serialising it
          again can change spacing, key order or number formatting, so verify against the raw bytes.
        </li>
        <li>
          <strong>Missing or renamed headers.</strong> PayPal sends transmission headers with the event; a proxy or framework that drops
          or renames them leaves your verification step with nothing to check.
        </li>
        <li>
          <strong>Sandbox and live mixed up.</strong> The API credentials you verify with must match the environment that sent the event.
        </li>
      </ul>
      <h2>See what PayPal really sent</h2>
      <p>
        Create a <Link href="/">WebhookTrail endpoint</Link>, add its capture URL as a webhook listener in your PayPal developer dashboard and
        trigger a sandbox event. The inspector shows all headers (signature-like headers are masked until you reveal them) and the raw
        body unchanged on the Raw tab, so you can compare it with what your handler passes to PayPal&apos;s verification. If the bytes
        match and verification still fails, the cause is the webhook ID or the environment, not the body.
      </p>
      <p>
        On plans that include replay, <Link href="/guides/test-webhook-retries-with-replay">replay the captured event</Link> to your verified
        staging receiver after each change instead of triggering a new payment every time.
      </p>
      <p>
        Want to see a PayPal-style request first? <Link href="/tools/request-bin">Create a test URL (a request bin)</Link> to read every header
        and the raw body, or <Link href="/tools/send-test-webhook">create a test URL and send a test webhook</Link> to it yourself.
      </p>
      <p>
        More on what a capture URL can and cannot do for PayPal: <Link href="/tools/paypal-webhook-tester">the PayPal webhook tester</Link>.
      </p>
      <p>
        Related: <Link href="/guides/webhook-signature-mismatch-raw-body">webhook signature mismatch and the raw body</Link>,{" "}
        <Link href="/guides">all guides</Link> and <Link href="/tools">all webhook tools</Link>.
      </p>
    </GuideShell>
  );
}
