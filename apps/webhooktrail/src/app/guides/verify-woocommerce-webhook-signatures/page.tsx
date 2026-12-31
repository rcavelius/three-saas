import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "verify-woocommerce-webhook-signatures")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "Capture one real WooCommerce delivery and open it in the inspector.",
  "Read the signature header and the raw body exactly as received.",
  "Compute a base64 HMAC-SHA256 of the raw body with the secret set on that webhook and compare it with the header in constant time.",
  "If it differs, check the body bytes, the secret and the encoding, one at a time.",
  "Replay the captured delivery to your staging receiver after each fix.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        To debug a WooCommerce signature check, first <Link href="/tools/woocommerce-webhook-tester">create a test URL to capture a real WooCommerce delivery</Link>{" "}
        and read what arrived, then <Link href="/tools/replay-webhook">create a test URL to replay the delivery</Link> to your receiver while
        you fix it. This guide follows WooCommerce&apos;s public webhook documentation; WebhookTrail is not a WooCommerce integration and
        does not verify the signature for you. Check WooCommerce&apos;s own docs for the current details.
      </p>
      <p data-testid="guide-first-screen-links">
        No receiver yet? <Link href="/tools/request-bin">Create a free test URL (request bin)</Link>, no account, then point WooCommerce at it. Or open the{" "}
        <Link href="/tools/woocommerce-webhook-tester">WooCommerce webhook tester</Link> for a ready-made walkthrough.
      </p>
      <h2>Steps</h2>
      <ol>
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <h2>How the check works</h2>
      <p>
        Per WooCommerce&apos;s documentation, each webhook has a secret, and the delivery carries a signature header (
        <code>X-WC-Webhook-Signature</code>) holding a base64-encoded HMAC-SHA256 of the request body made with that secret. Your handler
        recomputes the HMAC over the raw body and compares the two values in constant time.
      </p>
      <h2>The usual reasons it does not match</h2>
      <ul>
        <li>
          <strong>The body was parsed first.</strong> Re-serialising parsed JSON can change spacing, key order or escaping. Hash the raw bytes.
        </li>
        <li>
          <strong>Wrong secret.</strong> The secret belongs to one webhook in the store. A different webhook, or a staging store&apos;s
          secret used against production, will not match.
        </li>
        <li>
          <strong>Wrong encoding.</strong> The header is base64, not hex. Compare like with like.
        </li>
        <li>
          <strong>A proxy or plugin changed the body</strong> between WooCommerce and your handler.
        </li>
      </ul>
      <h2>See what WooCommerce really sent</h2>
      <p>
        Create a <Link href="/">WebhookTrail endpoint</Link>, paste its capture URL as the delivery URL of a WooCommerce webhook on a
        staging store and trigger an order event. The inspector shows all headers (signature-like headers are masked until you reveal
        them) and the raw body unchanged on the Raw tab, so you can compare it byte for byte with what your handler hashes.
      </p>
      <p>
        On plans that include replay, <Link href="/guides/test-webhook-retries-with-replay">replay the captured delivery</Link> to your
        verified staging receiver after each change instead of placing a new order every time.
      </p>
      <p>
        Want to see the request first? <Link href="/tools/request-bin">Create a test URL (a request bin)</Link> or{" "}
        <Link href="/tools/send-test-webhook">create a test URL and send a test webhook</Link> to it yourself.
      </p>
      <p>
        More on what a capture URL can and cannot do for WooCommerce: <Link href="/tools/woocommerce-webhook-tester">the WooCommerce webhook tester</Link>.
      </p>
      <p>
        Related: <Link href="/guides/webhook-signature-mismatch-raw-body">webhook signature mismatch and the raw body</Link>,{" "}
        <Link href="/guides/verify-lemon-squeezy-webhook-signatures">Lemon Squeezy signatures</Link>,{" "}
        <Link href="/guides">all guides</Link> and <Link href="/tools">all webhook tools</Link>.
      </p>
    </GuideShell>
  );
}
