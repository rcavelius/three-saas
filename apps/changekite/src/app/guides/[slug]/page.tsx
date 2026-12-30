import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DocPage } from "@/components/DocPage";
import { JsonLd } from "@/components/JsonLd";
import { Scanner } from "@/components/Scanner";
import { GUIDES, getGuide } from "@/lib/guides";
import { GUIDE_NEXT_CHECKS } from "@/content/guide-next-checks";
import { getTool } from "@/content/tools";
import { env } from "@/lib/env";
import { reportOffer } from "@/lib/offer";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = getGuide((await params).slug);
  if (!g) return {};
  return {
    title: g.title,
    description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { type: "article", title: g.title, description: g.description },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  const url = `${new URL(env().APP_URL).origin}/guides/${g.slug}`;
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    description: g.description,
    dateModified: g.updated,
    datePublished: g.updated,
    mainEntityOfPage: url,
    author: { "@type": "Organization", name: "ChangeKite" },
    publisher: { "@type": "Organization", name: "ChangeKite" },
  };
  const howTo = g.steps
    ? {
        "@context": "https://schema.org",
        "@type": "HowTo",
        name: g.title,
        description: g.description,
        step: g.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text })),
      }
    : null;
  const offer = reportOffer();
  const nextChecks = (GUIDE_NEXT_CHECKS[g.slug] ?? []).flatMap((s) => {
    const t = getTool(s);
    return t ? [t] : [];
  });
  const others = GUIDES.filter((x) => x.slug !== g.slug);
  return (
    <>
      <JsonLd data={article} />
      {howTo && <JsonLd data={howTo} />}
      <DocPage eyebrow="Guide" title={g.title} lede={g.description}>
        <p className="text-sm">
          <Link href="/">Scan your site free</Link> (no account needed) or <Link href="/sample-report">see a sample report</Link>.
        </p>
        <div className="my-6" data-testid="guide-scan" id="scan">
          <p className="font-semibold">Check your own site now: enter your address and see which of these problems it has.</p>
          <Scanner layout="block" offer={offer} />
          <p className="mt-2 text-sm">
            Free result: a score, every check&rsquo;s result and your top {offer.freeIssues} fixes from up to {offer.freePages} pages, no account needed.
          </p>
          <p className="mt-1 text-sm" data-testid="guide-full-report">
            Full report ({offer.price} once, {offer.duration}): every issue with its fix, from up to {offer.pagesPerScan} pages
            {offer.pdf ? ", plus a PDF" : ""}. <Link href="/pricing">See pricing</Link>.
          </p>
        </div>
        {g.body}
        {g.steps && (
          <>
            <h2>Steps</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-ink-soft">
              {g.steps.map((s) => (
                <li key={s.name}>
                  <strong className="text-ink">{s.name}.</strong> {s.text}
                </li>
              ))}
            </ol>
          </>
        )}
        {nextChecks.length > 0 && (
          <>
            <h2>Next check</h2>
            <p>Once this one is clean, these free checks look at neighbouring problems (no account needed):</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-ink-soft">
              {nextChecks.map((t) => (
                <li key={t.slug}>
                  <Link href={`/tools/${t.slug}`}>{t.h1}</Link>
                </li>
              ))}
            </ul>
          </>
        )}
        <h2>Check your site</h2>
        <p>
          <Link href="/">Run a free inspection</Link> to see these problems on your own site, or <Link href="/pricing">monitor it</Link> to be told when
          they appear.
        </p>
        <p>
          The free scan shows a score, every check&rsquo;s result and your top {offer.freeIssues} fixes. <Link href="/pricing">See what the full report adds</Link>{" "}
          ({offer.price} one-time pass, or monthly plans from {offer.soloPrice}).
        </p>
        <p className="text-sm">
          More guides: {others.map((o, i) => (
            <span key={o.slug}>
              {i > 0 && " · "}
              <Link href={`/guides/${o.slug}`}>{o.title}</Link>
            </span>
          ))}
        </p>
      </DocPage>
    </>
  );
}
