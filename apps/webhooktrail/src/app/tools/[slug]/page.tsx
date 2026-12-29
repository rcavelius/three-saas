import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CreateEndpointButton } from "@/components/CreateEndpointButton";
import { PassBuyButton } from "@/components/pass/PassPaywall";
import { JsonLd } from "@/components/JsonLd";
import { TOOLS, freePlanFacts, getTool, passAddsNote, replayFromPrice, replayPassNote, replayPlanNames } from "@/content/tools";
import { CATALOG } from "@/lib/plans";
import { PageHead } from "@/components/grid/PageHead";

export function generateStaticParams() {
  return TOOLS.map((t) => ({ slug: t.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = getTool(slug);
  if (!t) return { title: "Not found", robots: { index: false } };
  return {
    title: t.title,
    description: t.description,
    alternates: { canonical: `/tools/${t.slug}` },
    openGraph: { type: "website", title: t.h1, description: t.description, url: `/tools/${t.slug}` },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = getTool(slug);
  if (!t) notFound();
  const others = TOOLS.filter((o) => o.slug !== t.slug);
  const base = (process.env.APP_URL || "http://localhost:3003").replace(/\/$/, "");
  const url = `${base}/tools/${t.slug}`;
  const paidOnly = t.feature === "replay";
  const providerTester = t.slug.endsWith("-webhook-tester") && t.feature === "inspector";
  const captureExample = providerTester || ["request-bin", "send-test-webhook", "webhook-catcher"].includes(t.slug);

  return (
    <div className="g-frame">
      <PageHead
        word="Tools"
        wordHref="/tools"
        title={t.h1}
        lead={
          <>
            <div data-testid={providerTester ? "provider-cta" : "tool-cta"} className="mb-5 grid gap-2">
              <p data-testid="no-account-line" className="font-mono text-[12px] leading-[18px] text-signal">
                {paidOnly ? "Capture step: free, no account needed" : "Free, no account needed: create an endpoint now"}
              </p>
              <CreateEndpointButton />
              <p className="text-[13px] leading-[20px] text-fg-dim">
                {paidOnly
                  ? "One click, no account needed, to capture a request: the next screen shows your capture URL. Replaying it later needs an account."
                  : "One click, no account needed: your test URL appears right away, and each request sent to it shows up live on that same page in the inspector."}
              </p>
              {captureExample && (
                <p data-testid="after-click" className="font-mono text-[12px] leading-[18px] text-fg-dim">
                  Right after the click: your capture URL (any method and sub-path work), a copy button and a ready curl command. The first request shows up in the inspector within about two seconds.
                </p>
              )}
            </div>
            {t.firstSteps && (
              <div data-testid="first-steps" className="mb-4 border border-line p-3">
                <p className="font-mono text-[12px] leading-[18px] text-signal">Send your first test event</p>
                <ol className="mt-2 grid list-decimal gap-1 pl-5 text-[13.5px] leading-[20px]">
                  {t.firstSteps.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ol>
                <p className="mt-2 text-[13px] text-fg-dim">
                  Just want to see a capture first? <Link href="/tools/request-bin" className="underline">Open the no-account request bin</Link>.
                </p>
              </div>
            )}
            <p>{t.intro}</p>
            {paidOnly && (
              <div data-testid="replay-example" className="mt-4 border border-line p-3 font-mono text-[12px] leading-[18px]">
                <p className="text-fg-dim">Example only, not a real request: a captured delivery, replayed to your verified destination with 3 attempts</p>
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words">{`POST /h/your-slug
content-type: application/json

{"event":"order.paid","id":"evt_123"}`}</pre>
                <p className="mt-3 text-fg-dim">Replay history (audit): what the inspector then lists for each attempt</p>
                <div className="overflow-x-auto">
                  <table className="mt-1 w-full min-w-[320px] text-[11.5px]">
                    <thead>
                      <tr className="text-left text-fg-dim">
                        <th className="py-1 pr-3 font-normal">destination</th>
                        <th className="py-1 pr-3 font-normal">try</th>
                        <th className="py-1 font-normal">result</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-line">
                        <td className="py-1 pr-3 break-all">https://staging.example.com/hooks</td>
                        <td className="py-1 pr-3">1/3</td>
                        <td className="py-1 text-err">failed 500</td>
                      </tr>
                      <tr className="border-t border-line">
                        <td className="py-1 pr-3 break-all">https://staging.example.com/hooks</td>
                        <td className="py-1 pr-3">2/3</td>
                        <td className="py-1 text-ok">delivered 200</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-fg-dim">The inspector also shows who replayed it, when, and how many milliseconds each attempt took. Retries stop at the first 2xx.</p>
              </div>
            )}
            {captureExample && (
              <div data-testid="sample-capture" className="mt-4 border border-line p-3 font-mono text-[12px] leading-[18px]">
                <p className="text-fg-dim">Example only, not a real request: what the inspector shows for each request sent to your URL</p>
                <p className="mt-2 break-all font-semibold">
                  <span className="mr-2 border border-line px-1.5">POST</span>/h/your-slug
                </p>
                <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-[11.5px]">
                  <div><dt className="text-fg-dim">received</dt><dd>time and how long ago</dd></div>
                  <div><dt className="text-fg-dim">size</dt><dd>body size in bytes</dd></div>
                  <div className="min-w-0"><dt className="text-fg-dim">content-type</dt><dd className="truncate">application/json</dd></div>
                  <div><dt className="text-fg-dim">source ip</dt><dd>the sender&apos;s address</dd></div>
                </dl>
                <p className="mt-2 text-fg-dim">Headers: every header the sender sent, secrets masked until you reveal them</p>
                <p className="mt-2 text-fg-dim">Body</p>
                <pre className="overflow-x-auto whitespace-pre-wrap break-words">{`{"event":"order.paid","id":"evt_123"}`}</pre>
                <p className="mt-2 text-fg-dim">Then: copy as cURL, or replay it to a URL you verified (replay needs a paid plan or pass).</p>
              </div>
            )}
            {t.samplePayload && (
              <div data-testid="sample-payload" className="mt-4 border border-line p-3 font-mono text-[12px] leading-[18px]">
                <p className="text-fg-dim">{t.samplePayload.caption}</p>
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words">{t.samplePayload.body}</pre>
                <p className="mt-2 text-fg-dim">
                  Want the real one? <Link href="/tools/request-bin" className="underline">Capture a real request</Link>, no account needed.
                </p>
              </div>
            )}
            {providerTester && passAddsNote && (
              <p data-testid="pass-adds" className="mt-3 text-[13px] leading-[20px] text-fg-dim">
                {passAddsNote} <Link href="/pricing" className="underline">See pricing</Link>.
              </p>
            )}
          </>
        }
        aside={
          <div className="w-full self-stretch font-mono">
            <p className="text-[12px] leading-[18px] text-fg-dim">
              uses · <span className="text-signal">{t.featureName}</span>
              {paidOnly ? ` · ${replayPlanNames} plans, from ${replayFromPrice}${replayPassNote ? `, or ${replayPassNote}` : ""}` : " · free, no account needed"}
            </p>
        {paidOnly && (
            <p className="mt-4 text-[13px] text-fg-muted">
              Replay needs a captured request to send. Capturing one takes a single click on Create endpoint, then send anything to the URL it gives you. The request appears live in the inspector with its method, headers and body, ready to replay once you have an account.
            </p>
          )}
        <div className="mt-4 flex flex-wrap items-start gap-3">
            {paidOnly ? (
              <>
                <PassBuyButton reason="replay" />
                <Link className="btn-cut btn-cut-ghost" href="/pricing">
                  See pricing
                </Link>
              </>
            ) : (
              <>
                <Link className="btn-cut btn-cut-ghost" href="/pricing">
                  See pricing
                </Link>
              </>
            )}
          </div>
          {!paidOnly && (
            <p data-testid="free-covers" className="mt-3 text-[13px] leading-[20px] text-fg-muted">
              What free covers before you pay for anything: {freePlanFacts.replace(/^The Free plan needs no account: /, "")}
            </p>
          )}
          {!paidOnly && (
            <p data-testid="after-capture" className="mt-2 text-[13px] leading-[20px] text-fg-muted">
              After your first capture: open it in the inspector, copy it as cURL, and when you want to send it again, <Link href="/pricing" className="underline">replay it to a destination you verified</Link> (replay needs a paid plan or pass).
            </p>
          )}
          {paidOnly && (
            <div className="mt-4 grid gap-3">
              <p className="text-[13px] text-fg-muted">
                Step 1 is free: create an endpoint above and capture a request, no account needed. To replay it, <Link href="/signup" className="underline">create a free account</Link>, claim the endpoint and verify your destination.
              </p>
            </div>
          )}
          </div>
        }
      />

      <div className="g-row grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="g-x hidden p-4 md:p-6 lg:block">
          <p className="g-cap text-fg-dim">On this page</p>
          <ul className="mt-3 grid gap-2 font-mono text-[13px]">
            <li><a className="hover:text-signal" href="#how">How to do it</a></li>
            <li><a className="hover:text-signal" href="#questions">Questions</a></li>
            <li><a className="hover:text-signal" href="#read">Read more</a></li>
          </ul>
        </div>
        <div className="g-x px-4 pb-10 md:px-8">
      <article className="prose-doc">
        <h2 id="how">How to do it</h2>
        <ol className="list-decimal pl-5 my-3 grid gap-1">
          {t.howTo.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>

        <h2 id="questions">Questions</h2>
        {t.faq.map((f) => (
          <div key={f.q}>
            <h3>{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}

        <h2 id="read">Read more</h2>
        <ul>
          {t.links.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
          <li>
            <Link href="/pricing">Pricing: Free, {CATALOG.plans.filter((p) => p.priceMonthlyCents > 0).map((p) => p.name).join(" and ")}</Link>
          </li>
          <li>
            <Link href="/signup">Create an account to keep endpoints in a workspace</Link>
          </li>
        </ul>
      </article>

      </div>
      </div>

      <section aria-labelledby="more" className="mt-12 border-t border-line md:mt-16">
        <h2 id="more" className="border-b border-line px-4 py-4 font-[family-name:var(--font-pixel)] text-[26px] font-bold uppercase leading-none md:px-5 md:text-[34px]">
          More tools
        </h2>
        <ul className="g-row grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/tools/${o.slug}`} className="g-link flex min-h-[52px] items-center justify-between gap-3 px-4 py-3 text-[13.5px] font-semibold md:px-5">
                {o.h1}
                <span aria-hidden="true" className="arr">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              name: "WebhookTrail",
              url,
              applicationCategory: "DeveloperApplication",
              operatingSystem: "Any (web browser)",
              offers: CATALOG.plans.map((p) => ({
                "@type": "Offer",
                name: p.name,
                price: (p.priceMonthlyCents / 100).toFixed(2),
                priceCurrency: "USD",
              })),
            },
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
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Tools", item: `${base}/tools` },
                { "@type": "ListItem", position: 2, name: t.h1, item: url },
              ],
            },
          ],
        }}
      />
    </div>
  );
}

