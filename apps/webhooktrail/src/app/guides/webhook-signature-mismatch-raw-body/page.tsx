import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "webhook-signature-mismatch-raw-body")!;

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
        <Link href="/tools/verify-webhook-signature">Debug webhook signature verification</Link> or{" "}
        <Link href="/tools/send-test-webhook">send a test webhook</Link> to capture the exact bytes and headers a delivery arrives with. Most
        providers that sign webhooks compute an HMAC over the raw request body (some include a timestamp or the URL too), so a check that
        &quot;never matches&quot; almost always has one of the causes below. The details differ per provider, so confirm the signed content
        in the provider&apos;s own documentation; this guide stays generic.
      </p>
      <p data-testid="guide-try-it">
        Try it now: create a free capture URL above (no account), then point your sender at it. Provider testers with the headers to look for:{" "}
        <Link href="/tools/stripe-webhook-tester">Stripe</Link>, <Link href="/tools/github-webhook-tester">GitHub</Link>,{" "}
        <Link href="/tools/shopify-webhook-tester">Shopify</Link> and <Link href="/tools/twilio-webhook-tester">Twilio</Link>.
      </p>

      <h2>1. The body was parsed before you hashed it</h2>
      <p>
        The signature covers the bytes that were sent. If a JSON or form parser ran first and you hash <code>JSON.stringify(parsed)</code> or
        a re-built string, whitespace, key order, number formatting and escaping can differ, and the hash changes. Read the raw body on the
        webhook route only (for example <code>express.raw</code> in Express or <code>await request.text()</code> in a Next.js route handler)
        and verify before parsing.
      </p>

      <h2>2. The wrong secret</h2>
      <ul>
        <li>Providers often have one secret per endpoint or per environment (test and live). Check you are using the one for this delivery.</li>
        <li>A stray space or newline in the environment variable, or an old value after a rotation, gives a different HMAC.</li>
        <li>Some secrets are used as given; others have a prefix or an encoding (for example base64) you must handle as the docs say.</li>
      </ul>

      <h2>3. The wrong output encoding or comparison</h2>
      <ul>
        <li>The header may carry hex or base64 of the digest. Compare like with like, and note any prefix such as an algorithm name.</li>
        <li>Compare the computed value with the header in constant time, and compare the same casing and length.</li>
      </ul>

      <h2>4. Something between the sender and your code changed the bytes</h2>
      <p>
        A proxy, gateway or framework that decompresses, trims, normalises line endings or re-encodes the body breaks the check even though
        your code is correct. Log the length of the body your handler sees and compare it with the captured request.
      </p>

      <h2>5. The signed content is more than the body</h2>
      <p>
        Some providers sign a timestamp plus the body, or the request URL plus parameters. If you hash only the body, it will not match.
        Provider-specific guides: <Link href="/guides/verify-stripe-webhook-signatures">Stripe</Link>,{" "}
        <Link href="/guides/verify-github-webhook-signatures">GitHub</Link>, <Link href="/guides/verify-shopify-webhook-signatures">Shopify</Link>{" "}
        and <Link href="/guides/verify-twilio-request-signatures">Twilio</Link>.
      </p>

      <h2>Find out which one it is</h2>
      <ol>
        <li>
          Create a <Link href="/">WebhookTrail endpoint</Link> (no account) and point the provider at its capture URL.
        </li>
        <li>Trigger a delivery and open it in the inspector. Reveal the signature header and switch the body to Raw, or Hex for exact bytes.</li>
        <li>
          Compute the HMAC over those exact bytes (plus whatever else the provider signs) with your secret. WebhookTrail does not verify
          signatures for you; this check is yours to run.
        </li>
        <li>If your result matches the header, the secret and algorithm are right and the bug is in the bytes your handler receives. If not, recheck the secret and encoding.</li>
      </ol>
    </GuideShell>
  );
}
