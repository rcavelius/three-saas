import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "why-webhook-sender-keeps-retrying")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "Look at what your receiver actually answered for the first attempt: status code and how long it took.",
  "Make sure it answers with a 2xx status quickly, and does the slow work after responding.",
  "Reproduce the failure on purpose with a capture URL that answers 500, and compare the timing of each retry.",
  "Make the handler idempotent, so a retry of an event you already processed does nothing twice.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        <Link href="/tools/test-webhook-retries">Test webhook retries</Link> or{" "}
        <Link href="/tools/send-test-webhook">send a test webhook</Link> first to see real attempts. Most webhook senders treat anything other
        than a quick 2xx as a failed delivery and try again later; the exact rules differ per sender, so check the sender&apos;s own
        documentation for its schedule and limits.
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
      <h2>Common reasons a sender keeps retrying</h2>
      <ul>
        <li>
          <strong>Non-2xx answer.</strong> A 500 from an unhandled error, a 401 from a failed signature check, or a 404 from a wrong route all
          look like failure to the sender.
        </li>
        <li>
          <strong>Too slow.</strong> If your handler does the heavy work before answering, the sender may give up waiting and count it as a
          failure even though your code finished. Acknowledge first, process after.
        </li>
        <li>
          <strong>Redirects.</strong> An http-to-https or trailing-slash redirect can be treated as a failure by some senders; configure the
          final URL.
        </li>
        <li>
          <strong>Duplicates after success.</strong> Senders can deliver the same event more than once, so a retry is not always a sign your
          code failed. Store the event id and skip ones you have seen.
        </li>
      </ul>
      <h2>Reproduce it with a capture URL</h2>
      <p>
        Create a <Link href="/">WebhookTrail endpoint</Link>, set a custom response of 500 or 503 in the endpoint settings (see{" "}
        <Link href="/tools/mock-webhook-response">mock a webhook response</Link>), and point the sender at the capture URL. Each attempt is
        captured as its own request with its own time received and headers, so you can read the retry spacing and any attempt counter or
        delivery id the sender includes. Set the response back to 200 to see the sender stop. An endpoint answers every request with the one
        response you set; it cannot add a delay.
      </p>
      <p>
        To test your own receiver for duplicates, capture a real event and replay it to your verified receiver once or with retries; the{" "}
        <Link href="/guides/test-webhook-retries-with-replay">replay guide</Link> walks through it.
      </p>
      <p>
        Related: <Link href="/tools/webhook-not-received">webhook not received</Link>, <Link href="/guides">all guides</Link> and{" "}
        <Link href="/tools">all webhook tools</Link>.
      </p>
    </GuideShell>
  );
}
