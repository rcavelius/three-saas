import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui";
import { TOOLS } from "@/content/tools";
import { reportOffer } from "@/lib/offer";

export const metadata: Metadata = {
  title: "Free website checkers: broken links, sitemap, robots.txt, SSL",
  description:
    "Free checkers for broken links, 404 pages, redirect chains, mixed content, canonical tags, sitemaps, robots.txt, SSL certificates, titles and alt text, plus monitoring.",
  alternates: { canonical: "/tools" },
};

function ToolRow({ slug, h1, description, i }: { slug: string; h1: string; description: string; i: number }) {
  return (
    <li className="ck-reveal" style={{ ["--d" as string]: `${(i % 6) * 50}ms` }}>
      <Link href={`/tools/${slug}`} className="group -mx-4 grid gap-x-10 gap-y-1.5 rounded-2xl px-4 py-5 transition-colors hover:bg-yellow md:grid-cols-[1fr_1fr_auto] md:items-center">
        <h3 className="font-display text-[1.5rem] leading-tight sm:text-[1.875rem]">{h1}</h3>
        <p className="text-[1.0625rem] leading-relaxed text-ink-soft">{description}</p>
        <span aria-hidden="true" className="hidden h-11 w-11 place-items-center rounded-full bg-paper text-xl transition-transform group-hover:translate-x-1 group-hover:bg-white md:grid">
          →
        </span>
      </Link>
    </li>
  );
}

export default function ToolsIndex() {
  const free = TOOLS.filter((t) => !t.paid);
  const paid = TOOLS.filter((t) => t.paid);
  const offer = reportOffer();
  return (
    <>
      <PageHero
        art="/art/wrench.webp"
        title="Website checkers"
        lede={
          <>
            <Link href="/#scan" className="underline underline-offset-4">
              Scan your own site free
            </Link>
            , no account needed. Each checker below is the same scan, explained for one job. One scan runs every check, so you only need to scan once.
          </>
        }
      />
      <div className="mx-auto max-w-[1360px] px-5 md:px-8 lg:px-12">
        <section aria-labelledby="shows" className="pt-12 lg:pt-16">
          <h2 id="shows" className="display text-[1.75rem] sm:text-[2.25rem]">
            What a free scan shows
          </h2>
          <p className="mt-3 max-w-[48rem] text-lg leading-relaxed text-ink-soft">
            Paste your address, no account needed. We read up to {offer.freePages} pages and give you a score, plus your top {offer.freeIssues} fixes with how to fix each one. The full issue list is on the paid plans.{" "}
            <Link href="/sample-report" className="font-bold text-accent underline">
              See a sample report
            </Link>{" "}
            first, or{" "}
            <Link href="/#scan" className="font-bold text-accent underline">
              scan your site free
            </Link>
            .
          </p>
        </section>
        <section aria-labelledby="free" className="pt-12 lg:pt-16">
          <h2 id="free" className="display text-[2.25rem] sm:text-[3rem]">
            Free checks
          </h2>
          <ul className="mt-8">
            {free.map((t, i) => (
              <ToolRow key={t.slug} {...t} i={i} />
            ))}
          </ul>
        </section>
        <section aria-labelledby="paid" className="tile mt-20 bg-cyan px-5 py-12 text-ink sm:px-10 lg:mt-28 lg:py-16">
          <h2 id="paid" className="display text-[2.25rem] sm:text-[3rem]">
            Monitoring
          </h2>
          <p className="mt-3 text-lg font-semibold">On the paid plans: scheduled re-scans and an email when something changes.</p>
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {paid.map((t) => (
              <li key={t.slug}>
                <Link href={`/tools/${t.slug}`} className="ck-lift flex h-full flex-col gap-3 rounded-[26px] bg-white p-6">
                  <h3 className="font-display text-[1.5rem] leading-tight">{t.h1}</h3>
                  <p className="text-[1.0625rem] leading-relaxed text-ink-soft">{t.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <p className="mt-12 text-lg text-ink-soft">
          Exactly how each check works and how the score is calculated:{" "}
          <Link className="font-bold text-accent underline" href="/docs">
            what we check
          </Link>
          .
        </p>
      </div>
    </>
  );
}
