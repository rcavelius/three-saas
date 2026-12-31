import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cleaner } from "@/components/Cleaner";
import { JsonLd } from "@/components/JsonLd";
import { PageHero } from "@/components/PageHero";
import { ToolSampleBox } from "@/components/ToolSampleBox";
import { toolSample } from "@/content/tool-samples";
import { TOOLS, getTool, mergeToolExample, toolExample } from "@/content/tools";
import { templatesForTool } from "@/content/templates";
import { TemplateStrip } from "@/components/templates/TemplateStrip";
import { formatBytes } from "@/lib/limits";
import { breadcrumbLd } from "@/lib/seo";
import { appUrl } from "@/lib/site";
import { freeProcessingLimits, passOffer, upgradeOffers } from "@/server/plans";

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = getTool(slug);
  if (!t) return {};
  return pageMeta({ title: `${t.title} · GridRinse`, absoluteTitle: true, description: t.description, path: `/tools/${t.slug}`, toolSlug: t.slug });
}

function Table({ table, label }: { table: { columns: string[]; rows: string[][] }; label: string }) {
  return (
    <div className="card-pop overflow-hidden">
      <p className={`border-b-[3px] border-ink px-4 py-2 text-[17px] font-extrabold ${label.startsWith("After") ? "bg-mint" : "bg-pink"}`}>{label}</p>
      <div className="overflow-x-auto p-2.5">
        <table className="w-full border-collapse bg-surface font-mono text-[12.5px]">
          <thead>
            <tr>
              {table.columns.map((h) => (
                <th key={h} scope="col" className="border border-rule bg-sunken px-2 py-1 text-left font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j} className="whitespace-pre border border-rule px-2 py-1">
                    {c === "" ? " " : c.replace(/ /g, "·").replace(/​/g, "␣")}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// FAQ answers name related pages as "(/tools/slug)"; show those as real links.
function FaqAnswer({ text }: { text: string }) {
  const parts = text.split(/\((\/(?:tools|guides)\/[a-z0-9-]+)\)/);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i}>
            (<Link href={part} className="font-semibold underline underline-offset-2">{part}</Link>)
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = getTool(slug);
  const fitTemplates = t ? templatesForTool(t.slug) : [];
  if (!t) notFound();
  const ex = toolExample(t);
  const isMerge = t.slug === "merge-csv-files" || t.slug === "merge-excel-files";
  const at = TOOLS.findIndex((x) => x.slug === t.slug);
  // Hand-picked next steps for pages that follow each other in a real cleanup; others rotate through neighbours.
  const NEXT: Record<string, string[]> = {
    "clean-numbers-csv": ["convert-parentheses-negative-numbers-csv", "rename-columns-csv", "remove-duplicates-csv"],
    "rename-columns-csv": ["clean-numbers-csv", "reorder-columns-csv", "remove-duplicates-csv"],
  };
  const USE_WHEN: Record<string, [string, string][]> = {
    "clean-numbers-csv": [
      ["convert-parentheses-negative-numbers-csv", "use this when your amounts show negatives as (45.00)."],
      ["convert-european-numbers-csv", "use this when numbers look like 1.234,50 with a decimal comma."],
      ["round-numbers-csv", "use this when you need a fixed number of decimals."],
    ],
    "rename-columns-csv": [
      ["reorder-columns-csv", "use this when only the column order is wrong."],
      ["clean-csv-headers", "use this when the header text just needs tidying (spaces, case)."],
      ["csv-headers-to-snake-case", "use this when a database import wants snake_case names."],
    ],
    "remove-leading-zeros-csv": [
      ["find-replace-csv", "use this when you need a different find-and-replace, not just stripping zeros."],
      ["remove-duplicates-by-column-csv", "use this after the IDs match, to keep one row per ID."],
      ["clean-numbers-csv", "use this when amounts also carry $ signs or commas."],
    ],
  };
  const picked = (NEXT[t.slug] ?? []).flatMap((s) => { const x = TOOLS.find((y) => y.slug === s); return x ? [{ slug: x.slug, label: x.h1 }] : []; });
  const nextTools = picked.length ? picked : [1, 2, 3].flatMap((n) => { const x = TOOLS[(at + n) % TOOLS.length]; return x ? [{ slug: x.slug, label: x.h1 }] : []; });
  const others = TOOLS.filter((o) => o.slug !== t.slug);
  const base = appUrl();
  const sample = toolSample(t);
  const offers = upgradeOffers();
  const cut = t.intro.search(/[.!?]\s/);
  const introFirst = cut === -1 ? t.intro : t.intro.slice(0, cut + 1);
  const introRest = cut === -1 ? "" : t.intro.slice(cut + 1).trim();
  const pro = offers.find((o) => o.planId === "pro");
  const flTop = freeProcessingLimits();
  const freeNote = [flTop.downloadRows > 0 ? `up to ${flTop.downloadRows.toLocaleString("en-US")} rows` : "", flTop.downloadsPerDay > 0 ? `${flTop.downloadsPerDay} cleaned download${flTop.downloadsPerDay === 1 ? "" : "s"} a day` : ""].filter(Boolean).join(", ");
  const freeNoteText = freeNote ? ` and cleaned downloads are free for ${freeNote}` : "";

  return (
    <article>
      <PageHero eyebrow="Free tool · no upload · no account" title={t.h1} art="mascot-wave">
        <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-ink-2">{introFirst}</p>
      </PageHero>

      <ToolSampleBox note={`Drop a file, see the result in seconds. No file handy? Use “${isMerge ? "Combine the 2 sample files now" : "Clean the sample now"}”. Free, no account. Your file stays in your browser. You see the changes first, then download the cleaned copy (your original is never changed); the preview is free${freeNoteText}.`} files={sample.files.map((f) => f.name)} xlsxName={sample.xlsx ? sample.files[0]!.name.replace(/\.csv$/, ".xlsx") : undefined}
        {...(isMerge ? { chooseLabel: "Choose two or more files", sampleLabel: "Combine the 2 sample files now" } : {})}
      />

      {!isMerge && ex.before.columns.length > 0 && (
        <section aria-label="Example before and after" className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
          <p className="mb-3 text-[15px] text-ink-2">
            <strong>Example</strong> (made-up rows): {t.example.note}
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <Table table={ex.before} label="Before" />
            <Table table={ex.after} label="After" />
          </div>
          {t.walkthrough && (
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-[15px] text-ink-2" data-testid="tool-walkthrough">
              {t.walkthrough.map((w) => (
                <li key={w}><FaqAnswer text={w.replace(/ (\/(?:tools|guides)\/[a-z0-9-]+)/g, " ($1)")} /></li>
              ))}
            </ol>
          )}
          {USE_WHEN[t.slug] && (
            <ul className="mt-3 space-y-1 text-[15px] text-ink-2" data-testid="tool-use-when">
              {USE_WHEN[t.slug]!.map(([s, note]) => {
                const x = TOOLS.find((y) => y.slug === s);
                return x ? (
                  <li key={s}>
                    <Link href={`/tools/${s}`} className="font-semibold underline underline-offset-2">{x.h1}</Link>: {note}
                  </li>
                ) : null;
              })}
            </ul>
          )}
        </section>
      )}

      {isMerge && (() => {
        const m = mergeToolExample();
        return (
          <section aria-label="Example before and after" className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
            <p className="mb-3 text-[15px] text-ink-2">
              <strong>Example</strong> (made-up rows): two files with the columns in a different order become one table. Columns are matched by name, and a source_file column records where each row came from.
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-4">
                {m.files.map((f) => (
                  <Table key={f.name} table={f.table} label={`Before: ${f.name}`} />
                ))}
              </div>
              <Table table={m.after} label="After: one file" />
            </div>
          </section>
        );
      })()}

      <div className="pt-6 sm:pt-8">
        <Cleaner nextTools={nextTools} freeLimits={freeProcessingLimits()} offers={offers} pass={passOffer()} sample={{ files: sample.files, steps: sample.steps }} />
      </div>

      {(() => {
        const fl = freeProcessingLimits();
        const pass = passOffer();
        const rowsTxt = fl.downloadRows > 0 ? `up to ${fl.downloadRows.toLocaleString("en-US")} rows` : "";
        const dayTxt = fl.downloadsPerDay > 0 ? `${fl.downloadsPerDay} cleaned download${fl.downloadsPerDay === 1 ? "" : "s"} a day` : "";
        const freeTxt = [rowsTxt, dayTxt].filter(Boolean).join(", ");
        return (
          <p className="mx-auto mt-4 max-w-5xl px-4 text-[15px] text-ink-2 sm:px-6" data-testid="tool-next-step">
            <strong>What you get:</strong> the preview and the sample run are free{freeTxt ? `, and so are cleaned downloads of ${freeTxt}` : ""}. A bigger file?{" "}
            {pass && (
              <>
                The ${pass.price} day pass lifts the limits for {pass.durationHours} hours with no subscription, or{" "}
              </>
            )}
            <Link href="/pricing" className="font-semibold underline underline-offset-2">compare plans</Link>.
            {(t.slug === "remove-duplicates-csv" || t.slug === "rename-columns-csv") && (
              <>
                {" "}
                {t.slug === "remove-duplicates-csv"
                  ? "Finding the duplicates and seeing the removed rows is free at any size the preview handles."
                  : "Seeing the renamed columns on your own file is free, with no account."}{" "}
                You only need a plan when you want to download more than the free limit, or run a bigger file or many files at once.
              </>
            )}
          </p>
        );
      })()}

      <p className="mx-auto mt-4 max-w-5xl px-4 text-[15px] text-ink-2 sm:px-6">
        What happens to your file: it is opened in your browser and not uploaded. {t.slug === "remove-duplicates-csv" ? "You see the cleaned rows, the original and the removed rows before you download a new file; your original is not changed." : "You review the result before you download a new file; your original is not changed."}
        {t.slug === "remove-duplicates-csv" && (
          <>
            {" "}Cleaning a product list? See <Link href="/tools/remove-duplicate-skus-csv" className="underline">remove duplicate SKUs or product IDs</Link>. Orders export? See <Link href="/tools/remove-duplicate-order-ids-csv" className="underline">remove duplicate order IDs</Link>.
          </>
        )}
        {isMerge && (
          <>
            {" "}After merging, <Link href="/tools/remove-duplicates-csv" className="underline">remove duplicate rows</Link> from the combined file. {t.slug === "merge-csv-files" ? <>Merging Excel workbooks? See <Link href="/tools/merge-excel-files" className="underline">merge Excel files</Link>.</> : <>Working with CSV exports? See <Link href="/tools/merge-csv-files" className="underline">merge CSV files</Link>.</>}
          </>
        )}
      </p>

      {fitTemplates.length > 0 && (
        <p className="mx-auto mt-2 max-w-5xl px-4 text-[15px] text-ink-2 sm:px-6">
          Cleaned file ready? Put it to work in a ready-made workbook:{" "}
          {fitTemplates.slice(0, 2).map((tpl, i) => (
            <span key={tpl.slug}>
              {i > 0 && " or "}
              <Link href={`/templates/${tpl.slug}`} className="font-semibold underline underline-offset-2">
                {tpl.h1}
              </Link>
            </span>
          ))}{" "}
          (Excel and Google Sheets, one-time purchase).
        </p>
      )}

      {t && fitTemplates.length === 0 && (
        <p className="mx-auto mt-2 max-w-5xl px-4 text-[15px] text-ink-2 sm:px-6">
          Cleaned file ready? Browse the{" "}
          <Link href="/templates" className="font-semibold underline underline-offset-2">
            ready-made workbooks
          </Link>{" "}
          (Excel and Google Sheets, one-time purchase) or try{" "}
          <Link href="/tools" className="font-semibold underline underline-offset-2">
            another free tool
          </Link>
          .
        </p>
      )}

      <div className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <section aria-labelledby="howto" className="mt-14">
          <h2 id="howto" className="display text-[1.9rem] sm:text-[2.3rem]">
            How to do it
          </h2>
          {introRest && <p className="mt-3 text-[16px] leading-relaxed text-ink-2">{introRest}</p>}
          <ol className="mt-4 list-decimal space-y-2 pl-6 text-[16px] leading-relaxed">
            {t.howTo.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="mt-3 text-[15px] text-ink-2">
            The step that does this is called <strong>{t.stepName}</strong>. Your file is read by your browser and never sent to our servers.
          </p>
        </section>

        <section aria-labelledby="faq" className="mt-12">
          <h2 id="faq" className="display text-[1.9rem] sm:text-[2.3rem]">
            Questions
          </h2>
          <div className="mt-4 space-y-3">
            {t.faq.map((f) => (
              <details key={f.q} className="card-pop px-5 py-3">
                <summary className="cursor-pointer text-[16px] font-bold">{f.q}</summary>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-2"><FaqAnswer text={f.a} /></p>
              </details>
            ))}
          </div>
        </section>

        <TemplateStrip
          templates={templatesForTool(t.slug)}
          heading="Spreadsheet templates that fit"
          intro="Cleaned your export? Drop it into a ready-made Excel and Google Sheets template. One-time purchase, instant download."
        />

        <section aria-labelledby="more" className="mt-12">
          <h2 id="more" className="display text-[2.2rem]">
            More free cleanup tools
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/tools/${o.slug}`} className="lift inline-block rounded-full border-[3px] border-ink bg-surface px-3.5 py-1.5 text-[15px] font-bold shadow-[3px_3px_0_#0a0a0a] hover:bg-mint">
                  {o.h1}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[15px]">
            {t.guide && (
              <>
                <Link href={t.guide.href} className="font-semibold underline underline-offset-2">
                  {t.guide.label}
                </Link>
                {" · "}
              </>
            )}
            {pro && (
              <Link href="/pricing" className="font-semibold underline underline-offset-2">
                {pro.planName}: files up to {formatBytes(pro.maxFileBytes).replace(/\.0 /, " ")}, {pro.maxFiles} files at once, {pro.savedWorkflows} saved workflows (${pro.priceMonthly}/month)
              </Link>
            )}
          </p>
        </section>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "FAQPage",
              mainEntity: t.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
            },
            {
              "@type": "HowTo",
              name: t.h1,
              step: t.howTo.map((s, i) => ({ "@type": "HowToStep", position: i + 1, text: s })),
            },
            {
              "@type": "WebApplication",
              name: "GridRinse",
              url: `${base}/tools/${t.slug}`,
              applicationCategory: "BusinessApplication",
              operatingSystem: "Any (web browser)",
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            },
            breadcrumbLd(base, [
              ["Home", "/"],
              ["Tools", "/tools"],
              [t.h1, `/tools/${t.slug}`],
            ]),
          ],
        }}
      />
    </article>
  );
}
