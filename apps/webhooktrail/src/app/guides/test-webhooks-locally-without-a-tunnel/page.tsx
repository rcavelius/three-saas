import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "test-webhooks-locally-without-a-tunnel")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "Create a test URL and point the sender (or a test event from its dashboard) at it, so a real delivery is captured.",
  "Open the captured request in the inspector and read the method, headers and exact body.",
  "Use the copy-as-curl action on that request, then change the URL in the command to your local server, for example http://localhost:3000/webhooks.",
  "Run the command as often as you like while you change your handler. No public URL for your machine is needed.",
  "Secret values (such as signature headers) are masked in the copied command by default, so for signature checks send the real header value yourself or sign your own test body with your test secret.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        A webhook sender cannot reach <code>localhost</code>, which is why people reach for a tunnel. You often do not need one. Instead,{" "}
        <Link href="/tools/request-bin">create a test URL (a request bin)</Link> so the sender delivers one real event to a public
        address, then re-send that captured request to your local server yourself. Once your local handler works, you can{" "}
        <Link href="/tools/replay-webhook">replay the captured webhook</Link> to your staging receiver on the plans that include replay.
      </p>
      <p>
        Testing a specific sender? Start from its tester page: <Link href="/tools/stripe-webhook-tester">Stripe</Link>,{" "}
        <Link href="/tools/github-webhook-tester">GitHub</Link>, <Link href="/tools/shopify-webhook-tester">Shopify</Link>,{" "}
        <Link href="/tools/slack-webhook-tester">Slack</Link>, <Link href="/tools/twilio-webhook-tester">Twilio</Link> or{" "}
        <Link href="/tools/paypal-webhook-tester">PayPal</Link>.
      </p>
      <h2>Steps</h2>
      <ol>
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <h2>Why capture first</h2>
      <p>
        Hand-written test payloads drift from what senders really send: extra headers, a different content type, a larger body, fields
        you did not expect. A captured request keeps the exact method, headers and body, so your local run sees the real shape. Check
        the sender&apos;s own documentation for which events and headers it uses.
      </p>
      <h2>Re-send the captured request to localhost</h2>
      <p>
        The inspector can copy a captured request as a curl command that targets the capture URL. Edit only the URL so it points at your
        local route and keep the headers and body as they are. Because the command is plain curl, it works with any local stack and any
        language.
      </p>
      <pre>{`curl -X POST 'http://localhost:3000/webhooks' \\
  -H 'Content-Type: application/json' \\
  --data-binary '{"event":"ping","ok":true}'`}</pre>
      <h2>Signature checks while testing</h2>
      <p>
        Most senders sign the raw body, so any change to the body bytes breaks the check. The copied command masks secret header values
        by default, so a masked signature will not verify. Either copy the real value from the inspector yourself, or compute a
        signature over your test body with your own test secret and send that. For the details of a given sender, see{" "}
        <Link href="/guides/webhook-signature-mismatch-raw-body">why a signature does not match the raw body</Link>.
      </p>
      <h2>When you still want the sender to reach you</h2>
      <p>
        If you need the sender to call you live, for example to test its retry behaviour, a public address is required. You can{" "}
        <Link href="/tools/send-test-webhook">create a test URL and send a test webhook</Link> to it first, and read{" "}
        <Link href="/guides/test-webhook-retries-with-replay">the replay guide</Link> for sending a captured request to a verified
        destination.
      </p>
      <p>
        Related: <Link href="/guides/handle-duplicate-webhook-events-idempotency">handle duplicate events</Link>,{" "}
        <Link href="/guides">all guides</Link> and <Link href="/tools">all webhook tools</Link>.
      </p>
    </GuideShell>
  );
}
