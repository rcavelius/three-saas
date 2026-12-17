import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "webhook-timeout-respond-fast-process-later")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "Find the slow part: read the sender's delivery log for a timeout or failed status, and time your handler from request in to response out.",
  "Verify the signature and save the event, then answer 2xx before doing anything slow.",
  "Move the slow work (API calls, emails, database fan-out) to a queue or background job.",
  "Make that job idempotent by event id, because the sender may already have retried the delivery that timed out.",
  "Capture a real delivery, replay it to your staging receiver, and confirm it answers quickly and does the work only once.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        If a sender reports timeouts, start by checking <Link href="/tools/webhook-not-received">why a webhook is not received</Link> (create a test URL to see what
        arrives), then <Link href="/tools/test-webhook-retries">create a test URL to test the sender&apos;s retries</Link>. Senders wait only a limited time
        for your answer, and the limit differs per sender, so read the sender&apos;s own documentation for its timeout. A handler that
        finishes its work after the sender has given up still looks like a failed delivery, and the sender will usually send the event again.
      </p>
      <h2>Steps</h2>
      <ol>
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <h2>Why a handler that works can still time out</h2>
      <ul>
        <li>
          <strong>Work before the response.</strong> Calling other APIs, sending email or writing many rows before returning means the
          response time depends on everything downstream.
        </li>
        <li>
          <strong>Cold starts and slow dependencies.</strong> A serverless function that wakes up slowly, or a database under load, can push
          an otherwise quick handler past the sender&apos;s limit.
        </li>
        <li>
          <strong>Retries pile on.</strong> Each timed-out delivery is retried, so a slow handler receives duplicates of the very events it
          is still processing.
        </li>
      </ul>
      <h2>The pattern: acknowledge, then process</h2>
      <p>
        Do only what must happen before the answer: read the raw body, verify the signature, store the event id and payload, and return
        2xx. Do everything else from the stored event in a background job. If the same event id shows up again, skip it. This keeps the
        response fast no matter how long the real work takes.
      </p>
      <h2>Check it with a capture URL and replay</h2>
      <p>
        Create a <Link href="/">WebhookTrail endpoint</Link> and point the sender at it to capture a real delivery with its headers and
        exact body; the inspector shows when each request arrived. A WebhookTrail endpoint answers every request with the one response you
        set and cannot add a delay, so use it to see what the sender sends, not to simulate a slow receiver. To see your own receiver&apos;s
        speed and duplicate handling, <Link href="/tools/replay-webhook">replay the captured request</Link> to your verified staging
        receiver on the plans that include replay, and time the response on your side. The{" "}
        <Link href="/guides/test-webhook-retries-with-replay">replay guide</Link> covers sending it once or with retries.
      </p>
      <p>
        No receiver to point the sender at yet? <Link href="/tools/request-bin">Create a test URL (a request bin)</Link> and read what the sender
        delivers, or <Link href="/tools/send-test-webhook">create a test URL and send a test webhook</Link> to it yourself.
      </p>
      <p>
        Related: <Link href="/guides/why-webhook-sender-keeps-retrying">why a webhook sender keeps retrying</Link>,{" "}
        <Link href="/guides">all guides</Link> and <Link href="/tools">all webhook tools</Link>.
      </p>
    </GuideShell>
  );
}
