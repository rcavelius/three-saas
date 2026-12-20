import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import type { Guide } from "./guides";
import { CreateEndpointButton } from "@/components/CreateEndpointButton";
import { PageHead } from "@/components/grid/PageHead";

export function GuideShell({ guide, steps, children }: { guide: Guide; steps?: string[]; children: React.ReactNode }) {
  const origin = process.env.APP_URL || "http://localhost:3003";
  return (
    <div className="g-frame">
      <JsonLd
        data={
          steps
            ? {
                "@context": "https://schema.org",
                "@type": "HowTo",
                name: guide.title,
                description: guide.description,
                step: steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, text: s })),
              }
            : {
                "@context": "https://schema.org",
                "@type": "Article",
                headline: guide.title,
                description: guide.description,
                dateModified: guide.updated,
                mainEntityOfPage: `${origin}/guides/${guide.slug}`,
                publisher: { "@type": "Organization", name: "WebhookTrail" },
              }
        }
      />
      <PageHead word="Guides" wordHref="/guides" title={guide.title} art="hook" lead={<><p>{guide.description}</p><p className="mt-3 font-mono text-[12px] text-fg-dim">Updated {guide.updated}</p></>} />
      <div className="g-row grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="g-x hidden p-4 md:p-6 lg:block">
          <Link href="/guides" className="g-cap hover:text-signal">
            ← All guides
          </Link>
        </div>
        <div className="g-x px-4 pb-12 md:px-8">
          <div className="mt-6 flex flex-wrap items-center gap-3 border-b border-line pb-5" data-testid="guide-top-call">
            <CreateEndpointButton size="sm" />
            <p className="text-[14px] text-fg-dim">Capture a real request in one click, no account: see its exact method, headers and raw body.</p>
          </div>
          <article className="prose-doc">{children}</article>
          <aside className="mt-10 border-t border-line pt-6">
            <h2 className="text-[18px] font-semibold">Try it on a real request</h2>
            <p className="mt-2 max-w-xl text-[15px] text-fg-dim">
              Free, no account. Click Create endpoint and the next screen shows your capture URL with a copy button and a ready-to-copy curl command. Point the sender at it and the exact method, headers and raw body appear live.
            </p>
            <div className="mt-4">
              <CreateEndpointButton full />
            </div>
            <p className="mt-4 text-[13px] text-fg-dim">
              Or <Link href="/tools/send-test-webhook" className="underline hover:text-signal">send a test webhook</Link> first, or browse <Link href="/tools" className="underline hover:text-signal">all tools</Link>.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
