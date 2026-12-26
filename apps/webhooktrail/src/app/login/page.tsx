import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Log in", robots: { index: false }, alternates: { canonical: "/login" } };

export default function LoginPage() {
  return (
    <AuthShell eyebrow="Account" title="Log in to WebhookTrail">
      <p data-testid="login-no-account" className="mb-5 rounded-[10px] border border-line px-3 py-2 text-[13px] leading-relaxed text-fg-muted">
        No account yet? <Link href="/#create" className="text-signal underline underline-offset-2">Create a request bin without one</Link>: a test URL in one click, no signup.
      </p>
      <LoginForm />
    </AuthShell>
  );
}
