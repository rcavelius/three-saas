import type { Metadata } from "next";
import Link from "next/link";
import { ExampleReport } from "@/components/home/ExampleReport";
import { reportOffer } from "@/lib/offer";

export const metadata: Metadata = {
  title: "Website Audit Report Example with Fixes",
  description: "Explore a sample website health report with a broken ordering link, missing page details and instructions for fixing each finding. Then check your own site.",
  alternates: { canonical: "/sample-report" },
};

export default function SampleReportPage() {
  const offer = reportOffer();
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-8">
      <h1 className="display text-[2.4rem] leading-none sm:text-[3.5rem]">Website audit report example</h1>
      <p className="mt-4 text-lg text-ink-soft">
        In this example, a bakery menu sends customers to a missing order page. Open a finding to see the recommended fix.
      </p>
      <div className="my-6">
        <ExampleReport />
      </div>
      <section className="my-6" aria-labelledby="free-vs-paid">
        <h2 id="free-vs-paid" className="display text-3xl">What the paid report adds</h2>
        <ul className="mt-4 list-disc space-y-2 pl-6">
          <li>The free scan covers up to {offer.freePages} pages and lists your top {offer.freeIssues} issues.</li>
          <li>
            The {offer.price} {offer.name} pass lists every issue with its fix, scans up to {offer.pagesPerScan} pages
            {offer.pdf ? " and includes a PDF" : ""}, for {offer.duration}.
          </li>
          <li>Monitoring plans from {offer.soloPrice}/month re-scan on a schedule and email you when something changes.</li>
        </ul>
        <p className="mt-4"><Link href="/pricing" className="font-bold underline">See pricing and plans</Link></p>
      </section>
      <section className="my-6" aria-labelledby="one-check">
        <h2 id="one-check" className="display text-3xl">Only need one check?</h2>
        <p className="mt-3">
          Each free checker runs the same scan and starts with the problem you are chasing:{" "}
          <Link href="/tools/broken-link-checker" className="font-bold underline">broken links</Link>,{" "}
          <Link href="/tools/mixed-content-checker" className="font-bold underline">mixed content</Link>,{" "}
          <Link href="/tools/canonical-tag-checker" className="font-bold underline">canonical tags</Link> or{" "}
          <Link href="/tools/image-alt-text-checker" className="font-bold underline">image alt text</Link>.
        </p>
      </section>
      <section className="tile bg-yellow px-6 py-7" aria-labelledby="check-your-site">
        <h2 id="check-your-site" className="display text-3xl">Check your own website</h2>
        <p className="my-4">
          Scan up to {offer.freePages} pages and see your top {offer.freeIssues} fixes free.
          The {offer.price} pass unlocks the full issue list for {offer.duration}.
        </p>
        <p className="mb-4 font-bold">No account needed. A scan takes about a minute.</p>
        <Link href="/#scan" className="btn-primary inline-flex">Scan my site for free</Link>
      </section>
    </article>
  );
}
