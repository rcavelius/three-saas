import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignupForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Create a free WebhookTrail account: keep webhook endpoints in a workspace, invite your team and replay requests on paid plans.",
  alternates: { canonical: "/signup" },
};

export default function SignupPage() {
  return (
    <AuthShell
      eyebrow="Account"
      title="Create your WebhookTrail account"
      intro="Free to start, no card. Your endpoints live in a workspace; anonymous endpoints from this browser can be claimed after you confirm your email."
    >
      <p data-testid="signup-no-account" className="mb-5 rounded-[10px] border border-line px-3 py-2 text-[13px] leading-relaxed text-fg-muted">
        Just want to capture a webhook? <Link href="/#create" className="text-signal underline underline-offset-2">Create a request bin without an account</Link>: you get a test URL in one click. An account is only needed to keep endpoints in a workspace or replay requests.
      </p>
      <SignupForm />
    </AuthShell>
  );
}
