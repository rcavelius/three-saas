import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "handle-duplicate-webhook-events-idempotency")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "Find the unique id the sender puts on each event (in the body or a header) in a captured real delivery; do not guess it from documentation alone.",
  "Verify the signature, then record that id in a table with a unique constraint before doing any work.",
  "If the insert says the id already exists, return 2xx and skip the work: the event was handled or is being handled.",
  "Return 2xx quickly and run the real work from the stored event, so a slow handler does not trigger even more retries.",
  "Replay the same captured request to your staging receiver twice and confirm the work happened once.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        Most webhook senders deliver at least once, not exactly once, so your receiver can see the same event more than once. To see what
        a sender really sends, <Link href="/tools/request-bin">create a test URL (a request bin)</Link> and read the captured headers and
        body, then <Link href="/tools/replay-webhook">replay the captured webhook</Link> to your own receiver on the plans that include
        replay to check that a repeat does no harm. Check each sender&apos;s own documentation for its retry and duplicate behaviour; it
        differs per sender.
      </p>
      <h2>Steps</h2>
      <ol>
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <h2>Why the same event arrives twice</h2>
      <ul>
        <li>
          <strong>Retries after a slow or failed answer.</strong> If your handler times out or returns a non-2xx status, the sender
          usually sends the event again, even when your code had already done the work. See{" "}
          <Link href="/guides/why-webhook-sender-keeps-retrying">why a webhook sender keeps retrying</Link>.
        </li>
        <li>
          <strong>Concurrent deliveries.</strong> A retry can arrive while the first attempt is still running, so a check-then-insert
          in your code can let both through.
        </li>
        <li>
          <strong>Manual resends.</strong> Many dashboards let you resend an event by hand, which delivers the same event again.
        </li>
      </ul>
      <h2>Make the handler idempotent</h2>
      <p>
        Idempotent means that handling the same event twice has the same result as handling it once. The reliable way is to let the
        database decide: store the event id with a unique constraint and treat a conflict as &quot;already seen&quot;. Doing a
        separate read first and then a write leaves a gap that two concurrent deliveries can both fall into. Keep the stored id for
        longer than the sender keeps retrying.
      </p>
      <p>
        Also make the work itself safe where you can, for example by setting a record to a state rather than adding to it, because
        the same id is not always reused for a logically repeated change.
      </p>
      <h2>Check it with a captured request</h2>
      <p>
        Point the sender at a <Link href="/">WebhookTrail endpoint</Link> to capture a real event with its headers and exact body, and
        find the id field there. WebhookTrail records what arrives; it does not decide for you which field is the event id. Then{" "}
        <Link href="/tools/test-webhook-retries">create a test URL to test the sender&apos;s retries</Link> or{" "}
        <Link href="/tools/send-test-webhook">create a test URL and send a test webhook</Link> yourself. The{" "}
        <Link href="/guides/test-webhook-retries-with-replay">replay guide</Link> shows sending a captured request to a verified
        destination, once or several times, so you can watch your handler skip the repeat.
      </p>
      <p>
        Related: <Link href="/guides/webhook-timeout-respond-fast-process-later">respond fast, process later</Link>,{" "}
        <Link href="/guides">all guides</Link> and <Link href="/tools">all webhook tools</Link>.
      </p>
    </GuideShell>
  );
}
