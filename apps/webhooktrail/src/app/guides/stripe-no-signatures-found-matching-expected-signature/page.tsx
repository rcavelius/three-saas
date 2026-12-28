import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "stripe-no-signatures-found-matching-expected-signature")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

export default function Page() {
  return (
    <GuideShell guide={guide}>
      <p>
        <Link href="/tools/stripe-webhook-tester">Capture a Stripe webhook</Link> or <Link href="/tools/send-test-webhook">send a test webhook</Link>{" "}
        to see the exact bytes and headers your handler should be verifying.
      </p>
      <p>
        Stripe&apos;s libraries throw an error along the lines of &quot;No signatures found matching the expected signature for payload&quot;
        when the <code>Stripe-Signature</code> header does not match what they compute from your body and secret. This guide is based on
        Stripe&apos;s public webhook documentation. WebhookTrail is not an official Stripe integration. The error means one of three inputs is
        wrong: the secret, the body, or the timestamp. See{" "}
        <Link href="/guides/verify-stripe-webhook-signatures">how the Stripe signature is built</Link> for the algorithm itself.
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
      <h2>1. The body is not the raw body</h2>
      <p>
        This is the most common cause. The signature covers the exact bytes Stripe sent. If a JSON parser ran first and you pass the parsed
        object, or a re-serialized string, to the verification function, it cannot match. Pass the raw string or buffer for this route only
        (in Express, <code>express.raw({`{ type: "application/json" }`})</code> on the webhook route; in a Next.js route handler,{" "}
        <code>await request.text()</code>). Also check proxies and frameworks that decompress, trim or re-encode the body.
      </p>

      <h2>2. The wrong signing secret</h2>
      <ul>
        <li>Each webhook endpoint registered in Stripe has its own <code>whsec_…</code> secret. Do not reuse one endpoint&apos;s secret for another.</li>
        <li>Test mode and live mode have separate endpoints and separate secrets.</li>
        <li>
          If you forward events with the Stripe CLI (<code>stripe listen</code>), the CLI prints its own signing secret for that session. Use it
          while forwarding, and the dashboard endpoint&apos;s secret for real deliveries.
        </li>
        <li>Check for a stray space or newline in the environment variable, and that you deployed the new value after rotating it.</li>
      </ul>

      <h2>3. The timestamp is outside the tolerance</h2>
      <p>
        The header carries a timestamp, <code>t=…</code>, and the libraries reject deliveries whose timestamp is too far from now (Stripe&apos;s
        docs describe a default tolerance of five minutes). A request you captured and replay hours later will fail this check on purpose.
        Server clocks that drift can cause it too.
      </p>

      <h2>Find out which one it is</h2>
      <ol>
        <li>
          Create a <Link href="/">WebhookTrail endpoint</Link> (no account) and add its capture URL as a webhook endpoint in a Stripe test-mode
          account.
        </li>
        <li>Trigger an event and open it in the inspector. The Raw and Hex views show the exact body bytes Stripe sent.</li>
        <li>
          Compute the HMAC over <code>t + "." + body</code> yourself with the secret of that endpoint. If your result matches a <code>v1</code>{" "}
          value, the bytes and secret are right and the bug is in what your handler receives. If it does not, check the secret first.
        </li>
        <li>Log the length of the body your handler sees and compare it with the captured request. A different length means a middleware changed it.</li>
      </ol>
      <p>
        Related: <Link href="/tools/stripe-webhook-tester">the Stripe webhook tester</Link> (what it can and cannot do),{" "}
        <Link href="/guides/verify-stripe-webhook-signatures">verify Stripe webhook signatures</Link> and <Link href="/guides">all guides</Link>.
      </p>
    </GuideShell>
  );
}
