import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "./guides";
import { CreateEndpointButton } from "@/components/CreateEndpointButton";
import { PageHead } from "@/components/grid/PageHead";

export const metadata: Metadata = {
  title: "Webhook guides",
  description: "Practical guides for webhook signature verification, debugging and testing retries.",
  alternates: { canonical: "/guides" },
};

export default function GuidesIndex() {
  return (
    <div className="g-frame">
      <PageHead word="Webhook guides" art="hook" lead={<p>Signatures, retries and replay, step by step, with real captured requests.</p>} />
      <div className="g-x flex flex-wrap items-center gap-3 px-4 py-4 md:px-8" data-testid="guides-top-call">
        <CreateEndpointButton size="sm" />
        <p className="text-[14px] text-fg-dim">
          Capture a real request in one click, no account. Or <Link href="/tools" className="underline hover:text-signal">browse the tools</Link>.
        </p>
      </div>
      <ul className="g-row grid-cols-1 md:grid-cols-3">
        {GUIDES.map((g) => (
          <li key={g.slug} className="g-x">
            <Link href={`/guides/${g.slug}`} className="g-link flex h-full min-h-[220px] flex-col justify-between gap-6 p-4 md:p-6">
              <span>
                <h2 className="text-[17px] font-bold uppercase leading-[24px] tracking-[0.01em]">{g.title}</h2>
                <p className="g-mute g-read mt-3 text-[14.5px] leading-[23px] text-fg-muted">{g.description}</p>
              </span>
              <span className="g-mute flex items-center justify-between font-mono text-[12px] text-fg-dim">
                Updated {g.updated}
                <span aria-hidden="true" className="arr">→</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
