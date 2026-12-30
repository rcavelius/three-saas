export interface Guide {
  slug: string;
  title: string;
  description: string;
  updated: string;
}

export const GUIDES: Guide[] = [
  {
    slug: "verify-stripe-webhook-signatures",
    title: "Verify Stripe webhook signatures (and why the raw body matters)",
    description: "How the Stripe-Signature header is built, how to check it with the raw request body, and how to debug failures by capturing the exact bytes.",
    updated: "2026-11-11",
  },
  {
    slug: "verify-github-webhook-signatures",
    title: "Verify GitHub webhook signatures with X-Hub-Signature-256",
    description: "Compute the HMAC-SHA256 of the raw payload with your webhook secret, compare in constant time, and inspect real deliveries.",
    updated: "2026-11-11",
  },
  {
    slug: "test-webhook-retries-with-replay",
    title: "Test your webhook receiver's retries and idempotency with replay",
    description: "Capture a real webhook, verify your staging receiver, then replay it once or with retries to check idempotency and error handling.",
    updated: "2026-11-11",
  },
  {
    slug: "verify-slack-request-signatures",
    title: "Verify Slack request signatures (X-Slack-Signature and the timestamp)",
    description: "How Slack signs Events API and slash command requests with a v0 HMAC-SHA256 over the timestamp and raw body, and how to debug mismatches by capturing a real request.",
    updated: "2026-11-23",
  },
  {
    slug: "verify-twilio-request-signatures",
    title: "Verify Twilio request signatures (X-Twilio-Signature)",
    description: "How Twilio signs form-encoded webhook requests with an HMAC-SHA1 of the URL and sorted parameters, and how to debug mismatches by capturing a real request.",
    updated: "2026-11-25",
  },
  {
    slug: "verify-sendgrid-event-webhook-signatures",
    title: "Verify SendGrid Event Webhook signatures (ECDSA and the raw body)",
    description: "How SendGrid signs Event Webhook batches with an ECDSA signature over the timestamp and raw body, and how to debug mismatches by capturing a real request.",
    updated: "2026-11-26",
  },
  {
    slug: "verify-mailgun-webhook-signatures",
    title: "Verify Mailgun webhook signatures (timestamp, token and signature)",
    description: "How Mailgun signs webhooks with an HMAC-SHA256 of the timestamp and token from the JSON body, and how to debug mismatches by capturing a real request.",
    updated: "2026-11-27",
  },
  {
    slug: "verify-shopify-webhook-signatures",
    title: "Verify Shopify webhook signatures (X-Shopify-Hmac-Sha256)",
    description: "How Shopify signs webhooks with a base64 HMAC-SHA256 of the raw body, and how to debug mismatches by capturing a real request.",
    updated: "2026-11-28",
  },
  {
    slug: "verify-gitlab-webhook-secret-token",
    title: "Verify the GitLab webhook secret token (X-Gitlab-Token)",
    description: "How GitLab sends your secret token back in the X-Gitlab-Token header, how to check it safely, and why the check fails, using a captured real request.",
    updated: "2026-11-29",
  },
  {
    slug: "verify-bitbucket-webhook-signatures",
    title: "Verify Bitbucket webhook signatures (X-Hub-Signature and the raw body)",
    description: "How Bitbucket Cloud can sign webhook requests with an HMAC of the raw body using your secret, and how to debug mismatches by capturing a real request.",
    updated: "2026-11-30",
  },
  {
    slug: "why-webhook-sender-keeps-retrying",
    title: "Why does a webhook sender keep retrying? Status codes, timeouts and duplicates",
    description: "The usual reasons a sender resends a webhook (non-2xx, slow answers, redirects), and how to reproduce the retries on purpose with a capture URL that answers 500.",
    updated: "2026-12-01",
  },
  {
    slug: "verify-calendly-webhook-signatures",
    title: "Verify Calendly webhook signatures (Calendly-Webhook-Signature)",
    description: "How Calendly signs webhook requests with an HMAC-SHA256 of the timestamp and raw body using your signing key, and how to debug mismatches by capturing a real request.",
    updated: "2026-12-02",
  },
  {
    slug: "verify-hubspot-webhook-signatures",
    title: "Verify HubSpot webhook signatures (X-HubSpot-Signature-v3)",
    description: "How HubSpot signs webhook requests with an HMAC-SHA256 of the method, URI, raw body and timestamp using your app's client secret, and how to debug mismatches by capturing a real request.",
    updated: "2026-12-03",
  },
  {
    slug: "verify-linear-webhook-signatures",
    title: "Verify Linear webhook signatures (Linear-Signature and the timestamp)",
    description: "How Linear signs webhook deliveries with an HMAC-SHA256 of the raw body using your webhook's signing secret, and how to debug mismatches by capturing a real request.",
    updated: "2026-12-04",
  },
  {
    slug: "verify-intercom-webhook-signatures",
    title: "Verify Intercom webhook signatures (X-Hub-Signature and the raw body)",
    description: "How Intercom signs webhook notifications with an HMAC of the raw body using your app's client secret, and how to debug mismatches by capturing a real request.",
    updated: "2026-12-05",
  },
  {
    slug: "stripe-no-signatures-found-matching-expected-signature",
    title: "Stripe webhook error: No signatures found matching the expected signature",
    description: "The three usual causes of Stripe's signature verification error (parsed body, wrong signing secret, timestamp outside tolerance) and how to tell which one with a captured real request.",
    updated: "2026-12-07",
  },
  {
    slug: "webhook-signature-mismatch-raw-body",
    title: "Webhook signature does not match? Check the raw body, encoding and secret",
    description: "The usual reasons an HMAC webhook signature check fails (parsed body, wrong secret, wrong encoding, proxies changing bytes) and how to tell which with a captured real request.",
    updated: "2026-12-08",
  },
  {
    slug: "verify-typeform-webhook-signatures",
    title: "Verify Typeform webhook signatures (Typeform-Signature and the raw body)",
    description: "How Typeform signs webhook requests with a base64 HMAC-SHA256 of the raw body using your secret, and how to debug mismatches by capturing a real request.",
    updated: "2026-12-10",
  },
  {
    slug: "webhook-timeout-respond-fast-process-later",
    title: "Webhook timeouts: respond with 2xx fast and process the event later",
    description: "Why a webhook handler that works can still time out, how to acknowledge first and process in the background, and how to check it with a captured request and replay.",
    updated: "2026-12-13",
  },
  {
    slug: "paypal-webhook-signature-verification-failed",
    title: "PayPal webhook signature verification failed? Check the webhook ID, headers and raw body",
    description: "The usual reasons PayPal webhook verification fails (wrong webhook ID, changed body, missing headers, sandbox vs live) and how to tell which with a captured real event.",
    updated: "2026-12-16",
  },
  {
    slug: "verify-woocommerce-webhook-signatures",
    title: "Verify WooCommerce webhook signatures (X-WC-Webhook-Signature and the raw body)",
    description: "How WooCommerce can sign webhook deliveries with a base64 HMAC-SHA256 of the raw body using your webhook secret, and how to debug mismatches by capturing a real delivery.",
    updated: "2026-12-18",
  },
  {
    slug: "handle-duplicate-webhook-events-idempotency",
    title: "Handle duplicate webhook events: make your receiver idempotent",
    description: "Why the same webhook can arrive twice, how to dedupe by event id with a unique constraint, and how to check it by replaying a captured request.",
    updated: "2026-12-20",
  },
  {
    slug: "test-webhooks-locally-without-a-tunnel",
    title: "Test webhooks locally without a tunnel: capture once, re-send with curl",
    description: "Capture a real webhook on a public test URL, then re-send the exact request to your localhost server with curl as often as you need.",
    updated: "2026-12-21",
  },
  {
    slug: "verify-lemon-squeezy-webhook-signatures",
    title: "Verify Lemon Squeezy webhook signatures (X-Signature and the raw body)",
    description: "How Lemon Squeezy signs webhook requests with a hex HMAC-SHA256 of the raw body using your signing secret, and how to debug mismatches by capturing a real request.",
    updated: "2026-12-30",
  },
];
