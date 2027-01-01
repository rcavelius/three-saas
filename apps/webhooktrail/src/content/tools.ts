import { CATALOG, FREE_PLAN, formatBytesShort, formatCount, formatHours, limits, planLimitsFor, priceLabel } from "@/lib/plans";
import { CAPTURE_METHODS, RESPONSE_CONTENT_TYPES } from "@/lib/types";

/**
 * One landing page per search people type ("webhook tester", "stripe webhook tester", "replay webhook"),
 * each answered by the real product: the page carries the real "Create endpoint" button. Every plan
 * number below is rendered from WEBHOOKTRAIL_CATALOG (via @/lib/plans), never typed by hand, and every
 * feature named is pinned to the code by tools.test.ts.
 */

/** Which part of WebhookTrail does the job. `replay` is gated by the catalog feature of the same name. */
export type ToolFeature = "capture" | "inspector" | "customResponses" | "replay" | "testPayloads";

export interface ToolPage {
  slug: string;
  /** <title> and search snippet: the phrase people type. */
  title: string;
  h1: string;
  description: string;
  intro: string;
  feature: ToolFeature;
  /** The feature as named in the app, shown on the page. */
  featureName: string;
  howTo: string[];
  faq: { q: string; a: string }[];
  /** Optional abbreviated example of the provider's event body (shape from its public docs; placeholder values only). */
  samplePayload?: { caption: string; body: string };
  /** Optional short "send your first test event" steps shown at the top of the page (copy and links only). */
  firstSteps?: string[];
  /** Existing guides, help articles and docs sections that go deeper. */
  links: { href: string; label: string }[];
}

const plans = CATALOG.plans.map((p) => ({ def: p, lim: planLimitsFor(p.id) }));
const free = planLimitsFor(FREE_PLAN.id);
const paid = plans.filter((p) => p.def.priceMonthlyCents > 0).sort((a, b) => a.def.priceMonthlyCents - b.def.priceMonthlyCents);

const joinAnd = (xs: string[]) => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const days = (n: number) => (n === 1 ? "1 day" : `${n} days`);

/** Plans that include replay, from the catalog feature flag. */
export const REPLAY_PLANS = plans.filter((p) => p.def.features.replay);
export const replayPlanNames = joinAnd(REPLAY_PLANS.map((p) => p.def.name));
const replayFrom = REPLAY_PLANS.slice().sort((a, b) => a.def.priceMonthlyCents - b.def.priceMonthlyCents)[0];
export const replayFromPrice = replayFrom ? `${priceLabel(replayFrom.def)}/month` : "";

/** The one-time pass that includes replay (catalog pass "week"), e.g. "the 7-day pass ($5 once, no subscription)". */
const replayPass = (CATALOG.passes ?? []).find((p) => p.features.replay);
const replayPassPrice = replayPass ? `$${(replayPass.priceCents / 100).toFixed(replayPass.priceCents % 100 === 0 ? 0 : 2)}` : "";
export const replayPassNote = replayPass ? `the ${replayPass.name} (${replayPassPrice} once, no subscription)` : "";

/** What the one-time pass adds over the free endpoint, from the catalog numbers (shown on provider tester pages). */
export const passAddsNote = replayPass
  ? `Free is enough to capture and read requests. The ${replayPass.name} (${replayPassPrice} once, no subscription) adds replay to a verified destination, ` +
    `up to ${formatCount(replayPass.limits.endpoints ?? 0)} endpoints instead of ${formatCount(free.endpoints)}, ` +
    `${formatCount(replayPass.limits.requestsStored ?? 0)} stored requests per endpoint instead of ${formatCount(free.requestsStored)}, ` +
    `and ${days(Math.round(replayPass.limits.historyDays ?? 0))} of history instead of ${days(free.historyDays)}, for ${days(Math.round(replayPass.durationHours / 24))}.`
  : "";

/** Free plan in one sentence (anonymous endpoints get the Free plan too). */
export const freePlanFacts =
  `The Free plan needs no account: up to ${formatCount(free.endpoints)} endpoints, ${formatCount(free.requestsPerMonth)} captured requests a month, ` +
  `the newest ${formatCount(free.requestsStored)} requests kept per endpoint for ${days(free.historyDays)}, and endpoints that expire ` +
  `${formatHours(free.endpointTtlHours ?? 24)} after creation (you can extend one to at most ${formatHours(limits.freeMaxLifetimeHours)}).`;

/** Paid plans in one sentence. */
export const paidPlanFacts = paid
  .map(
    (p) =>
      `${p.def.name} (${priceLabel(p.def)}/month): ${formatCount(p.lim.endpoints)} endpoints that do not expire, ${formatCount(p.lim.requestsPerMonth)} requests a month, ` +
      `${formatCount(p.lim.requestsStored)} kept per endpoint for ${days(p.lim.historyDays)}, bodies up to ${formatBytesShort(p.lim.maxBodyBytes)}`,
  )
  .join("; ")
  .concat(".");

const methods = joinAnd([...CAPTURE_METHODS]);
const responseTypes = joinAnd(RESPONSE_CONTENT_TYPES.map((t) => `\`${t}\``)).replace(/`/g, "");

const GUIDE_STRIPE_ERROR = { href: "/guides/stripe-no-signatures-found-matching-expected-signature", label: "Guide: Stripe 'No signatures found matching' error" };
const GUIDE_STRIPE = { href: "/guides/verify-stripe-webhook-signatures", label: "Guide: verify Stripe webhook signatures" };
const GUIDE_GITHUB = { href: "/guides/verify-github-webhook-signatures", label: "Guide: verify GitHub webhook signatures" };
const GUIDE_SLACK = { href: "/guides/verify-slack-request-signatures", label: "Guide: verify Slack request signatures" };
const GUIDE_TWILIO = { href: "/guides/verify-twilio-request-signatures", label: "Guide: verify Twilio request signatures" };
const GUIDE_SENDGRID = { href: "/guides/verify-sendgrid-event-webhook-signatures", label: "Guide: verify SendGrid Event Webhook signatures" };
const GUIDE_MAILGUN = { href: "/guides/verify-mailgun-webhook-signatures", label: "Guide: verify Mailgun webhook signatures" };
const GUIDE_SHOPIFY = { href: "/guides/verify-shopify-webhook-signatures", label: "Guide: verify Shopify webhook signatures" };
const GUIDE_GITLAB = { href: "/guides/verify-gitlab-webhook-secret-token", label: "Guide: verify the GitLab webhook secret token" };
const GUIDE_BITBUCKET = { href: "/guides/verify-bitbucket-webhook-signatures", label: "Guide: verify Bitbucket webhook signatures" };
const GUIDE_CALENDLY = { href: "/guides/verify-calendly-webhook-signatures", label: "Guide: verify Calendly webhook signatures" };
const GUIDE_HUBSPOT = { href: "/guides/verify-hubspot-webhook-signatures", label: "Guide: verify HubSpot webhook signatures" };
const GUIDE_INTERCOM = { href: "/guides/verify-intercom-webhook-signatures", label: "Guide: verify Intercom webhook signatures" };
const GUIDE_TYPEFORM = { href: "/guides/verify-typeform-webhook-signatures", label: "Guide: verify Typeform webhook signatures" };
const GUIDE_LINEAR = { href: "/guides/verify-linear-webhook-signatures", label: "Guide: verify Linear webhook signatures" };
const GUIDE_SIG_MISMATCH = { href: "/guides/webhook-signature-mismatch-raw-body", label: "Guide: webhook signature does not match" };
const GUIDE_REPLAY = { href: "/guides/test-webhook-retries-with-replay", label: "Guide: test retries and idempotency with replay" };
const GUIDE_TIMEOUT = { href: "/guides/webhook-timeout-respond-fast-process-later", label: "Guide: webhook timeouts, respond fast and process later" };
const GUIDE_RETRYING = { href: "/guides/why-webhook-sender-keeps-retrying", label: "Guide: why a webhook sender keeps retrying" };
const HELP_START = { href: "/help/getting-started", label: "Help: getting started" };
const HELP_REPLAY = { href: "/help/replay-and-destinations", label: "Help: replay requests to verified destinations" };
const HELP_MASKING = { href: "/help/inspecting-requests-and-masking", label: "Help: inspecting requests and masked secrets" };
const DOCS_CUSTOM = { href: "/docs#custom", label: "Docs: custom responses" };
const DOCS_CAPTURE = { href: "/docs#capture-url", label: "Docs: the capture URL" };
const DOCS_API = { href: "/docs#api", label: "Docs: inspection API" };

const FAQ_NO_SIGNATURE_CHECK =
  "No. WebhookTrail records the request exactly as it arrived and does not check signatures for you. It shows the signature header and the raw body, which is what you need to compute and compare the signature in your own code.";

export const TOOLS: ToolPage[] = [
  {
    slug: "webhook-not-received",
    title: "Webhook not arriving? Check if the sender sends it at all",
    h1: "Webhook not received? Find out if the sender sends it",
    description:
      "When a webhook never reaches your server, point the sender at a WebhookTrail URL first: if the request shows up there, the problem is on your side of the network.",
    intro:
      "A webhook that never arrives is either not being sent or not reaching your server. Point the sender at a capture URL: if the request shows up in the inspector, the sender works and you can look at your own endpoint, firewall or URL.",
    feature: "capture",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "Replace your server's URL in the sender's webhook settings with the capture URL, then trigger the event again.",
      "If the request appears in the inspector, the sender is working: compare its method, path and headers with what your server expects. If nothing appears, check the sender's own delivery log and the event or URL it is subscribed to.",
    ],
    faq: [
      {
        q: "What does it mean if the request shows up in WebhookTrail?",
        a: "The sender is delivering to a public URL. The problem is then between the sender and your server, for example the URL, a firewall, a redirect or how your server answers.",
      },
      {
        q: "What if nothing shows up?",
        a: "The sender is probably not sending it. Check that the event is enabled, the URL is saved and https, and the sender's own delivery or event log, if it has one.",
      },
      {
        q: "Can I see requests that failed on my server?",
        a: "Only requests sent to the capture URL are recorded. Point the sender at the capture URL to record them, then compare with what your server logs.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_TIMEOUT, HELP_START, DOCS_CAPTURE],
  },
  {
    slug: "webhook-tester",
    title: "Webhook tester: free URL to capture and inspect webhooks",
    h1: "Webhook tester",
    description:
      "Get a webhook URL in one click and watch every request arrive in a live console: headers, query and body as a JSON tree. Free, no account needed.",
    intro:
      "Point any service at a WebhookTrail URL and see exactly what it sends. Each request appears in the console within a couple of seconds, with every header, the query string and the body.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint. You get a capture URL like https://webhooktrail.com/h/<slug>.",
      "Paste the URL into the webhook settings of the service you are testing, or send a request with curl.",
      "Watch the request appear in the inspector. Open it to see headers, query and the body as a JSON tree, form fields, raw text or hex.",
    ],
    faq: [
      { q: "Do I need an account?", a: freePlanFacts },
      {
        q: "Which HTTP methods are captured?",
        a: `${methods}. Any sub-path after the slug and the query string are stored too. Other methods get 405.`,
      },
      {
        q: "What does the URL answer?",
        a: `By default 200 with {"ok":true,"id":"<request id>"}. You can set your own status code and a ${responseTypes} body in the endpoint settings.`,
      },
      {
        q: "How does the console update?",
        a: "It polls every 2 seconds while the tab is visible, so new requests show up without reloading. Hidden tabs stop polling and catch up when you return.",
      },
    ],
    links: [HELP_START, DOCS_CAPTURE, HELP_MASKING],
  },
  {
    slug: "request-bin",
    title: "Free request bin online: capture and inspect HTTP requests",
    h1: "Request bin: capture and inspect HTTP requests",
    description:
      "A free online request bin, no account needed: create a URL, send GET, POST, PUT, PATCH or DELETE to it and read the headers, query and body. Copy any request as cURL.",
    intro:
      "Need to see what a client, script or browser actually sends? Create a bin, send requests to it, and read them back exactly as they arrived, then copy any of them as a cURL command to send again from your terminal.",
    feature: "capture",
    featureName: "Capture URL",
    howTo: [
      "Click Create endpoint to get a capture URL.",
      "Send requests to it from your app, script, browser or curl. Add any sub-path or query string you like.",
      "Open a request in the inspector to read it, or use Copy as cURL to reproduce it.",
    ],
    faq: [
      {
        q: "Can I call it from a web page (CORS)?",
        a: "Yes. Capture responses send Access-Control-Allow-Origin: * (without credentials), and OPTIONS preflights are captured too, so you can see them.",
      },
      {
        q: "What exactly is stored?",
        a: "Method, path, query, headers, the body up to your plan's stored size, the full body size, content type, the sender's IP address and the time received. WebhookTrail's own cookies are removed from stored headers.",
      },
      {
        q: "Can I read requests from a script?",
        a: "Yes, through the inspection API, scoped to your workspace or, for an endpoint created without an account, to your browser's owner cookie.",
      },
      {
        q: "What happens after I create the endpoint?",
        a: `You get a capture URL straight away, with no account. Send a request to it and the request appears in the inspector with its method, path, query, headers and body, and you can copy it as cURL. ${freePlanFacts}`,
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [DOCS_CAPTURE, DOCS_API, HELP_START, { href: "/tools/send-test-webhook", label: "Tool: send a test payload to your own URL" }, { href: "/tools/webhook-catcher", label: "Tool: webhook catcher" }, { href: "/tools/replay-webhook", label: "Tool: replay a captured request" }, { href: "/tools/mollie-webhook-tester", label: "Tool: Mollie webhook tester" }, { href: "/tools/square-webhook-tester", label: "Tool: Square webhook tester" }],
  },
  {
    slug: "stripe-webhook-tester",
    title: "Stripe webhook tester: inspect Stripe events and signatures",
    h1: "Stripe webhook tester",
    description:
      "Send Stripe webhook events to a WebhookTrail URL and inspect the exact payload, the Stripe-Signature header and the raw body your signature check needs.",
    intro:
      "Add a WebhookTrail capture URL as a webhook endpoint in Stripe and see each event exactly as Stripe sends it: the JSON body, the Stripe-Signature header and the raw bytes, which is what signature verification depends on.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In your Stripe Dashboard's webhook settings, add an endpoint with that URL and choose the events you want, then trigger one.",
      "Open the event in the inspector. The Stripe-Signature header is masked until you reveal it; the Raw tab shows the body bytes as received.",
    ],
    faq: [
      { q: "Does WebhookTrail verify the Stripe signature?", a: FAQ_NO_SIGNATURE_CHECK },
      {
        q: "Can I resend a Stripe event to my own server?",
        a: `Yes, with replay on the ${replayPlanNames} plans (from ${replayFromPrice}), to a destination you have verified. The Stripe-Signature header is sent, but its signed timestamp is old, so Stripe's libraries will usually reject it: use replay to test your handling logic, and fresh events to test signature checks.`,
      },
      {
        q: "Does it work with Stripe test mode?",
        a: "Yes. WebhookTrail records whatever is sent to the URL; it does not talk to Stripe and needs no Stripe keys.",
      },
    ],
    links: [GUIDE_STRIPE, GUIDE_STRIPE_ERROR, HELP_MASKING, GUIDE_REPLAY],
  },
  {
    slug: "github-webhook-tester",
    title: "GitHub webhook tester: inspect payloads and X-Hub-Signature-256",
    h1: "GitHub webhook tester",
    description:
      "Use a WebhookTrail URL as a GitHub webhook payload URL and inspect each delivery: event headers, X-Hub-Signature-256 and the JSON or form payload.",
    intro:
      "Add a WebhookTrail URL as the payload URL of a GitHub webhook and see every delivery: the X-GitHub-Event and X-GitHub-Delivery headers, the signature header and the full payload, as JSON or decoded form fields.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In your repository or organization settings, add a webhook with that URL as the payload URL and pick the events.",
      "Trigger an event (GitHub also sends a ping when you create the webhook) and open the delivery in the inspector.",
    ],
    faq: [
      {
        q: "Which content type should I choose?",
        a: "Either works. application/json shows as a JSON tree; application/x-www-form-urlencoded is decoded into form fields, with the JSON inside the payload field.",
      },
      { q: "Does WebhookTrail check X-Hub-Signature-256?", a: FAQ_NO_SIGNATURE_CHECK },
      {
        q: "Is my webhook secret exposed?",
        a: "The secret itself is never sent by GitHub; only the HMAC in X-Hub-Signature-256 is. That header is masked in the inspector until you reveal it.",
      },
    ],
    links: [GUIDE_GITHUB, HELP_MASKING, HELP_START],
  },
  {
    slug: "shopify-webhook-tester",
    title: "Shopify webhook tester: see exactly what Shopify sends",
    h1: "Shopify webhook tester",
    description:
      "Point a Shopify webhook at a WebhookTrail URL and inspect each notification: the topic and HMAC headers and the full JSON body, live in your browser.",
    intro:
      "Shopify webhooks are plain HTTPS POST requests, so WebhookTrail captures them like any other: you see the X-Shopify-Topic and X-Shopify-Hmac-Sha256 headers and the full JSON body of each notification.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "Use it as the webhook URL in your store's or app's webhook settings, with the JSON format.",
      "Send a test notification or trigger the event, then open the request in the inspector.",
    ],
    faq: [
      {
        q: "Is there anything Shopify-specific in WebhookTrail?",
        a: "No. WebhookTrail treats Shopify like any webhook sender: it records the request exactly as received and shows it. It does not connect to your store or verify the HMAC for you.",
      },
      {
        q: "Can I make the URL return an error to see Shopify retry?",
        a: "Yes. Set a custom status code such as 500 in the endpoint settings, and every retry is captured as its own request with its time.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_SHOPIFY, HELP_START, DOCS_CUSTOM, HELP_MASKING],
  },
  {
    slug: "twilio-webhook-tester",
    title: "Twilio webhook tester: inspect SMS and voice callbacks",
    h1: "Twilio webhook tester",
    description:
      "Point a Twilio webhook URL at WebhookTrail and inspect each callback: the form-encoded parameters, the X-Twilio-Signature header and the raw body, live.",
    intro:
      "Twilio sends its webhook requests as HTTPS POSTs, normally form-encoded (per Twilio's public documentation). Point a number's webhook or a status callback at a WebhookTrail URL and see each request: the decoded form fields, the signature header and the raw body.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "Paste it as the webhook or status callback URL in your Twilio console settings.",
      "Send a message or place a call, then open the request in the inspector: form fields are decoded, and the raw body is one tab away.",
    ],
    faq: [
      {
        q: "Does WebhookTrail check X-Twilio-Signature?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact form parameters Twilio sent?",
        a: "Yes. A form-encoded body is shown as decoded fields, and the Raw tab shows the exact bytes, which is what matters when you debug a signature mismatch.",
      },
      {
        q: "Is there a Twilio integration?",
        a: "No. WebhookTrail treats Twilio like any webhook sender: it records the request as received. It does not connect to your Twilio account, and the default response is not TwiML; you can set a custom response in the endpoint settings.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [HELP_START, HELP_MASKING, DOCS_CUSTOM, GUIDE_TWILIO],
  },
  {
    slug: "slack-webhook-tester",
    title: "Slack webhook tester: inspect events and slash command requests",
    h1: "Slack webhook tester",
    description:
      "Use a WebhookTrail URL as a Slack request URL and inspect each request: the X-Slack-Signature and timestamp headers and the full JSON or form body.",
    intro:
      "Slack delivers Events API calls and slash commands to your request URL as HTTPS POSTs (per Slack's public documentation). Use a WebhookTrail URL there to see the signature and timestamp headers and the full body of each request.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "Enter it as a request URL in your Slack app settings, for example for event subscriptions or a slash command.",
      "Trigger the event or run the command, then open the request in the inspector.",
    ],
    faq: [
      {
        q: "Will Slack accept the URL when it verifies it?",
        a: "Not necessarily. For Events API URLs Slack's documentation says the endpoint must answer a verification challenge, and WebhookTrail's responses are static (you can set a status code, content type and body, up to 4096 bytes). It is best for inspecting requests that Slack sends, such as slash commands and events, not for passing URL verification.",
      },
      { q: "Does WebhookTrail check X-Slack-Signature?", a: FAQ_NO_SIGNATURE_CHECK },
      {
        q: "Can I see the signature timestamp header?",
        a: "Yes. All headers are shown. Signature-like headers are masked until you reveal them; the raw body is available unchanged, which you need to compute the signature yourself.",
      },
    ],
    links: [GUIDE_SLACK, HELP_START, DOCS_CUSTOM, HELP_MASKING],
  },
  {
    slug: "paypal-webhook-tester",
    title: "PayPal webhook tester: free listener URL to inspect PayPal events",
    h1: "PayPal webhook tester",
    description:
      "Free PayPal webhook tester: use a WebhookTrail URL as your PayPal webhook listener URL and inspect each event notification, its JSON body and PayPal transmission headers.",
    intro:
      "PayPal sends webhook event notifications to your listener URL as HTTPS POSTs with a JSON body (per PayPal's public documentation). Use a WebhookTrail URL as the listener to see each event's headers and exact body before you write your handler.",
    firstSteps: [
      "Click Create endpoint above (free, no account needed) and copy the capture URL.",
      "In the PayPal developer dashboard, add that URL as a webhook listener and subscribe to an event, for example a sandbox payment.",
      "Trigger the event, then read its headers and JSON body in the inspector. No PayPal event handy? Use the no-account request bin first to see how a captured request looks.",
    ],
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "Add it as a webhook listener URL in your PayPal developer dashboard and choose the events to subscribe to.",
      "Trigger an event, for example a sandbox payment, then open the request in the inspector to read the headers and JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify PayPal's signature?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON PayPal sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a PayPal integration?",
        a: "No. WebhookTrail treats PayPal like any webhook sender: it records the request as received and does not connect to your PayPal account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    samplePayload: {
      caption: "Example only, not a real event: the general shape of a PayPal webhook event body as described in PayPal's public documentation (abbreviated, placeholder values)",
      body: `{
  "id": "WH-EXAMPLE-ID",
  "event_version": "1.0",
  "create_time": "2026-01-01T00:00:00.000Z",
  "resource_type": "sale",
  "event_type": "PAYMENT.SALE.COMPLETED",
  "summary": "Payment completed",
  "resource": { "id": "EXAMPLE-RESOURCE-ID", "state": "completed" }
}`,
    },
    links: [{ href: "/tools/request-bin", label: "Tool: request bin, capture a request first" }, { href: "/tools/razorpay-webhook-tester", label: "Tool: Razorpay webhook tester" }, { href: "/tools/paddle-webhook-tester", label: "Tool: Paddle webhook tester" }, HELP_START, HELP_MASKING, DOCS_CUSTOM, { href: "/tools/mollie-webhook-tester", label: "Tool: Mollie webhook tester" }, { href: "/tools/square-webhook-tester", label: "Tool: Square webhook tester" }],
  },
  {
    slug: "sendgrid-webhook-tester",
    title: "SendGrid event webhook tester: inspect email event batches",
    h1: "SendGrid event webhook tester",
    description:
      "Use a WebhookTrail URL as a SendGrid Event Webhook target and inspect each batch of email events: the JSON array body and the signature headers.",
    intro:
      "SendGrid's Event Webhook posts email events such as delivered, open and click to your URL as HTTPS POSTs with a JSON body (per SendGrid's public documentation). Use a WebhookTrail URL as the target to see exactly what arrives.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "Enter it as the HTTP POST URL in your SendGrid Event Webhook settings and select the events to send.",
      "Send a test email or use SendGrid's test event, then open the request in the inspector.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify the SendGrid signature?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the whole batch of events?",
        a: "Yes. The JSON body is shown formatted and the Raw tab shows the exact bytes, which you need if you verify a signature over the raw payload.",
      },
      {
        q: "Is there a SendGrid integration?",
        a: "No. WebhookTrail treats SendGrid like any webhook sender: it records the request as received and does not connect to your SendGrid account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [HELP_START, HELP_MASKING, DOCS_CUSTOM, GUIDE_SENDGRID],
  },
  {
    slug: "mailgun-webhook-tester",
    title: "Mailgun webhook tester: inspect delivery event webhooks",
    h1: "Mailgun webhook tester",
    description:
      "Use a WebhookTrail URL as a Mailgun webhook target and inspect each delivery event: the JSON body, including its signature block, and the request headers.",
    intro:
      "Mailgun can post email events such as delivered, opened and failed to a webhook URL you configure, as HTTPS POSTs with a JSON body (per Mailgun's public documentation). Use a WebhookTrail URL as the target to see exactly what arrives before you write your handler.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "Add it as a webhook URL for the events you want in your Mailgun dashboard, or use Mailgun's test webhook option if it offers one for your account.",
      "Send a test email, then open the request in the inspector to read the headers and the JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify the Mailgun signature?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON Mailgun sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a Mailgun integration?",
        a: "No. WebhookTrail treats Mailgun like any webhook sender: it records the request as received and does not connect to your Mailgun account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [HELP_START, HELP_MASKING, DOCS_CUSTOM, GUIDE_MAILGUN],
  },
  {
    slug: "zapier-webhook-tester",
    title: "Zapier webhook tester: see what a Webhooks by Zapier step sends",
    h1: "Zapier webhook tester",
    description:
      "Point a Webhooks by Zapier action at a WebhookTrail URL and inspect the exact method, headers and body it sends before you build the receiving side.",
    intro:
      "Zapier's Webhooks app can send HTTP requests to a URL you provide (per Zapier's public documentation). Use a WebhookTrail URL as the target to see exactly what a step sends: method, headers and body.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In your Zap, add a Webhooks by Zapier action and paste the capture URL as the URL.",
      "Run the step's test, then open the request in the inspector to read the headers and the payload.",
    ],
    faq: [
      {
        q: "Can I see exactly what the Zap sent?",
        a: "Yes. The body is shown formatted when it is JSON or form data, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a Zapier integration?",
        a: "No. WebhookTrail treats Zapier like any webhook sender: it records the request as received and does not connect to your Zapier account.",
      },
      {
        q: "Does WebhookTrail verify signatures?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [HELP_START, HELP_MASKING, DOCS_CUSTOM],
  },
  {
    slug: "typeform-webhook-tester",
    title: "Typeform webhook tester: inspect form response webhooks",
    h1: "Typeform webhook tester",
    description:
      "Typeform webhook not firing or payload unclear? Point it at a WebhookTrail URL and read each form response's JSON body and headers. Free, no account.",
    intro:
      "Typeform can send each form response to a webhook URL you configure, as an HTTPS POST with a JSON body (per Typeform's public documentation). Use a WebhookTrail URL as the destination to see exactly what arrives before you write your handler.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In your Typeform's Connect > Webhooks settings, add the capture URL as the destination and turn it on.",
      "Submit a response to the form, then open the request in the inspector to read the headers and the JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify the Typeform signature?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON Typeform sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a Typeform integration?",
        a: "No. WebhookTrail treats Typeform like any webhook sender: it records the request as received and does not connect to your Typeform account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_TYPEFORM, HELP_START, HELP_MASKING, DOCS_CUSTOM],
  },
  {
    slug: "gitlab-webhook-tester",
    title: "GitLab webhook tester: inspect push and merge request hooks",
    h1: "GitLab webhook tester",
    description:
      "Test a GitLab webhook without a server: add a WebhookTrail URL to your project and read each push or merge request event's JSON body and headers.",
    intro:
      "GitLab can send project events such as pushes, merge requests and pipelines to a webhook URL you configure, as an HTTP POST with a JSON body (per GitLab's public documentation). Use a WebhookTrail URL as the destination to see exactly what arrives before you write your handler.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In your GitLab project, open Settings > Webhooks, paste the capture URL as the URL and tick the events you want.",
      "Use GitLab's test button or trigger a real event, then open the request in the inspector to read the headers and the JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify the GitLab secret token?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON GitLab sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a GitLab integration?",
        a: "No. WebhookTrail treats GitLab like any webhook sender: it records the request as received and does not connect to your GitLab account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_GITLAB, HELP_START, HELP_MASKING, DOCS_CUSTOM],
  },
  {
    slug: "bitbucket-webhook-tester",
    title: "Bitbucket webhook tester: inspect push and pull request hooks",
    h1: "Bitbucket webhook tester",
    description:
      "Test a Bitbucket webhook without a server: add a WebhookTrail URL to your repository and read each push or pull request event's JSON body and headers.",
    intro:
      "Bitbucket can send repository events such as pushes and pull request activity to a webhook URL you configure, as an HTTP POST with a JSON body (per Bitbucket's public documentation). Use a WebhookTrail URL as the destination to see exactly what arrives before you write your handler.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In your Bitbucket repository, open Repository settings > Webhooks, add a webhook with the capture URL and choose the triggers you want.",
      "Push a commit or open a pull request, then open the request in the inspector to read the headers and the JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify the Bitbucket secret?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON Bitbucket sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a Bitbucket integration?",
        a: "No. WebhookTrail treats Bitbucket like any webhook sender: it records the request as received and does not connect to your Bitbucket account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_BITBUCKET, HELP_START, HELP_MASKING, DOCS_CUSTOM],
  },
  {
    slug: "jira-webhook-tester",
    title: "Jira webhook tester: inspect issue and comment events",
    h1: "Jira webhook tester",
    description:
      "See what Jira sends: register a WebhookTrail URL as a Jira webhook and read each issue or comment event's JSON body and headers in your browser.",
    intro:
      "Jira can send events such as issue created, issue updated and comments to a webhook URL you register, as an HTTP POST with a JSON body (per Atlassian's public documentation). Use a WebhookTrail URL as the destination to see exactly what arrives before you write your handler.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In Jira, open the system webhooks settings, create a webhook with the capture URL as the URL and choose the events you want.",
      "Create or update an issue, then open the request in the inspector to read the headers and the JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify Jira signatures or secrets?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON Jira sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a Jira integration?",
        a: "No. WebhookTrail treats Jira like any webhook sender: it records the request as received and does not connect to your Jira account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [HELP_START, HELP_MASKING, DOCS_CUSTOM],
  },
  {
    slug: "calendly-webhook-tester",
    title: "Calendly webhook tester: inspect booking and cancel events",
    h1: "Calendly webhook tester",
    description:
      "See what Calendly sends when someone books or cancels: subscribe a WebhookTrail URL and read each event's JSON body and headers. Free, no account.",
    intro:
      "Calendly can notify a webhook URL when an invitee books or cancels a meeting, as an HTTP POST with a JSON body (per Calendly's public developer documentation). Use a WebhookTrail URL as the destination to see exactly what arrives before you write your handler.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "Create a Calendly webhook subscription through Calendly's API, using the capture URL as the callback URL and choosing the events you want.",
      "Book or cancel a test meeting, then open the request in the inspector to read the headers and the JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify Calendly signatures or signing keys?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON Calendly sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a Calendly integration?",
        a: "No. WebhookTrail treats Calendly like any webhook sender: it records the request as received and does not connect to your Calendly account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_CALENDLY, HELP_START, HELP_MASKING, DOCS_CUSTOM],
  },
  {
    slug: "hubspot-webhook-tester",
    title: "HubSpot webhook tester: inspect webhook subscription events",
    h1: "HubSpot webhook tester",
    description:
      "See what HubSpot sends to a webhook target: use a WebhookTrail URL as the target URL and read each notification's JSON body and headers live.",
    intro:
      "HubSpot can send webhook notifications to a target URL as an HTTP POST with a JSON body when records you subscribed to change (per HubSpot's public developer documentation). Use a WebhookTrail URL as the target to see exactly what arrives before you write your handler.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In your HubSpot app's webhook settings, set the capture URL as the target URL and subscribe to the events you want.",
      "Trigger a change in a test account, then open the request in the inspector to read the headers and the JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify HubSpot signatures?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON HubSpot sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a HubSpot integration?",
        a: "No. WebhookTrail treats HubSpot like any webhook sender: it records the request as received and does not connect to your HubSpot account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_HUBSPOT, HELP_START, HELP_MASKING, DOCS_CUSTOM],
  },
  {
    slug: "linear-webhook-tester",
    title: "Linear webhook tester: inspect issue and comment events",
    h1: "Linear webhook tester",
    description:
      "See what Linear sends: add a WebhookTrail URL as a Linear webhook and read each issue or comment delivery's JSON body and headers in your browser.",
    intro:
      "Linear can send a webhook to a URL as an HTTP POST with a JSON body when issues, comments and other data you chose change (per Linear's public developer documentation). Use a WebhookTrail URL as the webhook URL to see exactly what arrives before you write your handler.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In Linear's API settings, create a webhook, paste the capture URL as the URL and choose the resource types you want.",
      "Create or update a test issue, then open the request in the inspector to read the headers and the JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify Linear signatures?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON Linear sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a Linear integration?",
        a: "No. WebhookTrail treats Linear like any webhook sender: it records the request as received and does not connect to your Linear workspace.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_LINEAR, HELP_START, HELP_MASKING, DOCS_CUSTOM],
  },
  {
    slug: "intercom-webhook-tester",
    title: "Intercom webhook tester: inspect webhook topic notifications",
    h1: "Intercom webhook tester",
    description:
      "See what Intercom sends: set a WebhookTrail URL as your Intercom webhook endpoint and read each topic notification's JSON body and headers live.",
    intro:
      "Intercom can send webhook notifications to an endpoint URL as an HTTP POST with a JSON body when topics you subscribed to occur, such as new conversations or contacts (per Intercom's public developer documentation). Use a WebhookTrail URL as the endpoint to see exactly what arrives before you write your handler.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In your Intercom app's webhook settings, paste the capture URL as the endpoint URL and choose the topics you want.",
      "Trigger an event in a test workspace, then open the request in the inspector to read the headers and the JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify Intercom signatures?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON Intercom sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there an Intercom integration?",
        a: "No. WebhookTrail treats Intercom like any webhook sender: it records the request as received and does not connect to your Intercom workspace.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_INTERCOM, HELP_START, HELP_MASKING, DOCS_CUSTOM],
  },
  {
    slug: "postmark-webhook-tester",
    title: "Postmark webhook tester: inspect delivery, bounce and open events",
    h1: "Postmark webhook tester",
    description:
      "See what Postmark sends: set a WebhookTrail URL as a Postmark webhook and read each delivery, bounce or open event's JSON body and headers.",
    intro:
      "Postmark can send webhooks to a URL as an HTTP POST with a JSON body for email events such as deliveries, bounces and opens (per Postmark's public developer documentation). Use a WebhookTrail URL as the webhook URL to see exactly what arrives before you write your handler.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In your Postmark server's webhook settings, add a webhook, paste the capture URL as the URL and choose the events you want.",
      "Send a test email or use Postmark's test option, then open the request in the inspector to read the headers and the JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify Postmark signatures?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON Postmark sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a Postmark integration?",
        a: "No. WebhookTrail treats Postmark like any webhook sender: it records the request as received and does not connect to your Postmark account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [HELP_START, HELP_MASKING, DOCS_CUSTOM, DOCS_CAPTURE],
  },
  {
    slug: "paddle-webhook-tester",
    title: "Paddle webhook tester: inspect subscription and transaction events",
    h1: "Paddle webhook tester",
    description:
      "See what Paddle sends: set a WebhookTrail URL as a Paddle notification destination and read each subscription or transaction event's JSON body and headers.",
    intro:
      "Paddle can send webhook notifications to a destination URL as an HTTP POST with a JSON body when events such as subscription or transaction changes occur (per Paddle's public developer documentation). Use a WebhookTrail URL as the destination to see exactly what arrives before you write your handler.",
    firstSteps: [
      "Click Create endpoint above (free, no account needed) and copy the capture URL.",
      "In your Paddle dashboard, add that URL as a notification destination and choose the events to send.",
      "Trigger an event, then read its headers and JSON body in the inspector. Want to see a captured request first? Try the no-account request bin.",
    ],
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In your Paddle sandbox's notification settings, add a destination, paste the capture URL as the URL and choose the events you want.",
      "Trigger an event in the sandbox, then open the request in the inspector to read the headers and the JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify Paddle signatures?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON Paddle sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a Paddle integration?",
        a: "No. WebhookTrail treats Paddle like any webhook sender: it records the request as received and does not connect to your Paddle account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_SIG_MISMATCH, HELP_START, HELP_MASKING, DOCS_CAPTURE],
  },
  {
    slug: "lemon-squeezy-webhook-tester",
    title: "Lemon Squeezy webhook tester: inspect order and subscription events",
    h1: "Lemon Squeezy webhook tester",
    description:
      "See what Lemon Squeezy sends: set a WebhookTrail URL as a Lemon Squeezy webhook endpoint and read each order or subscription event's JSON body and headers.",
    intro:
      "Lemon Squeezy can send webhooks to a URL you choose as an HTTP POST with a JSON body when events such as orders or subscriptions change, and its public documentation describes an X-Signature header and an X-Event-Name header on each request. Use a WebhookTrail URL as the webhook URL to see exactly what arrives before you write your handler.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In your Lemon Squeezy store's webhook settings (test mode is a good place to start), add a webhook, paste the capture URL as the callback URL, enter a signing secret and choose the events you want.",
      "Make a test purchase or change a test subscription, then open the request in the inspector to read the headers and the JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify Lemon Squeezy signatures?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON Lemon Squeezy sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a Lemon Squeezy integration?",
        a: "No. WebhookTrail treats Lemon Squeezy like any webhook sender: it records the request as received and does not connect to your Lemon Squeezy account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [{ href: "/guides/verify-lemon-squeezy-webhook-signatures", label: "Guide: verify Lemon Squeezy webhook signatures" }, GUIDE_SIG_MISMATCH, HELP_START, HELP_MASKING, DOCS_CAPTURE],
  },
  {
    slug: "razorpay-webhook-tester",
    title: "Razorpay webhook tester: inspect payment and order events",
    h1: "Razorpay webhook tester",
    description:
      "See what Razorpay sends: set a WebhookTrail URL as a Razorpay webhook URL and read each payment or order event's JSON body and headers.",
    intro:
      "Razorpay can send webhooks to a URL you choose as an HTTP POST with a JSON body when events such as payments or orders change, and its public documentation describes an X-Razorpay-Signature header on each request. Use a WebhookTrail URL as the webhook URL to see exactly what arrives before you write your handler.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In your Razorpay dashboard's webhook settings (test mode is a good place to start), add a webhook, paste the capture URL as the webhook URL, enter a secret and choose the events you want.",
      "Make a test payment, then open the request in the inspector to read the headers and the JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify Razorpay signatures?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON Razorpay sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a Razorpay integration?",
        a: "No. WebhookTrail treats Razorpay like any webhook sender: it records the request as received and does not connect to your Razorpay account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    samplePayload: {
      caption: "Example only, not a real event: the general shape of a Razorpay webhook event body as described in Razorpay's public documentation (abbreviated, placeholder values)",
      body: `{
  "entity": "event",
  "event": "payment.captured",
  "contains": ["payment"],
  "payload": {
    "payment": { "entity": { "id": "pay_EXAMPLE", "amount": 50000, "currency": "INR", "status": "captured" } }
  },
  "created_at": 1767225600
}`,
    },
    links: [{ href: "/tools/request-bin", label: "Tool: request bin, capture a request first" }, GUIDE_SIG_MISMATCH, HELP_START, HELP_MASKING, DOCS_CAPTURE],
  },
  {
    slug: "mollie-webhook-tester",
    title: "Mollie webhook tester: see the payment id Mollie posts",
    h1: "Mollie webhook tester",
    description:
      "See what Mollie sends: set a WebhookTrail URL as a Mollie webhook URL and read the form body and headers of each payment status notification.",
    intro:
      "Mollie can call a webhook URL you set on a payment when its status changes, as an HTTP POST with a form-encoded body that carries the payment id (per Mollie's public documentation); you then fetch the payment from Mollie's API yourself. Use a WebhookTrail URL as the webhook URL to see exactly what arrives before you write your handler.",
    firstSteps: [
      "Click Create endpoint above (free, no account needed) and copy the capture URL.",
      "In Mollie, set that URL as the webhookUrl of a test payment (or in your test-mode integration), using a test API key.",
      "Complete or cancel the test payment, then read the headers and form body in the inspector. Want to see a captured request first? Try the no-account request bin.",
    ],
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In Mollie, set that URL as the webhookUrl of a test payment (or in your test-mode integration), using a test API key.",
      "Complete or cancel the test payment, then read the headers and form body in the inspector.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify Mollie signatures?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the form fields Mollie sent?",
        a: "Yes. A form-encoded body is shown as form fields in the inspector, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a Mollie integration?",
        a: "No. WebhookTrail treats Mollie like any webhook sender: it records the request as received and does not connect to your Mollie account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    samplePayload: {
      caption: "Example only, not a real event: the general shape of a Mollie webhook request as described in Mollie's public documentation (placeholder value)",
      body: `id=tr_EXAMPLE`,
    },
    links: [{ href: "/tools/request-bin", label: "Tool: request bin, capture a request first" }, { href: "/tools/send-test-webhook", label: "Tool: send a test payload to your own URL" }, GUIDE_SIG_MISMATCH, HELP_START, HELP_MASKING, DOCS_CAPTURE],
  },
  {
    slug: "square-webhook-tester",
    title: "Square webhook tester: inspect payment and order events",
    h1: "Square webhook tester",
    description:
      "See what Square sends: set a WebhookTrail URL as a Square webhook subscription and read each event's JSON body and signature header.",
    intro:
      "Square can send webhook notifications to a subscription URL you choose as an HTTP POST with a JSON body when events such as payments or orders change, and its public documentation describes an x-square-hmacsha256-signature header on each request. Use a WebhookTrail URL as the notification URL to see exactly what arrives before you write your handler.",
    firstSteps: [
      "Click Create endpoint above (free, no account needed) and copy the capture URL.",
      "In the Square Developer Dashboard (sandbox is a good place to start), add a webhook subscription, paste the capture URL as the notification URL and choose the events you want.",
      "Trigger an event in the sandbox, then read the headers and the JSON body in the inspector. Want to see a captured request first? Try the no-account request bin.",
    ],
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In the Square Developer Dashboard (sandbox is a good place to start), add a webhook subscription, paste the capture URL as the notification URL and choose the events you want.",
      "Trigger an event in the sandbox, then read the headers and the JSON body in the inspector.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify Square signatures?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON Square sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received, which is what you need when you verify the signature.",
      },
      {
        q: "Is there a Square integration?",
        a: "No. WebhookTrail treats Square like any webhook sender: it records the request as received and does not connect to your Square account.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    samplePayload: {
      caption: "Example only, not a real event: the general shape of a Square webhook event body as described in Square's public documentation (abbreviated, placeholder values)",
      body: `{
  "merchant_id": "MERCHANT_EXAMPLE",
  "type": "payment.updated",
  "event_id": "EVENT_EXAMPLE",
  "created_at": "2026-01-01T00:00:00Z",
  "data": { "type": "payment", "id": "PAYMENT_EXAMPLE", "object": { "payment": { "status": "COMPLETED" } } }
}`,
    },
    links: [{ href: "/tools/request-bin", label: "Tool: request bin, capture a request first" }, { href: "/tools/send-test-webhook", label: "Tool: send a test payload to your own URL" }, GUIDE_SIG_MISMATCH, HELP_START, HELP_MASKING, DOCS_CAPTURE],
  },
  {
    slug: "woocommerce-webhook-tester",
    title: "WooCommerce webhook tester: inspect order and customer events",
    h1: "WooCommerce webhook tester",
    description:
      "See what WooCommerce sends: set a WebhookTrail URL as a WooCommerce webhook delivery URL and read each order, product or customer event's JSON body and headers.",
    intro:
      "WooCommerce can send webhooks to a delivery URL you choose as an HTTP POST with a JSON body when a topic such as an order, product or customer is created, updated or deleted, and its public documentation describes a secret used to sign each delivery. Use a WebhookTrail URL as the delivery URL to see exactly what arrives before you write your handler.",
    feature: "inspector",
    featureName: "Capture URL and live inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "In your store's WooCommerce webhook settings (a staging store is a good place to start), add a webhook, choose a topic such as order created, paste the capture URL as the delivery URL and set a secret.",
      "Place a test order or edit one, then open the request in the inspector to read the headers and the JSON body.",
    ],
    faq: [
      {
        q: "Does WebhookTrail verify WooCommerce signatures?",
        a: FAQ_NO_SIGNATURE_CHECK,
      },
      {
        q: "Can I see the exact JSON WooCommerce sent?",
        a: "Yes. The JSON body is shown formatted, and the Raw tab shows the exact bytes as received.",
      },
      {
        q: "Is there a WooCommerce integration?",
        a: "No. WebhookTrail treats WooCommerce like any webhook sender: it records the request as received and does not connect to your store.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [{ href: "/guides/verify-woocommerce-webhook-signatures", label: "Guide: verify WooCommerce webhook signatures" }, GUIDE_SIG_MISMATCH, HELP_START, HELP_MASKING, DOCS_CAPTURE],
  },
  {
    slug: "replay-webhook",
    title: "Replay a webhook to your server, once or with retries",
    h1: "Replay a captured webhook",
    description: `Resend a captured webhook to your server, once or with up to 5 retries, and see each response. ${replayPlanNames} plans from ${replayFromPrice}${replayPass ? `, or a ${replayPassPrice} one-time pass` : ""}.`,
    intro:
      "Capture a real delivery once, then send it again to your receiver whenever you need to: after a fix, to test idempotency, or to reproduce a bug. Each attempt is recorded with its status code and timing.",
    feature: "replay",
    featureName: "Replay",
    howTo: [
      "Capture a request on an endpoint that belongs to your workspace.",
      "Add your receiver under Replay destinations and verify it by echoing the challenge WebhookTrail sends.",
      "Open the request, pick the destination and choose Replay once, or a number of attempts with retries.",
    ],
    faq: [
      {
        q: "Which plans include replay?",
        a: `${replayPlanNames}. ${paidPlanFacts}${replayPassNote ? ` For a single debugging week there is also ${replayPassNote}, which adds replay and the Developer capture limits for 7 days.` : ""}`,
      },
      {
        q: "What is sent?",
        a: "The captured method and body, to the destination URL exactly. Sensitive headers such as Authorization are left out unless you tick them; cookies, Host and hop-by-hop headers are never sent. The preview shows the exact headers first.",
      },
      {
        q: "Can I replay to localhost?",
        a: "No. Replays only go to verified destinations on public internet addresses (ports 80 and 443), never to private, loopback or cloud metadata addresses, and redirects are not followed. Use a public staging URL or a tunnel you control.",
      },
      {
        q: "My server returned 404 for the original delivery. Can I replay it after fixing the route?",
        a: "Yes. Fix the route, then replay the captured request to your verified destination. To see which path the sender really requested first, see /tools/webhook-404-not-found.",
      },
      {
        q: "How do retries work?",
        a: "With more than one attempt (up to 5), the first is sent at once; if it does not get a 2xx, the next follow after about 10, 20, 40 and 80 seconds, stopping at the first 2xx.",
      },
    ],
    links: [GUIDE_REPLAY, HELP_REPLAY, { href: "/docs#replay", label: "Docs: replay" }, { href: "/tools/request-bin", label: "Tool: request bin, capture a request first" }, { href: "/tools/send-test-webhook", label: "Tool: send a test payload" }],
  },
  {
    slug: "mock-webhook-response",
    title: "Mock webhook response: set the status code and body",
    h1: "Mock a webhook response",
    description: `Make a capture URL answer with the status code (200 to 599) and the JSON or text body you choose, to test how a sender handles each response. Free.`,
    intro:
      "Some senders behave differently depending on what your endpoint answers. Set the response a WebhookTrail URL returns and see how the sender reacts, while every request it sends is still captured.",
    feature: "customResponses",
    featureName: "Custom response (endpoint settings)",
    howTo: [
      "Click Create endpoint, then open the endpoint settings.",
      `Under Response, choose a status code from 200 to 599, a content type (${responseTypes}) and a body.`,
      "Save response. New requests get this response; Reset to default goes back to {\"ok\":true,\"id\":\"<request id>\"}.",
    ],
    faq: [
      {
        q: "What can the body be?",
        a: `Valid JSON for application/json, or any text for text/plain, up to ${formatCount(limits.responseBodyMaxBytes)} bytes. 204, 205 and 304 must have an empty body. HTML and other active content types are refused.`,
      },
      {
        q: "Is this on the Free plan?",
        a: `Yes. Custom responses are included on every plan: ${joinAnd(plans.filter((p) => p.def.features.customResponses).map((p) => p.def.name))}.`,
      },
      {
        q: "Can I add a delay or a different response per request?",
        a: "No. An endpoint answers every request with the one response you set.",
      },
    ],
    links: [DOCS_CUSTOM, HELP_START, { href: "/docs#responses", label: "Docs: capture response codes" }],
  },
  {
    slug: "test-webhook-retries",
    title: "Test webhook retries: make your endpoint return 500",
    h1: "Test how a sender retries webhooks",
    description:
      "Make a WebhookTrail URL answer 500 or 503 and watch the sender retry: every attempt is captured with its time and headers, so you can see its retry schedule.",
    intro:
      "Webhook providers retry when your endpoint fails, but the schedule and headers differ. Make a capture URL fail on purpose and see every retry the sender makes, with timestamps.",
    feature: "customResponses",
    featureName: "Custom response (endpoint settings)",
    howTo: [
      "Click Create endpoint and set a custom response with status 500 or 503 in the endpoint settings.",
      "Point the sender at the capture URL and trigger an event.",
      "Watch each retry arrive in the inspector, then set the response back to 200 to see the sender stop.",
    ],
    faq: [
      {
        q: "Are retries stored as separate requests?",
        a: "Yes. Each attempt is captured as its own request, with its own time received and headers, so delivery ids and attempt counters are easy to compare.",
      },
      {
        q: "Can I test my own receiver's handling of duplicates?",
        a: `Yes, with replay on the ${replayPlanNames} plans: resend a captured request to your verified receiver once or with up to 5 attempts.`,
      },
      {
        q: "How long are the retries kept?",
        a: `For your plan's history period: ${plans.map((p) => `${days(p.lim.historyDays)} on ${p.def.name}`).join(", ")}.`,
      },
    ],
    links: [GUIDE_RETRYING, GUIDE_TIMEOUT, GUIDE_REPLAY, DOCS_CUSTOM, HELP_REPLAY],
  },
  {
    slug: "verify-webhook-signature",
    title: "Debug webhook signature verification with the raw body",
    h1: "Debug webhook signature verification",
    description:
      "Signature checks fail when the body changes. Capture the exact bytes a provider sends, with the signature header, and compare them with what your code hashes.",
    intro:
      "Most webhook signatures are an HMAC of the raw request body. If your framework parses and re-serializes JSON before you hash it, the check fails. WebhookTrail keeps the body exactly as received, so you can see the bytes the signature was computed over.",
    feature: "inspector",
    featureName: "Raw and Hex body views",
    howTo: [
      "Click Create endpoint and send a real delivery from the provider to the capture URL.",
      "Open the request, reveal the signature header and switch the body to Raw (or Hex for exact bytes).",
      "Compute the HMAC over those exact bytes with your secret and compare it with the header in constant time.",
    ],
    faq: [
      { q: "Does WebhookTrail verify signatures for me?", a: FAQ_NO_SIGNATURE_CHECK },
      {
        q: "Is the whole body stored?",
        a: `Up to your plan's stored size (${plans.map((p) => `${formatBytesShort(p.lim.storedBodyBytes)} on ${p.def.name}`).join(", ")}). Longer bodies are flagged as truncated, so you know the stored bytes are not the full payload.`,
      },
      {
        q: "Why is the Hex view hidden?",
        a: "The Hex view shows raw bytes, so it is hidden while secrets are masked. Reveal the request to see it.",
      },
    ],
    links: [GUIDE_SIG_MISMATCH, GUIDE_STRIPE, GUIDE_GITHUB, HELP_MASKING],
  },
  {
    slug: "send-test-webhook",
    title: "Send a test webhook online: sample JSON, form and bad payloads",
    h1: "Send a test webhook payload",
    description:
      "Send a test webhook from your browser to your own capture URL, no account needed: a JSON event with a signature header, a form post, plain text or malformed JSON.",
    intro:
      "Want to see how a request looks before a real provider sends one? Every endpoint's console can send sample payloads to its own capture URL, as a real request from your browser.",
    feature: "testPayloads",
    featureName: "Send a test payload",
    howTo: [
      "Click Create endpoint to open the console.",
      "Choose Send a test payload and pick a sample: JSON event, form post, plain text, oversized payload or malformed JSON.",
      "Click Send and open the captured request in the inspector.",
    ],
    faq: [
      {
        q: "Does WebhookTrail send these from its servers?",
        a: "No. Your browser sends the sample straight to your own capture URL, so it is captured like any other request.",
      },
      {
        q: "What does the malformed JSON sample show?",
        a: "It declares application/json but the body is cut off, so the inspector shows the parse error next to the raw text.",
      },
      {
        q: "What does the oversized sample show?",
        a: `It sends a body of about 1.1 MB. A request over your plan's maximum size (${plans.map((p) => `${formatBytesShort(p.lim.maxBodyBytes)} on ${p.def.name}`).join(", ")}) is rejected with 413 and nothing is stored; under it, the sample is captured normally.`,
      },
    ],
    links: [HELP_START, DOCS_CAPTURE, { href: "/docs#responses", label: "Docs: capture response codes" }, { href: "/tools/request-bin", label: "Tool: request bin" }, { href: "/tools/webhook-catcher", label: "Tool: webhook catcher" }, { href: "/tools/replay-webhook", label: "Tool: replay a captured request" }, { href: "/tools/mollie-webhook-tester", label: "Tool: Mollie webhook tester" }, { href: "/tools/square-webhook-tester", label: "Tool: Square webhook tester" }],
  },
  {
    slug: "webhook-405-method-not-allowed",
    title: "Webhook 405 Method Not Allowed: see which method the sender uses",
    h1: "Webhook returns 405 Method Not Allowed? See the method the sender uses",
    description:
      "When a webhook fails with 405 on your server, point the sender at a WebhookTrail URL to see the exact HTTP method, path and headers it sends, then match your route to it.",
    intro:
      "A 405 means your route does not accept the method the sender used. Many frameworks only register POST, while a sender may probe with GET or HEAD, or send OPTIONS first. Point the sender at a capture URL and the inspector shows the method of every request it makes.",
    feature: "inspector",
    featureName: "Method, path and headers in the request list",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "Put the capture URL in the sender's webhook settings (or send a delivery to it), then trigger the event.",
      "Open each captured request and read its method, sub-path, query string and headers. Register that method on your route (and the OPTIONS or HEAD checks the sender makes, if any), then retest.",
    ],
    faq: [
      {
        q: "Which methods does the capture URL accept?",
        a: `${methods}. Any sub-path after the slug and the query string are stored too. Other methods get 405.`,
      },
      {
        q: "Why would a sender send GET or HEAD to a webhook URL?",
        a: "Some senders check that a URL is reachable before they save it. Whatever it sends is captured as its own request, so you can see it and make your route answer it.",
      },
      {
        q: "Can I see which IP address the sender uses?",
        a: "Yes. Every captured request shows its source IP next to the headers. See /tools/webhook-source-ip.",
      },
      {
        q: "Can I make the capture URL answer with a specific status?",
        a: `Yes. Set a custom response in the endpoint settings (status, body and one of ${responseTypes}) to see how the sender reacts to it.`,
      },
      {
        q: "What if my server answers 401 or 403 instead?",
        a: "That is an authentication problem, not a method problem. See /tools/webhook-401-unauthorized to check which auth headers the sender sends.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_RETRYING, GUIDE_SIG_MISMATCH, DOCS_CAPTURE, DOCS_CUSTOM],
  },
  {
    slug: "webhook-413-payload-too-large",
    title: "Webhook 413 Payload Too Large: check how big the sender's body is",
    h1: "Webhook fails with 413 Payload Too Large? Check the body size",
    description:
      "When a webhook fails with 413, point the sender at a WebhookTrail URL to read the body size it sends, then compare it with your server's or proxy's request size limit.",
    intro:
      "A 413 means a server or proxy refused the request body as too large. Point the sender at a capture URL: if the request is captured, the inspector shows the body size in bytes, which you can compare with your own server's limit. A body over the plan's limit is rejected with 413 and not stored.",
    feature: "inspector",
    featureName: "Body size in the request inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "Put the capture URL in the sender's webhook settings, then trigger the event that fails with 413 on your server.",
      "Open the captured request and read the body size shown above the body. Raise your server or proxy limit above it, or ask the sender to send less.",
    ],
    faq: [
      {
        q: "What body size does the capture URL accept?",
        a: `Up to your plan's payload limit (${plans.map((p) => `${formatBytesShort(p.lim.maxBodyBytes)} on ${p.def.name}`).join(", ")}). A larger body gets 413 with payload_too_large and the limit in bytes, and is not stored or counted.`,
      },
      {
        q: "Does the inspector keep the whole body?",
        a: `Up to your plan's stored size (${plans.map((p) => `${formatBytesShort(p.lim.storedBodyBytes)} on ${p.def.name}`).join(", ")}). If a body is longer, the inspector flags it as truncated and shows the full received size next to the stored size.`,
      },
      {
        q: "Can I test a 413 myself?",
        a: "Yes. In the endpoint console, Send a test payload has an oversized sample of about 1.1 MB, sent from your browser to your own capture URL.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_RETRYING, DOCS_CAPTURE, { href: "/docs#responses", label: "Docs: capture response codes" }, HELP_MASKING],
  },
  {
    slug: "webhook-401-unauthorized",
    title: "Webhook 401 Unauthorized: see which auth headers the sender sends",
    h1: "Webhook returns 401 Unauthorized? See which auth headers the sender sends",
    description:
      "When a webhook gets 401 or 403 on your server, point the sender at a WebhookTrail URL to see which auth headers it sends, then match your route to them.",
    intro:
      "A 401 or 403 on your webhook route usually means the sender's credentials are missing, in a different header, or in a different format than your server expects. Point the sender at a capture URL and the inspector lists every header it sent. Secret values like Authorization and signature headers are masked until you reveal them, with the auth scheme (Bearer, Basic) still readable.",
    feature: "inspector",
    featureName: "Request headers in the inspector, secrets masked until revealed",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "Put the capture URL in the sender's webhook settings, with the same auth option you use for your own server (secret, token or basic auth), then trigger the event.",
      "Open the captured request and read the header names. Check whether the credential arrives at all, in which header, and with which scheme. Reveal a masked value only when you need to compare it, then fix your route's check and retest.",
    ],
    faq: [
      {
        q: "Does the inspector show the Authorization header?",
        a: "Yes, it is stored with the request and shown masked by default (for example 'Bearer' followed by dots), so the scheme is visible without exposing the token. You can reveal it when you need to.",
      },
      {
        q: "What if my server answers 404 instead?",
        a: "That is a path problem, not an auth problem. See /tools/webhook-404-not-found to check which path the sender requests.",
      },
      {
        q: "What if the sender signs the body instead of sending a token?",
        a: "Then the signature header is what to check, and a 401 often means the body was changed before it was hashed. The Raw tab shows the body bytes as received.",
      },
      {
        q: "Can the capture URL answer with 401 or 403 itself?",
        a: `Yes. Set a custom response in the endpoint settings (any status from 200 to 599, a body and one of ${responseTypes}) to see how the sender reacts to a rejected delivery.`,
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_SIG_MISMATCH, GUIDE_RETRYING, HELP_MASKING, DOCS_CAPTURE, DOCS_CUSTOM],
  },
  {
    slug: "webhook-404-not-found",
    title: "Webhook 404 Not Found: see the exact path the sender requests",
    h1: "Webhook returns 404 Not Found? See the exact path the sender requests",
    description:
      "When a webhook gets 404 on your server, point the sender at a WebhookTrail URL to see the exact path, query string and method it requests, then match your route to it.",
    intro:
      "A 404 on your webhook route usually means the sender is requesting a different path than your server serves: a missing or extra trailing segment, a wrong prefix, or a query string your router does not expect. Point the sender at a capture URL and the inspector shows the sub-path and query string of every request it makes.",
    feature: "inspector",
    featureName: "Sub-path, query string and method in the request list",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "Set the sender's webhook URL to the capture URL plus the same path you use on your own server (for example the capture URL followed by /hooks/orders), then trigger the event.",
      "Open the captured request and read its method, sub-path and query string. Compare them with the route your server registers, fix the route or the URL you gave the sender, and retest. If you need the same delivery again after the fix, replay it to your server.",
    ],
    faq: [
      {
        q: "Does the capture URL keep a path after the slug?",
        a: "Yes. Any sub-path after the endpoint slug and the query string are stored with the request, so you can see exactly what the sender asked for.",
      },
      {
        q: "Why would the capture URL itself return 404?",
        a: "The slug does not match an endpoint, or the endpoint was deleted. Copy the URL again from the endpoint console. Free endpoints also expire after a set time.",
      },
      {
        q: "Can I resend the delivery to my fixed route?",
        a: `Yes, on plans with replay (${replayPlanNames}) or with ${replayPassNote || "the one-time pass"}. A captured request can be replayed to a verified destination you own. See /tools/replay-webhook.`,
      },
      {
        q: "What if the route exists but the method is wrong?",
        a: "That returns 405, not 404. See /tools/webhook-405-method-not-allowed.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_RETRYING, HELP_START, DOCS_CAPTURE, HELP_REPLAY],
  },
  {
    slug: "webhook-500-internal-server-error",
    title: "Webhook 500 Internal Server Error: capture the request that fails",
    h1: "Webhook returns 500? Capture the exact request your handler chokes on",
    description:
      "Webhook handler returning 500? Capture the sender's real request, read its headers and raw body, and test how the sender retries on a 500. No account needed.",
    intro:
      "A 500 from your webhook handler is usually caused by something in the request: a field that is missing, a body parsed as the wrong type, or a payload larger than your code expects. The sender's logs rarely show the full request. Point the sender at a capture URL and the inspector shows the method, sub-path, query, headers and exact body of what it sent, so you can reproduce the failure locally.",
    feature: "inspector",
    featureName: "Headers, query and raw body in the inspector",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "Set the sender's webhook URL to the capture URL and trigger the event that makes your handler fail.",
      "Open the captured request, read the Raw body and headers, and use Copy as cURL to send the same request to your handler locally and find the line that throws.",
      "To see how the sender behaves when your handler fails, open the endpoint settings, set the response status to 500 and trigger the event again; the sender gets that response while each request is still captured.",
    ],
    faq: [
      {
        q: "Does WebhookTrail show why my server returned 500?",
        a: "No. WebhookTrail records the requests that arrive at the capture URL; it does not see your server's logs. It shows you exactly what the sender sent so you can reproduce the failure yourself.",
      },
      {
        q: "Can I make the capture URL answer 500 to test the sender?",
        a: "Yes. Custom responses accept any status from 200 to 599, so you can set 500 and watch whether and when the sender retries. Retry timing is the sender's own behaviour. See /tools/mock-webhook-response and /tools/test-webhook-retries.",
      },
      {
        q: "Can I resend the delivery after I fix the bug?",
        a: `Yes, on plans with replay (${replayPlanNames}) or with ${replayPassNote || "the one-time pass"}. A captured request can be replayed to a verified destination you own. See /tools/replay-webhook. On the free plan you can still copy the request as cURL.`,
      },
      {
        q: "What if the sender gets 404 or 405 instead?",
        a: "Those are routing problems, not handler errors. See /tools/webhook-404-not-found and /tools/webhook-405-method-not-allowed. If your handler rejects the body with 400, see /tools/webhook-400-bad-request.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_RETRYING, HELP_START, DOCS_CAPTURE, DOCS_CUSTOM],
  },
  {
    slug: "webhook-400-bad-request",
    title: "Webhook 400 Bad Request: see the body and Content-Type sent",
    h1: "Webhook returns 400 Bad Request? See the exact body and Content-Type the sender posts",
    description:
      "Webhook handler answering 400? Point the sender at a WebhookTrail URL to read the exact body, Content-Type and headers it posts, then fix your parser.",
    intro:
      "A 400 from your webhook route usually means your parser rejected what arrived: JSON expected but the sender posted form-encoded fields, a missing required field, a body that is not valid JSON, or a Content-Type your framework does not parse. Point the sender at a capture URL and the inspector shows the Content-Type header and the body as received, as a JSON tree, decoded form fields, plain text or the Raw tab.",
    feature: "inspector",
    featureName: "Content-Type header and body viewer (JSON, form fields, raw)",
    howTo: [
      "Click Create endpoint and copy the capture URL.",
      "Set the sender's webhook URL to the capture URL and trigger the event your handler rejects.",
      "Open the captured request. Read the Content-Type header, then the body in the viewer and in the Raw tab: is it JSON or form-encoded, is a field you require missing, is the text valid?",
      "Use Copy as cURL to send the same request to your handler locally, change your parser or validation until it accepts it, and retest.",
    ],
    faq: [
      {
        q: "Does WebhookTrail show why my server returned 400?",
        a: "No. WebhookTrail records the requests that arrive at the capture URL; it does not see your server's responses or logs. It shows you exactly what the sender sent so you can find the mismatch yourself.",
      },
      {
        q: "How do I tell JSON from form-encoded bodies?",
        a: "Check the Content-Type header in the request. JSON bodies show as a tree, application/x-www-form-urlencoded bodies show as decoded key and value fields, and the Raw tab always shows the stored text exactly as received.",
      },
      {
        q: "Can I make the capture URL answer 400 to test the sender?",
        a: `Yes. Custom responses accept any status from 200 to 599, a body and one of ${responseTypes}, so you can set 400 and watch how the sender reacts. See /tools/mock-webhook-response.`,
      },
      {
        q: "What if the sender gets 401 or 500 instead?",
        a: "A 401 is about credentials, see /tools/webhook-401-unauthorized. A 500 is a handler error, see /tools/webhook-500-internal-server-error.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_SIG_MISMATCH, GUIDE_RETRYING, HELP_START, DOCS_CAPTURE, DOCS_CUSTOM],
  },
  {
    slug: "webhook-payload-viewer",
    title: "Webhook payload viewer: read JSON, form-encoded and raw webhook bodies",
    h1: "Webhook payload viewer: read any webhook body as JSON, form fields or raw text",
    description:
      "Point a sender at a WebhookTrail URL and read the payload afterwards as a JSON tree, decoded form fields, raw text or a hex dump. No account needed.",
    intro:
      "A webhook body arrives once, as bytes. Some senders post JSON, others post form-encoded fields, and a few post something binary. Point the sender at a capture URL and the inspector shows the stored body in the view that fits its content type: a JSON tree, decoded form fields, plain text, or a hex dump, with the exact raw text one tab away.",
    feature: "inspector",
    featureName: "Body viewer: JSON tree, form fields, raw and hex",
    howTo: [
      "Click Create endpoint and copy the capture URL. No account is needed.",
      "Paste it into the sender's webhook settings, or post to it yourself with curl, then trigger an event.",
      "Open the captured request and read the body. Use the Raw tab to see the exact text that arrived, which is what signature checks are computed over.",
    ],
    faq: [
      {
        q: "Which body formats does the viewer understand?",
        a: "JSON bodies show as a tree, form-encoded bodies (application/x-www-form-urlencoded) show as decoded key and value fields, and other text shows as text. A body that is not valid UTF-8 text is shown as a hex dump of its first bytes.",
      },
      {
        q: "Can I see the exact bytes the sender posted?",
        a: "Yes. The Raw tab shows the stored body text exactly as received, without re-formatting, which is what you need when a signature does not match.",
      },
      {
        q: "What about very large bodies?",
        a: `The inspector stores the body up to your plan's stored size (${plans.map((p) => `${formatBytesShort(p.lim.storedBodyBytes)} on ${p.def.name}`).join(", ")}). If a body is longer, it is flagged as truncated and shows the full received size next to the stored size.`,
      },
      {
        q: "Can I copy the payload to reproduce it?",
        a: "Yes. Use Copy as cURL on a captured request to send the same method, headers and body to another URL yourself.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [GUIDE_SIG_MISMATCH, HELP_MASKING, HELP_START, DOCS_CAPTURE],
  },
  {
    slug: "webhook-catcher",
    title: "Webhook catcher: get a URL that catches and records every webhook",
    h1: "Webhook catcher: a URL that records every request sent to it",
    description:
      "A webhook catcher in one click: get a public URL, point any sender at it, and read each request's method, headers and body afterwards. No account needed to start.",
    intro:
      "Need something that simply catches a webhook so you can look at it? Click Create endpoint, paste the URL into the sender, and every request that arrives is recorded and listed in the inspector, so you can read it after the sender has already moved on.",
    feature: "capture",
    featureName: "Capture URL",
    howTo: [
      "Click Create endpoint to get a capture URL. No account is needed.",
      "Paste it into the sender's webhook settings, or call it yourself with curl or a script, and trigger an event.",
      "Open the caught request in the inspector to read its headers, query string and body, or use Copy as cURL to reproduce it.",
    ],
    faq: [
      {
        q: "What does the catcher record?",
        a: "Method, path, query, headers, the body up to your plan's stored size, the full body size, content type, the sender's IP address and the time received. WebhookTrail's own cookies are removed from stored headers.",
      },
      {
        q: "What does the sender get back?",
        a: "A success response by default. You can set a custom status, body and content type if the sender expects something specific; see /tools/mock-webhook-response.",
      },
      {
        q: "Which HTTP methods are caught?",
        a: `${methods}. Other methods get 405.`,
      },
      {
        q: "How do I read the body of a caught request?",
        a: "Open it in the inspector: JSON shows as a tree, form-encoded bodies as fields, and the Raw tab shows the exact text. See /tools/webhook-payload-viewer.",
      },
      {
        q: "Can I see where a request came from?",
        a: "Yes. The source IP and all headers are shown for each request. See /tools/webhook-source-ip.",
      },
      {
        q: "Can I send a caught request to my own server later?",
        a: `Yes, on plans with replay (${replayPlanNames}) or with ${replayPassNote || "the one-time pass"}, to a destination you have verified. See /tools/replay-webhook.`,
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [HELP_START, DOCS_CAPTURE, DOCS_CUSTOM, GUIDE_RETRYING, { href: "/tools/request-bin", label: "Tool: request bin" }, { href: "/tools/send-test-webhook", label: "Tool: send a test payload" }, { href: "/tools/replay-webhook", label: "Tool: replay a captured request" }],
  },
  {
    slug: "webhook-source-ip",
    title: "Webhook source IP: see which IP address a webhook is sent from",
    h1: "Which IP address does a webhook come from? Capture one and see its source IP",
    description:
      "Need to allowlist a webhook sender? Point it at a WebhookTrail URL, trigger an event and read the source IP and headers of each request it sends. No account needed.",
    intro:
      "Firewalls and allowlists need the address a webhook actually arrives from. Point the sender at a capture URL, trigger an event, and the inspector lists each request with the source IP WebhookTrail saw next to its method, headers and body. Check it against the sender's own published IP list before you allowlist anything.",
    feature: "inspector",
    featureName: "Source IP, headers and body of each captured request",
    howTo: [
      "Click Create endpoint and copy the capture URL. No account is needed.",
      "Paste it into the sender's webhook settings and trigger an event (several, if the sender may use more than one server).",
      "Read the source IP shown for each request in the list and in the request detail, then compare it with the sender's documentation before you add it to a firewall or allowlist.",
    ],
    faq: [
      {
        q: "Does it show the sender's IP address?",
        a: "Yes. Each captured request is stored with the source IP address WebhookTrail saw for it, shown in the request list and as source ip in the request detail. It is empty if no address could be determined.",
      },
      {
        q: "Can I trust it for an allowlist?",
        a: "Treat it as a sample, not a full list. A sender may use many servers and change them over time, so use the IP ranges the sender publishes in its documentation, and use captured addresses to check what a real delivery looked like.",
      },
      {
        q: "Can I see which proxy headers came with the request?",
        a: "Yes. All headers are stored and shown in the request detail, so you can read headers such as user-agent or any forwarding headers the sender includes. WebhookTrail's own cookies are removed. See /tools/webhook-headers-viewer.",
      },
      {
        q: "Does a request from my own machine show my IP?",
        a: "Yes, for example when you send a test with curl. See /tools/send-test-webhook to create a capture URL and a curl command to try it.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [HELP_START, DOCS_CAPTURE, GUIDE_RETRYING, HELP_MASKING],
  },
  {
    slug: "webhook-headers-viewer",
    title: "Webhook headers viewer: see every header a webhook sends",
    h1: "See every header a webhook sends: capture one and read its headers",
    description:
      "Point a webhook at a WebhookTrail URL and read every header it sends, from content type to signature and auth headers (secrets masked). No account needed.",
    intro:
      "Custom headers decide whether your handler accepts a webhook: the content type, a signature, an event name, a delivery ID, an auth token. Point the sender at a capture URL, trigger an event, and open the request to see every header exactly as it arrived. Headers that look like secrets, such as Authorization, cookies and signature or token headers, are masked until you choose to reveal them.",
    feature: "inspector",
    featureName: "Request headers in the inspector, secrets masked until revealed",
    howTo: [
      "Click Create endpoint and copy the capture URL. No account is needed.",
      "Paste it into the sender's webhook settings and trigger an event, or send one yourself with curl and the headers you want to check.",
      "Open the captured request and read the Headers section. Check that the header your handler expects is present, spelled the way you read it, and carries the value shape you expect. Reveal a masked value only when you need to compare it.",
    ],
    faq: [
      {
        q: "Does it show all the headers the sender sent?",
        a: "Yes. All headers are stored with the request and listed in the request detail, with WebhookTrail's own cookies removed. Header names are lower-cased, so compare them case-insensitively in your handler.",
      },
      {
        q: "Are signature and token headers hidden?",
        a: "They are masked by default in the inspector, and you can reveal a value when you need it. Authorization keeps its scheme readable (for example Bearer followed by dots).",
      },
      {
        q: "Can I copy the request with its headers?",
        a: "Yes. Copy as cURL gives a command with the captured method, headers and body, so you can send the same request to your own handler while you fix it.",
      },
      {
        q: "Which header holds the sender's IP address?",
        a: "The source IP WebhookTrail saw is shown next to the headers in the request detail. See /tools/webhook-source-ip. Forwarding headers, if the sender includes any, are listed like any other header.",
      },
      {
        q: "What if the body looks wrong rather than the headers?",
        a: "Use the body viewer (JSON tree, form fields, Raw). See /tools/webhook-payload-viewer.",
      },
      { q: "What are the limits?", a: freePlanFacts },
    ],
    links: [HELP_MASKING, HELP_START, DOCS_CAPTURE, GUIDE_SIG_MISMATCH, { href: "/tools/webhook-401-unauthorized", label: "Tool: webhook 401 Unauthorized" }, { href: "/tools/webhook-source-ip", label: "Tool: webhook source IP" }],
  },
];

export function getTool(slug: string): ToolPage | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
