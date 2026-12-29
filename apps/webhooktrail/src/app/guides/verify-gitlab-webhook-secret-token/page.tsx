import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell } from "../GuideShell";
import { GUIDES } from "../guides";

const guide = GUIDES.find((g) => g.slug === "verify-gitlab-webhook-secret-token")!;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: `/guides/${guide.slug}` },
  openGraph: { title: guide.title, description: guide.description, type: "article" },
};

const STEPS = [
  "Set a secret token when you add the webhook in your GitLab project (Settings > Webhooks).",
  "Read the X-Gitlab-Token header on each incoming request.",
  "Compare it with your stored secret in constant time; reject the request with 401 or 403 if it differs.",
  "Respond with a 2xx quickly when it matches, then process the event.",
];

export default function Page() {
  return (
    <GuideShell guide={guide} steps={STEPS}>
      <p>
        <Link href="/tools/gitlab-webhook-tester">Test a GitLab webhook</Link> or{" "}
        <Link href="/tools/send-test-webhook">send a test webhook</Link> first to see a real request. This guide follows GitLab&apos;s public
        documentation on webhooks; check it for the current details. According to that documentation, GitLab does not sign the body with an HMAC:
        if you set a secret token, GitLab sends it back unchanged in the <code>X-Gitlab-Token</code> header, and your receiver checks that it
        matches.
      </p>
      <p data-testid="guide-first-screen-links">
        No receiver yet? <Link href="/tools/request-bin">Create a free test URL (request bin)</Link>, no account, then point GitLab at it. Or open the{" "}
        <Link href="/tools/gitlab-webhook-tester">GitLab webhook tester</Link> for a ready-made walkthrough.
      </p>
      <h2>Try it now: capture a real GitLab request</h2>
      <ol>
        <li>
          <Link href="/tools/request-bin">Create a test URL (a request bin)</Link>. It is free and needs no signup. Or start from the{" "}
          <Link href="/tools/gitlab-webhook-tester">GitLab webhook tester</Link>.
        </li>
        <li>Paste that URL into a GitLab webhook and trigger a delivery.</li>
        <li>
          Open the request in the inspector to see the <code>X-Gitlab-Token</code> header and the raw body, then{" "}
          <Link href="/tools/replay-webhook">replay the captured request</Link> to your own staging server.
        </li>
      </ol>
      <h2>Steps</h2>
      <ol>
        {STEPS.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <pre>
        <code>{`import { timingSafeEqual } from "node:crypto";

function verifyGitLab(headerToken: string | undefined, secret: string): boolean {
  const a = Buffer.from(headerToken ?? "");
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}`}</code>
      </pre>
      <h2>Why the check fails</h2>
      <ul>
        <li>
          <strong>No token configured.</strong> If you left the secret token field empty in GitLab, no <code>X-Gitlab-Token</code> header is sent,
          so a receiver that requires one rejects every request.
        </li>
        <li>
          <strong>Stray whitespace or a different value.</strong> Compare the exact string you pasted into GitLab with the one in your
          environment variable. A trailing newline from a secrets file is a common cause.
        </li>
        <li>
          <strong>Header name case.</strong> HTTP header names are case-insensitive, and many frameworks lower-case them. Read{" "}
          <code>x-gitlab-token</code> if your framework normalises names.
        </li>
        <li>
          <strong>Expecting an HMAC.</strong> Because the token is a shared secret rather than a signature, it does not prove the body was
          unchanged. Serve the endpoint over HTTPS and keep the secret out of logs. The{" "}
          <Link href="/tools/verify-webhook-signature">signature debugging page</Link> covers providers that do sign the body.
        </li>
        <li>
          <strong>Retries.</strong> GitLab can disable or retry failing webhooks per its documentation, so make your handler idempotent. The{" "}
          <Link href="/guides/test-webhook-retries-with-replay">replay guide</Link> shows how to test that.
        </li>
      </ul>
      <h2>Inspecting a real request</h2>
      <p>
        Add a <Link href="/">WebhookTrail endpoint</Link> as the webhook URL in your GitLab project, use GitLab&apos;s test button, and open the
        request: the headers show <code>X-Gitlab-Event</code> and whether a token header arrived, and the Raw tab shows the exact body. WebhookTrail
        does not check the GitLab token for you and does not connect to your GitLab account. See{" "}
        <Link href="/tools/gitlab-webhook-tester">the GitLab webhook tester</Link> for what it can and cannot do.
      </p>
      <p>
        Related: <Link href="/guides/verify-github-webhook-signatures">GitHub signatures</Link>,{" "}
        <Link href="/guides/verify-shopify-webhook-signatures">Shopify signatures</Link> and{" "}
        <Link href="/tools">all webhook tools</Link>.
      </p>
    </GuideShell>
  );
}
