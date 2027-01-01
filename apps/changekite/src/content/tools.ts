/**
 * One landing page per search people actually type ("broken link checker", "robots.txt checker", ...). Each page
 * names the scanner checks (CheckId) and rule ids that do the job, and every number on it comes from the scanner's
 * FREE_LIMITS or the billing catalog, so a page can only promise what the scanner does. tools.test.ts pins this.
 */
import { CHANGEKITE_CATALOG, getPass, paidPlans, type PlanDef } from "@repo/billing";
import type { CheckId } from "@/lib/scanner/types";
import type { ChangeKind } from "@/lib/monitoring/diff";
import { FREE_LIMITS } from "@/lib/scanner/scan";
import { price } from "@/lib/marketing";

export interface ToolPage {
  slug: string;
  /** <title>: the phrase people type. */
  title: string;
  h1: string;
  description: string;
  intro: string;
  /** Scanner checks that do the job (ids from scanner/types CheckId; rendered with their /docs explanation). */
  checks: CheckId[];
  /** Issue rule ids the page talks about; each must exist in the scanner source. */
  rules: string[];
  /** Monitoring pages: the change kinds that trigger an alert email (monitoring/diff ChangeKind). */
  alertKinds?: ChangeKind[];
  /** True when the job needs a paid plan (scheduled monitoring); the page then leads with plans, not the free scan. */
  paid?: boolean;
  howTo: string[];
  faq: { q: string; a: string }[];
  guide?: { href: string; label: string };
  /** Neighbouring checkers on the same topic, linked under the guide line. */
  also?: { href: string; label: string }[];
}

const L = FREE_LIMITS;
const plans = paidPlans(CHANGEKITE_CATALOG);
const cheapest: PlanDef = [...plans].sort((a, b) => a.priceMonthlyCents - b.priceMonthlyCents)[0]!;
const fastest: PlanDef = [...plans].sort((a, b) => (a.limits.scanFrequencyHours ?? 0) - (b.limits.scanFrequencyHours ?? 0))[0]!;
const planLine = (p: PlanDef) =>
  `${p.name} (${price(p)}/month): ${p.limits.sites} site${p.limits.sites === 1 ? "" : "s"}, up to ${p.limits.pagesPerScan!.toLocaleString("en-US")} pages per scan, re-scanned every ${p.limits.scanFrequencyHours} hours`;
/** "Solo ($19/month): 3 sites, ... or Agency ($79/month): ..." from the catalog. */
export const PLAN_SUMMARY = plans.map(planLine).join("; ");
export const FROM_PRICE = `${price(cheapest)}/month`;

const pass = getPass(CHANGEKITE_CATALOG, "report")!;
const freeIssues = CHANGEKITE_CATALOG.plans.find((p) => p.id === CHANGEKITE_CATALOG.freePlanId)!.limits.reportIssues!;
/** "$9" */
export const PASS_PRICE = `$${(pass.priceCents / 100).toFixed(pass.priceCents % 100 ? 2 : 0)}`;
const passDays = pass.durationHours / 24;
/** Shared FAQ on every free tool page: what the free report shows and what the pass adds. */
const FREE_REPORT_FAQ = {
  q: "What does the free scan show?",
  a: `The score, the result of every check and the ${freeIssues} most severe issues with how to fix them. The ${pass.name} pass (${PASS_PRICE} once, no subscription, no account) unlocks every issue with its page and fix on every report for ${passDays} days, scans of up to ${pass.limits.pagesPerScan} pages and PDF export.`,
};

const freeScope = `A free scan reads up to ${L.maxPages} pages, ${L.maxDepth} clicks deep from the address you enter, and stops after about ${Math.round(L.timeBudgetMs / 1000)} seconds.`;

export const TOOLS: ToolPage[] = [
  {
    slug: "sitemap-xml-invalid-checker",
    title: "Sitemap.xml could not be parsed? Free sitemap XML checker",
    h1: "Sitemap that is not valid XML: HTML page, wrong root or missing <loc>",
    description:
      "Find a sitemap.xml that cannot be parsed: HTML served instead of XML, unbalanced tags, a wrong root element or entries without <loc>. Free scan, no account.",
    intro:
      "Search engines ignore a sitemap they cannot read. ChangeKite fetches your sitemap and parses it, and warns with \u201cThe sitemap could not be parsed\u201d plus the reason: the file is empty, an HTML page came back instead of XML, the XML is not well-formed (unbalanced tags), the root element is not <urlset> or <sitemapindex>, or some entries have no <loc>.",
    checks: ["sitemap"],
    rules: ["sitemap-invalid"],
    howTo: [
      "Enter your homepage above (not the sitemap URL) and run the scan.",
      "Open XML sitemap in the report and read the warning \u201cThe sitemap could not be parsed\u201d: the detail line gives the reason.",
      "Serve valid XML with a <urlset> (or <sitemapindex>) root using the sitemaps.org schema, with one <loc> per <url>.",
      "Scan again to confirm the warning is gone.",
    ],
    faq: [
      { q: "Why would /sitemap.xml return HTML?", a: "Often a catch-all route or a CMS error page answers at that address. ChangeKite reports it as \u201cAn HTML page was returned instead of XML\u201d." },
      { q: "How serious is it?", a: "It is reported as a warning." },
      { q: "Does it also check what the sitemap lists?", a: "Yes. The same XML sitemap check reports an empty sitemap, one over 50,000 URLs and URLs on another host. See the sitemap checker." },
    ],
    guide: { href: "/tools/sitemap-checker", label: "Run the full XML sitemap check" },
  },
  {
    slug: "sitemap-wrong-host-checker",
    title: "Sitemap lists www or http URLs? Free sitemap host checker",
    h1: "Sitemap URLs on the wrong host (www, non-www or http)",
    description:
      "Find sitemap entries that point to a different host than your site, such as www vs non-www or an old domain. Free scan, no account needed.",
    intro:
      "A sitemap should list URLs on the same host it is served from. After a move to www, a new domain or HTTPS, a generator often keeps writing the old host. ChangeKite reads your sitemap, compares the hosts of the URLs it samples with your site's host, and warns when they differ, showing example URLs.",
    checks: ["sitemap"],
    rules: ["sitemap-off-host", "sitemap-bad-urls", "sitemap-invalid"],
    howTo: [
      "Enter your homepage above (not the sitemap URL) and run the scan.",
      "Open XML sitemap in the report: a warning about URLs on a different host shows up to three example URLs.",
      "Change the base or site URL setting of your sitemap generator to the host your site really uses, then regenerate the sitemap.",
      "Scan again to confirm the warning is gone.",
    ],
    faq: [
      { q: "Does it check every URL in the sitemap?", a: "No. It samples a few listed URLs, so one example in the report usually means the generator uses the wrong host for the whole file." },
      { q: "Is www versus non-www a different host?", a: "Yes. www.example.com and example.com are different hosts. If your site redirects one to the other, list only the final one." },
      { q: "How serious is it?", a: "It is reported as a warning. Listed URLs that redirect or error are reported separately as sitemap URLs that do not return 200." },
    ],
    guide: { href: "/guides/sitemap-urls-redirect-or-404", label: "Guide: sitemap URLs that redirect or return 404" },
  },
  {
    slug: "broken-link-checker",
    title: "Free broken link checker: find dead links on your website",
    h1: "Broken link checker",
    description:
      "Find broken links on your website. The free scan tests every link, counts the dead ones and shows the worst; the full list with the page each is on is in the report.",
    intro:
      "Enter your homepage and ChangeKite follows the links on your site the way a crawler does. Every internal link is tested, outbound links are checked too, and each broken one is listed with its HTTP status and the pages that link to it, so you know exactly what to edit.",
    checks: ["internal-links", "external-links"],
    rules: ["internal-link-broken", "internal-link-unreachable", "external-link-broken", "external-link-server-error", "external-link-dns", "external-link-unverified"],
    howTo: [
      "Type your homepage address in the box above and start the scan.",
      "Open the Internal links and External links sections of the report.",
      "For each broken link, edit the page listed under “Linked from”: point the link at the right URL, restore the page, or add a 301 redirect.",
      "Scan again to confirm the list is empty.",
    ],
    faq: [
      {
        q: "Which links does it check?",
        a: `Every <a href> on the pages it crawls. Links to your own site are all tested (pages it did not crawl get a light HEAD request, falling back to GET). Up to ${L.maxExternalLinks} unique outbound links per scan are checked as well.`,
      },
      {
        q: "Why is an external link marked “could not verify” instead of broken?",
        a: "Many large sites answer automated requests with 403 or 429 even when the page works in a browser. ChangeKite reports those separately so you are not sent chasing links that are fine.",
      },
      {
        q: "Does it check my whole site?",
        a: `${freeScope} The report says when the page cap or time limit was reached. Paid plans scan up to ${Math.max(...plans.map((p) => p.limits.pagesPerScan ?? 0)).toLocaleString("en-US")} pages.`,
      },
    ],
    guide: { href: "/guides/find-and-fix-broken-links", label: "Guide: how to find and fix broken links" },
  },
  {
    slug: "find-404-pages",
    title: "Find 404 pages on your website (free 404 checker)",
    h1: "Find the 404 pages on your website",
    description:
      "Find links on your site that lead to 404 Not Found and other error pages. Free scan, no account; the full report lists each dead URL and the pages linking to it.",
    intro:
      "A 404 usually means a page was moved or deleted and something still links to it. ChangeKite crawls your site, records the status of every internal URL it finds, and lists each one that answers 404, 410 or a server error, together with the pages that link to it.",
    checks: ["internal-links", "status"],
    rules: ["internal-link-broken", "start-error-status"],
    howTo: [
      "Enter your homepage above and run the free scan.",
      "In the report, open Internal links: every “Broken internal link (404)” entry is a URL on your site that returns an error.",
      "Fix the links on the pages shown under “Linked from”, or add a 301 redirect from the old address to its replacement.",
    ],
    faq: [
      {
        q: "Will it find 404 pages nothing links to?",
        a: "No. ChangeKite finds pages by following links, so it reports 404s that visitors and search engines can actually reach through your site. URLs only listed in your sitemap are sampled separately by the sitemap check.",
      },
      {
        q: "Is a 404 always critical?",
        a: "In the report, an internal link that returns any 4xx or 5xx status is marked critical, because every visitor who clicks it hits a dead end. Links that need a login (401 or 403) are only a notice.",
      },
      {
        q: "What if my homepage itself returns an error?",
        a: "Then the report leads with a critical “start page returns HTTP …” finding, because nothing else on the site can be reached.",
      },
    ],
    guide: { href: "/guides/find-and-fix-broken-links", label: "Guide: how to find and fix broken links" },
  },
  {
    slug: "redirect-chain-checker",
    title: "Redirect chain checker: find multi-hop redirects on your site",
    h1: "Redirect chain checker",
    description:
      "Find pages that take two or more redirects to load and internal links that point at redirecting URLs. Free scan; the full report lists every hop.",
    intro:
      "http:// to https:// to www to a new slug: each hop costs visitors a round-trip. ChangeKite records every redirect it follows while crawling, lists pages that need two or more hops with the full chain, and points out internal links whose target redirects, so you can link to the final URL directly.",
    checks: ["status", "internal-links"],
    rules: ["redirect-chain", "internal-link-redirect"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "In Page status, each “redirects before reaching the final page” entry shows the whole chain with the status of every hop.",
      "In Internal links, the “targets redirect” entry lists links that should point at their final address.",
      "Change the redirect to go straight to the final URL in one hop, and update the links.",
    ],
    faq: [
      { q: "Is one redirect a problem?", a: "No. A single redirect is normal (for example http:// to https://). ChangeKite reports a chain when a page needs two or more redirects." },
      { q: "Does it show 301 versus 302?", a: "Yes. Each hop in the chain is listed with its URL and HTTP status code." },
      { q: "How serious is it?", a: "Redirect chains and redirecting links are notices: the pages still load, they are just slower and easy to tidy up." },
    ],
    guide: { href: "/tools/internal-links-redirect-checker", label: "Focus on internal links that point at redirecting URLs" },
    also: [
      { href: "/tools/http-to-https-redirect-checker", label: "HTTP to HTTPS redirect checker: does http:// go to https://?" },
      { href: "/tools/internal-links-redirect-checker", label: "Internal links whose target redirects" },
    ],
  },
  {
    slug: "mixed-content-checker",
    title: "Mixed content checker: find http:// resources on https pages",
    h1: "Mixed content checker",
    description:
      "Find scripts, stylesheets, iframes, images and forms loaded over http:// on your https pages. Free scan; the full report lists every insecure URL by page and type.",
    intro:
      "An https page that loads a script or stylesheet over plain http gets it blocked by the browser, and the page can break. ChangeKite reads the HTML of every https page it crawls and lists each http:// resource, split into active content, passive content and form actions.",
    checks: ["mixed-content"],
    rules: ["mixed-content-active", "mixed-content-passive", "mixed-content-form"],
    howTo: [
      "Enter your https homepage above and run the scan.",
      "Open the Mixed content section: each finding names the page and the http:// URLs on it.",
      "Change those URLs to https:// (or to relative URLs), or host the files yourself, then scan again.",
    ],
    faq: [
      {
        q: "Which tags are checked?",
        a: "Active content in script, stylesheet link, iframe, object and embed tags; passive content in img, srcset, audio, video and source; and form actions.",
      },
      { q: "Which findings are critical?", a: "Active content and forms that post over http are critical. Images and media over http are a warning." },
      {
        q: "Does it find mixed content added by JavaScript?",
        a: "No. ChangeKite reads the HTML your server sends and does not run JavaScript, so resources injected later by scripts are not seen.",
      },
    ],
    guide: { href: "/tools/images-loaded-over-http-checker", label: "Only seeing a not-fully-secure warning? Check images and media loaded over http://" },
  },
  {
    slug: "canonical-tag-checker",
    title: "Canonical tag checker: test rel=canonical on every page",
    h1: "Canonical tag checker",
    description:
      "Check the rel=canonical tag on every page of your site: missing, multiple, invalid, cross-host, http, redirecting or broken canonicals, and noindex conflicts.",
    intro:
      "A wrong canonical can quietly drop a page from search results. ChangeKite reads the canonical in each page’s <head> and in the Link HTTP header, resolves it, requests the target without following redirects, and reports anything that sends search engines a mixed signal.",
    checks: ["canonical"],
    rules: [
      "canonical-missing",
      "canonical-multiple",
      "canonical-in-body",
      "canonical-invalid",
      "canonical-cross-host",
      "canonical-http",
      "canonical-noindex-conflict",
      "canonical-redirects",
      "canonical-broken",
    ],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Canonical URLs in the report to see each finding with the page it was found on.",
      "Point each canonical at the final, indexable https URL of the page (usually the page itself), with one tag in <head>.",
    ],
    faq: [
      { q: "Are relative canonical URLs fine?", a: "Yes. They are resolved against the page address (and any <base href>) before they are checked." },
      { q: "What counts as a broken canonical?", a: "A canonical whose target returns 4xx or 5xx. That is critical; a target that redirects is a warning." },
      { q: "Is a missing canonical an error?", a: "It is only a notice. Pages without a canonical work; adding a self-referencing one removes ambiguity about duplicate URLs." },
    ],
    guide: { href: "/guides/noindex-and-canonical-conflict", label: "Guide: page is noindex but has a canonical to another URL" },
  },
  {
    slug: "sitemap-checker",
    title: "XML sitemap checker: validate your sitemap.xml for free",
    h1: "XML sitemap checker",
    description:
      "Find and validate your XML sitemap: parse errors, empty sitemaps, the 50,000 URL limit, URLs on another host, and listed pages that redirect or error.",
    intro:
      "ChangeKite looks for your sitemap in robots.txt, then at /sitemap.xml and /sitemap_index.xml. It checks that the file is a well-formed <urlset> or <sitemapindex>, opens child sitemaps of an index, and samples listed URLs to make sure they really return 200.",
    checks: ["sitemap"],
    rules: ["sitemap-missing", "sitemap-invalid", "sitemap-empty", "sitemap-too-many-urls", "sitemap-off-host", "sitemap-bad-urls"],
    howTo: [
      "Enter your homepage above (not the sitemap URL) and run the scan.",
      "Open XML sitemap in the report: it shows which sitemap was found, how many URLs it lists, and any problems.",
      "Fix the generator or file, and add a Sitemap: line to robots.txt if it is missing.",
    ],
    faq: [
      { q: "Are gzipped sitemaps supported?", a: "Yes. Gzipped sitemap files (.xml.gz) are decompressed and checked the same way." },
      { q: "Does it check every URL in the sitemap?", a: "No. It samples up to five listed URLs and checks that each returns 200 without redirecting and lives on the same host. For a sitemap index it opens up to three child sitemaps." },
      { q: "What if I have no sitemap?", a: "The report gives a warning and explains how to add one. Small, well-linked sites still get crawled, but a sitemap helps new and large sites." },
    ],    guide: { href: "/tools/sitemap-size-limit-checker", label: "Sitemap empty or over 50,000 URLs?" },
  },
  {
    slug: "robots-txt-checker",
    title: "robots.txt checker: is your site blocking search engines?",
    h1: "robots.txt checker",
    description:
      "Check your robots.txt for a stray Disallow: / that blocks every crawler, server errors, a missing file or a missing Sitemap: line. Free, no account needed.",
    intro:
      "One leftover “Disallow: /” from a staging site can take a whole site out of search. ChangeKite fetches /robots.txt, parses it the way RFC 9309 describes (longest match wins, Allow wins ties, * and $ wildcards), and tells you whether it blocks everyone.",
    checks: ["robots"],
    rules: ["robots-blocks-all", "robots-server-error", "robots-missing", "robots-no-sitemap", "robots-blocks-changekite"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open robots.txt in the report: a critical finding means the file blocks all crawlers or the server errors on it.",
      "Remove the blanket Disallow: / (or fix the server error) and add a Sitemap: line pointing to your sitemap.",
    ],
    faq: [
      {
        q: "Does ChangeKite obey my robots.txt?",
        a: "Yes. It follows the rules for ChangeKiteBot, or the * group when there is none, never requests disallowed URLs, and honours a Crawl-delay of up to 5 seconds.",
      },
      { q: "Why is a robots.txt server error critical?", a: "When robots.txt answers with a 5xx error, Google stops crawling the site until it can read the file again." },
      {
        q: "Is robots.txt the same as noindex?",
        a: "No. robots.txt stops crawling; noindex stops indexing. A page blocked by robots.txt can still appear in results, and a crawler that cannot fetch a page never sees its noindex.",
      },
    ],
    guide: { href: "/guides/robots-txt-blocking-search-engines", label: "Guide: robots.txt blocking search engines" },
  },
  {
    slug: "ssl-certificate-checker",
    title: "SSL certificate checker: expiry date, trust and HTTPS redirect",
    h1: "SSL certificate and HTTPS checker",
    description:
      "Check your site's SSL/TLS certificate: trusted, issued for your hostname, days until expiry, plus the http to https redirect and HSTS header. Free scan.",
    intro:
      "An expired certificate turns your whole site into a full-page browser warning. ChangeKite opens a TLS connection to your server, checks that the certificate is trusted and matches your hostname, shows how many days it has left, and checks that http:// redirects to https:// and that HSTS is set.",
    checks: ["https"],
    rules: ["https-missing", "tls-invalid", "tls-expired", "tls-expiring-soon", "tls-expiring", "http-no-redirect", "hsts-missing", "hsts-short"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open HTTPS & certificate in the report to see the issuer, days remaining and any findings.",
      "Renew or fix the certificate, redirect http:// to https://, and add a Strict-Transport-Security header.",
    ],
    faq: [
      { q: "When does expiry become critical?", a: "Within 14 days of expiry (or once expired) it is critical; within 30 days it is a warning." },
      {
        q: "Can it warn me before my certificate expires?",
        a: `Yes, on a paid plan. Monitored sites are re-scanned on a schedule and you get an email when the certificate starts expiring within 14 days or stops being trusted. Plans start at ${FROM_PRICE}.`,
      },
      { q: "Does it check HSTS?", a: "Yes. A missing Strict-Transport-Security header is a warning, and a max-age shorter than six months is a notice." },
    ],
    guide: { href: "/guides/tls-certificate-expiry", label: "Guide: TLS certificate expiry" },
  },
  {
    slug: "title-and-meta-description-checker",
    title: "Title tag and meta description checker for your whole site",
    h1: "Title tag and meta description checker",
    description:
      "Find missing, empty, duplicate, too long or too short page titles and meta descriptions across your site in one scan; the full report lists them page by page.",
    intro:
      "Your title and meta description are the headline and snippet of your search result. ChangeKite reads them on every page it crawls, measures their length, and compares them across pages to find duplicates that make pages hard to tell apart.",
    checks: ["titles", "meta-description"],
    rules: [
      "title-missing",
      "title-empty",
      "title-multiple",
      "title-duplicate",
      "title-too-long",
      "title-too-short",
      "description-missing",
      "description-empty",
      "description-duplicate",
      "description-too-long",
      "description-too-short",
    ],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Page titles and Meta descriptions in the report; each finding names the page.",
      "Write a unique title (roughly 10 to 60 characters) and description (roughly 50 to 160 characters) for each page.",
    ],
    faq: [
      { q: "What length does it flag?", a: "Titles longer than 60 or shorter than 10 characters, and descriptions longer than 160 or shorter than 50 characters, are flagged as notices." },
      { q: "How are duplicates found?", a: "Titles and descriptions are compared across all crawled pages, case-insensitively. Pages marked noindex are left out of the comparison." },
      { q: "Which problems are most serious?", a: "A missing or empty title is critical. A missing, empty or duplicated description, and duplicated titles, are warnings." },
    ],
    guide: { href: "/guides/missing-meta-description", label: "Guide: missing, empty or doubled meta descriptions" },
  },
  {
    slug: "image-alt-text-checker",
    title: "Image alt text checker: find images missing alt attributes",
    h1: "Image alt text checker",
    description:
      "Find every image on your site that has no alt attribute. Free scan; the full report lists them per page and ignores decorative images with alt=\"\".",
    intro:
      "Screen-reader users hear alt text instead of seeing an image; without the attribute many screen readers read out the file name instead. ChangeKite looks at every <img> on the pages it crawls and lists the ones with no alt attribute, page by page.",
    checks: ["images"],
    rules: ["img-alt-missing"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Image alt text in the report: one finding per page lists the images without alt.",
      "Add a short description as alt text, or alt=\"\" if the image is purely decorative.",
    ],
    faq: [
      { q: "Is alt=\"\" flagged?", a: "No. An empty alt is the correct markup for decorative images, so only a missing alt attribute is reported." },
      { q: "Are hidden images checked?", a: "Images marked aria-hidden=\"true\" are skipped." },
      { q: "Is this a full accessibility audit?", a: "No. It checks one thing, alt attributes on images, in the HTML your server sends." },
    ],
    guide: { href: "/tools/decorative-images-empty-alt-checker", label: "Unsure whether an image needs a description or alt=\"\"? Decorative images and alt text" },
    also: [
      { href: "/tools/lazy-loaded-images-alt-text-checker", label: "Lazy-loaded images (data-src) with no alt text" },
      { href: "/tools/images-loaded-over-http-checker", label: "Images loaded over http:// on https pages" },
    ],
  },
  {
    slug: "decorative-images-empty-alt-checker",
    title: "Decorative images and alt text: find <img> tags with no alt at all",
    h1: "Find images that need alt text or an empty alt=\"\"",
    description:
      "Free scan: lists every <img> with no alt attribute so you can decide per image: describe it, or mark it decorative with alt=\"\". Empty alt is not flagged.",
    intro:
      "Every image needs a decision: if it carries meaning, give it a short description; if it is only decoration, give it an empty alt=\"\" so screen readers skip it. The images that fall through are the ones with no alt attribute at all. ChangeKite lists exactly those, page by page, with the image URLs, and leaves images that already have alt=\"\" alone.",
    checks: ["images"],
    rules: ["img-alt-missing"],
    howTo: [
      "Enter your homepage above and run the free scan.",
      "Open Image alt text in the report: each finding names the page and the image URLs that have no alt attribute.",
      "For each image, decide: informative or a link or button means a short description; pure decoration means alt=\"\".",
      "Scan again to confirm the warning for that page is gone.",
    ],
    faq: [
      { q: "Does ChangeKite tell me which images are decorative?", a: "No. It cannot judge what an image means. It lists the images with no alt attribute; you decide whether each one gets a description or alt=\"\"." },
      { q: "Are images that already have alt=\"\" reported?", a: "No. An empty alt is valid markup for decoration, so only a missing alt attribute is reported, as a warning." },
      { q: "Are lazy-loaded images checked?", a: "Images written with a data-src attribute are listed by that URL when they have no src. Images that scripts add after the page loads are not seen, because ChangeKite reads the HTML your server sends." },
    ],
    guide: { href: "/guides/images-missing-alt-text", label: "Read: images missing alt text, what it means and how to fix it" },
    also: [
      { href: "/tools/lazy-loaded-images-alt-text-checker", label: "Lazy-loaded images (data-src) with no alt text" },
      { href: "/tools/image-alt-text-checker", label: "Image alt text checker: every <img> with no alt attribute" },
    ],
  },
  {
    slug: "missing-alt-text-seo-checker",
    title: "Missing alt text checker for SEO: find images with no alt",
    h1: "Find images missing alt text before it costs you in search",
    description:
      "Free scan for SEO: lists the pages on your site with images that have no alt attribute, with the image URLs, so you can add alt text where it matters. No account needed.",
    intro:
      "Search engines use alt text to understand what an image shows, and screen readers read it aloud. Images with no alt attribute give both nothing to work with. ChangeKite crawls your pages, reads every <img> in the HTML your server sends, and gives you one warning per page with the number of images that have no alt attribute and the first few image URLs, so you can fix the pages that matter most first.",
    checks: ["images"],
    rules: ["img-alt-missing"],
    howTo: [
      "Enter your homepage above and run the free scan.",
      "Open Image alt text in the report: each warning names a page and says how many images on it have no alt attribute.",
      "Start with the pages you most want to rank. Describe what each image shows in a short alt text; use alt=\"\" for pure decoration.",
      "Scan again to confirm the warning for that page is gone.",
    ],
    faq: [
      { q: "Does ChangeKite judge whether my alt text is good?", a: "No. It only finds images with no alt attribute at all. Writing a useful description is up to you." },
      { q: "Are images with alt=\"\" reported?", a: "No. An empty alt is valid markup for decorative images, so only a missing alt attribute is reported, as a warning." },
      { q: "Does it check every page of my site?", a: `The free scan reads up to ${L.maxPages} pages, ${L.maxDepth} clicks deep from the address you enter. The ${pass.name} pass (${PASS_PRICE} once) scans up to ${pass.limits.pagesPerScan} pages.` },
    ],
    guide: { href: "/guides/images-missing-alt-text", label: "Read: images missing alt text, what it means and how to fix it" },
    also: [
      { href: "/tools/image-alt-text-checker", label: "Image alt text checker: every <img> with no alt attribute" },
      { href: "/tools/lazy-loaded-images-alt-text-checker", label: "Lazy-loaded images (data-src) with no alt text" },
    ],
  },
  {
    slug: "http-to-https-redirect-checker",
    title: "HTTP to HTTPS redirect checker: does http:// go to https://?",
    h1: "HTTP to HTTPS redirect checker",
    description:
      "Check that your site's http:// address redirects to https://. Free scan: it requests the plain-http homepage without following redirects and reports what comes back.",
    intro:
      "If someone types your domain or follows an old http:// link, your server should answer with a permanent redirect to the https:// address. ChangeKite requests http://your-host/ without following redirects and checks that it points to https://; if it does not, it reports the status code your server returned instead.",
    checks: ["https"],
    rules: ["http-no-redirect", "https-missing", "redirect-chain", "internal-link-redirect"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open HTTPS & certificate in the report: a finding appears if http:// does not redirect to https://.",
      "Add a permanent (301/308) redirect from every http:// URL to its https:// equivalent in your server, CDN or host settings.",
      "Scan again to confirm the finding is gone.",
    ],
    faq: [
      { q: "What does it test exactly?", a: "It requests http://your-host/ without following redirects and checks that the response points to https://. If it does not, the finding shows the status your server returned." },
      { q: "How serious is a missing redirect?", a: "It is a warning. A site with no HTTPS at all is critical." },
      { q: "Does it check every http:// URL?", a: "No. It tests the homepage address. Redirect chains that need two or more hops and internal links whose target redirects are reported separately from the pages it crawls." },
    ],
    also: [
      { href: "/tools/redirect-chain-checker", label: "Redirect chains: pages that need two or more hops" },
      { href: "/tools/internal-links-redirect-checker", label: "Internal links whose target redirects" },
      { href: "/tools/hsts-header-checker", label: "HSTS header: keep browsers on https://" },
    ],
  },
  {
    slug: "hsts-header-checker",
    title: "HSTS header checker: Strict-Transport-Security on your site",
    h1: "HSTS header checker",
    description:
      "Check whether your homepage sends a Strict-Transport-Security (HSTS) header and whether its max-age is long enough. Free scan, no account needed.",
    intro:
      "HSTS tells browsers to never try plain http for your site again, closing the window where someone on public Wi-Fi could tamper with the very first request. ChangeKite reads the Strict-Transport-Security header on your homepage and tells you if it is missing or if its max-age is short.",
    checks: ["https"],
    rules: ["hsts-missing", "hsts-short"],
    howTo: [
      "Enter your https homepage above and run the scan.",
      "Open HTTPS & certificate in the report: a finding appears if the header is missing or its max-age is short.",
      "Send \"Strict-Transport-Security: max-age=31536000\" on your HTTPS responses, once https works everywhere on the site.",
    ],
    faq: [
      { q: "What counts as too short?", a: "A max-age below 15,552,000 seconds (six months) is flagged as a notice. A missing header is a warning." },
      { q: "Which page is checked?", a: "The header is read on your homepage response." },
      { q: "Is it safe to turn on?", a: "Only once https works on every page and subdomain you serve, because browsers will refuse plain http for the whole max-age. That is why the report suggests it as a fix once https works everywhere." },
    ],
    also: [
      { href: "/tools/http-to-https-redirect-checker", label: "HTTP to HTTPS redirect checker: does http:// go to https://?" },
      { href: "/tools/mixed-content-checker", label: "Mixed content: scripts and images loaded over http://" },
    ],
  },
  {
    slug: "noindex-canonical-conflict-checker",
    title: "Noindex and canonical conflict checker: mixed signals to Google",
    h1: "Noindex and canonical conflict checker",
    description:
      "Find pages that are noindex but also canonicalise to another URL, and canonicals that point at redirecting or broken pages. Free scan, no account needed.",
    intro:
      "A page that says noindex and also names a different canonical URL sends search engines two opposite instructions, and the mixed signal can drop the target page too. ChangeKite reads the robots directives and the canonical on every page it crawls and reports each page where they disagree.",
    checks: ["canonical"],
    rules: ["canonical-noindex-conflict", "canonical-redirects", "canonical-broken"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Canonical URLs in the report: a finding appears for each noindex page whose canonical points at a different URL.",
      "Pick one signal for each page: keep noindex and drop the canonical, or make the page indexable and let the canonical consolidate it.",
      "Scan again to confirm the finding is gone.",
    ],
    faq: [
      { q: "What exactly is flagged?", a: "A page marked noindex whose canonical resolves to a different URL than the page itself. A noindex page with a self-referencing canonical is not flagged." },
      { q: "How serious is it?", a: "It is a warning. A canonical whose target returns 4xx or 5xx is critical, and one whose target redirects is a warning." },
      { q: "Where is the canonical read from?", a: "From <head> and from the Link HTTP header of each crawled page." },
    ],
    guide: { href: "/guides/noindex-and-canonical-conflict", label: "Guide: noindex and canonical conflict" },
  },
  {
    slug: "sitemap-urls-redirect-or-404-checker",
    title: "Sitemap URLs that redirect or return 404: find them free",
    h1: "Sitemap URLs that redirect or return errors",
    description:
      "Find sitemap.xml URLs that redirect, return 404 or sit on another host. Free scan: ChangeKite samples listed URLs and reports each one that does not return 200.",
    intro:
      "A sitemap should list only final, indexable URLs. If it lists pages that redirect, were deleted or live on another host, search engines waste crawl time on them and learn to distrust the file. ChangeKite finds your sitemap, samples the URLs it lists and reports every sampled URL that does not return 200, with the status and the redirect target.",
    checks: ["sitemap"],
    rules: ["sitemap-bad-urls", "sitemap-off-host"],
    howTo: [
      "Enter your homepage above (not the sitemap URL) and run the scan.",
      "Open XML sitemap in the report: a finding lists sampled URLs that do not return 200, each with its status and, for redirects, where it points.",
      "Replace redirected URLs with their targets and remove deleted pages from the sitemap, or fix the generator that lists them.",
      "Scan again to confirm the finding is gone.",
    ],
    faq: [
      { q: "Which URLs are checked?", a: "A sample of the URLs the sitemap lists, up to five. The report shows each one's status and, for a redirect, where it points." },
      { q: "What counts as a problem?", a: "Any sampled URL that does not return 200, including redirects, 404s and URLs that fail to respond. The finding is a warning." },
      { q: "What about URLs on another host?", a: "A sitemap listing URLs on a different host than the one serving it, such as www and non-www mixed, is reported separately as a warning." },
    ],
  },
  {
    slug: "website-status-code-checker",
    title: "Website status code checker: is your homepage returning 200?",
    h1: "Website status code checker",
    description:
      "Check what HTTP status your homepage returns and whether it loads at all. Free scan, no account: just enter the address. Also lists redirect chains.",
    intro:
      "If your homepage answers 404 or 500, or does not load at all, nothing else on the site matters. ChangeKite requests the address you enter, records the HTTP status and every redirect hop on the way, and flags a start page that fails, returns a 4xx/5xx error or is not served as HTML.",
    checks: ["status"],
    rules: ["start-unreachable", "start-error-status", "start-not-html", "redirect-chain"],
    howTo: [
      "Enter your homepage address above: a URL is all a free scan needs.",
      "Open Page status in the report: it shows the start page's result and any pages that need two or more redirects.",
      "If the start page fails, check that the site is online, the domain resolves and the certificate is valid; if it returns an error status, make it return 200 OK.",
    ],
    faq: [
      { q: "What is flagged as critical?", a: "A start page that could not be loaded at all (timeout, DNS or TLS failure) and a start page that returns an HTTP status of 400 or higher." },
      { q: "Does it check my site continuously?", a: "No, a free scan is a one-off check. Scheduled monitoring on a paid plan re-scans your sites and emails you when the home page stops answering or comes back." },
      { q: "Does it show redirects?", a: "Yes. Pages that need two or more redirects before loading are listed as notices with the full chain, so you can point links straight at the final URL." },
    ],
  },
  {
    slug: "duplicate-page-titles-checker",
    title: "Duplicate page titles checker: find pages sharing a title",
    h1: "Duplicate page titles checker",
    description:
      "Find pages on your site that share the same <title>, plus pages with two title tags. Free scan, no account needed: the report names the pages involved.",
    intro:
      "When several pages share one title, search results and browser tabs cannot tell them apart, and the pages compete with each other. ChangeKite reads the title of every page it crawls, compares them case-insensitively and reports each group of pages that share one, listing the pages involved.",
    checks: ["titles"],
    rules: ["title-duplicate", "title-multiple"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Page titles in the report: a finding appears for each title shared by two or more pages and lists some of those pages.",
      "Give each page a title that reflects its own content; for a page that repeats a template title, put the page name first.",
      "Scan again to confirm the finding is gone.",
    ],
    faq: [
      { q: "How are duplicates found?", a: "Titles are compared across all crawled pages, case-insensitively. Pages marked noindex are left out of the comparison." },
      { q: "How serious is it?", a: "Duplicate titles are reported as a warning. A page with more than one <title> element is also a warning: browsers and search engines use only the first." },
      { q: "Does it show every page that shares the title?", a: "The finding names the first pages in the group and says how many more there are." },
    ],
  },
  {
    slug: "duplicate-meta-descriptions-checker",
    title: "Duplicate meta descriptions checker: find pages sharing one",
    h1: "Duplicate meta descriptions checker",
    description:
      "Find pages on your site that reuse the same meta description, plus pages with two description tags. Free scan, no account needed: the report names the pages involved.",
    intro:
      "When many pages carry one meta description, every search snippet reads the same and none of them says what its own page is about. ChangeKite reads the meta description of every page it crawls, compares them case-insensitively and reports each group of pages that share one, listing the pages involved.",
    checks: ["meta-description"],
    rules: ["description-duplicate", "description-multiple"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Meta descriptions in the report: a finding appears for each description shared by two or more pages and lists some of those pages.",
      "Write a distinct description for each page, or remove it on pages where you cannot so search engines build a snippet from the content.",
      "Scan again to confirm the finding is gone.",
    ],
    faq: [
      { q: "How are duplicates found?", a: "Descriptions are compared across all crawled pages, case-insensitively. Pages marked noindex are left out of the comparison." },
      { q: "How serious is it?", a: "A description reused across pages is reported as a warning, and so is a page with more than one description tag." },
      { q: "Does it also check length?", a: "Yes. The same check flags missing, empty, very short and very long descriptions." },
    ],
  },
  {
    slug: "canonical-points-to-redirect-or-404-checker",
    title: "Canonical points to a redirect or 404? Free canonical checker",
    h1: "Canonical redirect and 404 checker",
    description:
      "Find pages whose canonical tag points to a URL that redirects, returns an error or points to another domain. Free scan, no account needed; each finding names the page.",
    intro:
      "A canonical tag tells search engines which URL is the real one. If that URL redirects, returns a 4xx or 5xx error, or sits on another host, the signal is wasted or can drop the page from results. ChangeKite reads the canonical of every page it crawls and checks where it points.",
    checks: ["canonical"],
    rules: ["canonical-redirects", "canonical-broken", "canonical-unreachable", "canonical-cross-host", "canonical-http"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Canonical tags in the report: each finding names the page and shows the canonical URL it points to.",
      "Point the canonical straight at the final, live https:// URL of the page (usually the page itself) and remove it where it points at another site by mistake.",
      "Scan again to confirm the findings are gone.",
    ],
    faq: [
      { q: "Which canonical problems does it report?", a: "A canonical that redirects, returns an error status (reported as critical), cannot be fetched, points to a different host or to the insecure http:// version of an https:// page." },
      { q: "Is a canonical to another domain always wrong?", a: "No. It is right when the page is a deliberate copy of that other page. ChangeKite reports it as a warning so you can confirm it is intended." },
      { q: "Does it also catch missing or duplicate canonicals?", a: "Yes. The same check flags pages without a canonical, with more than one, with an invalid one, or with the tag in the body instead of the head." },
    ],
    guide: { href: "/guides/wrong-canonical-tag", label: "Guide: what a wrong canonical tag does" },
  },
  {
    slug: "multiple-canonical-tags-checker",
    title: "Multiple or missing canonical tags? Free canonical tag checker",
    h1: "Multiple and misplaced canonical tag checker",
    description:
      "Find pages with two different canonical tags, a canonical outside the head, an empty or invalid href, or none at all. Free scan, no account needed.",
    intro:
      "Search engines ignore a canonical they cannot trust. If a page declares two different canonical URLs, puts the tag in the body instead of the head, or leaves the href empty, the signal is lost. ChangeKite reads the canonical of every page it crawls and names each page where the tag is conflicting, misplaced, invalid or missing.",
    checks: ["canonical"],
    rules: ["canonical-multiple", "canonical-in-body", "canonical-invalid", "canonical-missing"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Canonical tags in the report: each finding names the page and says what is wrong with its canonical tag.",
      "Keep exactly one canonical per page, inside the head, with an absolute https:// URL as its href. Remove duplicates added by themes or plugins.",
      "Scan again to confirm the findings are gone.",
    ],
    faq: [
      { q: "What counts as multiple canonicals?", a: "A page that declares more than one different canonical URL. It is reported as a warning and the finding lists the URLs, because with conflicting values search engines ignore all of them." },
      { q: "Why is a canonical in the body a problem?", a: "A canonical link outside the head will be ignored. ChangeKite reports it as a warning; a stray tag in the body often means an unclosed element pushed it there." },
      { q: "Is a missing canonical an error?", a: "It is reported as a notice, not a warning. Pages marked noindex are not reported for it. Adding a canonical helps consolidate tracking parameters and duplicate paths." },
    ],
    guide: { href: "/guides/wrong-canonical-tag", label: "Guide: what a wrong canonical tag does" },
  },
  {
    slug: "internal-links-403-forbidden-checker",
    title: "Internal links returning 401 or 403? Free link access checker",
    h1: "Internal links that return 401 or 403",
    description:
      "Find internal links that lead to pages answering 401 Unauthorized or 403 Forbidden, plus links on non-standard ports. Free scan, no account needed.",
    intro:
      "A link that sends visitors to a 403 Forbidden or 401 Unauthorized page is either a deliberately private page or a server rule that blocks the wrong thing. ChangeKite follows the internal links it finds while crawling and lists each target that answers 401 or 403, with the page that links to it, so you can tell the two cases apart.",
    checks: ["internal-links"],
    rules: ["internal-link-restricted", "internal-link-nonstandard", "internal-link-broken"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Internal links in the report: restricted targets are listed with their status (401 or 403) and the page that links to them.",
      "If the page is meant to be private, remove the public link to it. If it should be public, fix the server, firewall or plugin rule that blocks it.",
      "Scan again to confirm the finding is gone.",
    ],
    faq: [
      { q: "Is a 403 reported as broken?", a: "No. A link answering 401 or 403 is reported as a notice, because the page may be private on purpose. Other 4xx and 5xx answers are reported as broken links, which are critical." },
      { q: "What are non-standard port links?", a: "Internal links pointing at a port other than 80 or 443, or a non-public address. ChangeKite only fetches ports 80 and 443 on public addresses, so it lists them as a notice without checking them." },
      { q: "Can a firewall cause a 403 only for scanners?", a: "Yes, some firewalls answer automated requests differently from browsers. Open the link yourself; if it works for you, check your firewall or bot-protection rules." },
    ],
  },
  {
    slug: "external-links-dead-domain-checker",
    title: "Links to dead domains or bad certificates? Free external link checker",
    h1: "External links to dead domains and expired certificates",
    description:
      "Find outbound links whose domain no longer resolves, whose certificate fails, or that return 404 or a server error. Free scan, no account needed.",
    intro:
      "Outbound links rot quietly: a partner lets a domain expire, a blog moves, a certificate lapses and visitors get a browser warning on your link. ChangeKite checks the external links it finds while crawling and lists each one whose domain does not resolve, whose certificate has a problem, or that answers with a 4xx or 5xx error, together with the page that links to it.",
    checks: ["external-links"],
    rules: ["external-link-dns", "external-link-tls", "external-link-broken", "external-link-server-error", "external-link-unverified"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open External links in the report: each finding names the outbound URL and the page that links to it.",
      "Fix a mistyped domain, link to a working https address, or replace or remove links to pages that no longer exist.",
      "Scan again to confirm the findings are gone.",
    ],
    faq: [
      { q: "What does a domain that does not resolve mean?", a: "The domain name has no address any more, often because it expired or was mistyped. ChangeKite reports it as a warning with the page that links to it." },
      { q: "Why is a link marked could not be verified instead of broken?", a: "Some sites answer automated requests with 403 or 429, time out or reset the connection. Those are grouped into one notice rather than reported as broken; open them in a browser to confirm they work." },
      { q: "Is a 500 error on another site reported?", a: "Yes, as a warning for a server error. It may be temporary, so re-check later before removing the link." },
    ],
    guide: { href: "/tools/links-to-localhost-checker", label: "Also find links to localhost or private addresses" },
  },
  {
    slug: "pages-blocked-by-robots-txt-checker",
    title: "Which linked pages does robots.txt block? Free crawl checker",
    h1: "Linked pages that robots.txt disallows",
    description:
      "Find out how many pages your site links to that robots.txt disallows, with example URLs, so a stray rule does not hide pages you want indexed. Free scan.",
    intro:
      "A robots.txt rule meant for one folder can quietly cover pages you want in search. ChangeKite reads your robots.txt, skips every linked URL it disallows, and reports how many it skipped with up to five example URLs, so you can check each one is blocked on purpose.",
    checks: ["crawl", "robots"],
    rules: ["crawl-robots-skipped", "robots-blocks-all"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Crawl in the report: the notice gives the number of linked URLs not crawled because robots.txt disallows them, with example URLs.",
      "If a listed URL should be in search results, narrow or remove the Disallow rule that matches it.",
      "Scan again to confirm the notice lists only pages you meant to block.",
    ],
    faq: [
      { q: "Is a blocked page an error?", a: "No. It is reported as a notice, because blocking pages such as admin or cart areas is often intentional. Pages you want in search results should not be disallowed." },
      { q: "Does ChangeKite crawl pages my robots.txt disallows?", a: "No. It follows the rules for ChangeKiteBot, or the * group when there is none, and never requests disallowed URLs, so those pages are not checked for other problems." },
      { q: "What if robots.txt blocks the whole site?", a: "Then the robots.txt check reports a critical finding, because User-agent: * with Disallow: / removes every page from crawling." },
    ],
    guide: { href: "/guides/robots-txt-blocking-search-engines", label: "Guide: robots.txt blocking search engines" },
  },
  {
    slug: "robots-txt-sitemap-line-checker",
    title: "Is your sitemap listed in robots.txt? Free Sitemap line checker",
    h1: "Check that robots.txt points to your sitemap",
    description:
      "Find out whether your robots.txt has a Sitemap: line, so every crawler can find your sitemap without guessing its address. Free scan, no account.",
    intro:
      "Search engines read robots.txt first, and a Sitemap: line there tells any crawler where your sitemap lives. ChangeKite reads your robots.txt and reports a notice when it has no Sitemap: line, with the line to add.",
    checks: ["robots", "sitemap"],
    rules: ["robots-no-sitemap", "sitemap-missing"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Robots.txt in the report: a notice says when robots.txt does not reference a sitemap.",
      "Add a line such as Sitemap: https://yoursite/sitemap.xml to robots.txt, using the full address of your sitemap.",
      "Scan again to confirm the notice is gone.",
    ],
    faq: [
      { q: "Is a missing Sitemap line an error?", a: "No. It is reported as a notice, because crawlers can still find a sitemap you submit to them directly. The line simply lets every crawler find it without being told." },
      { q: "What does ChangeKite tell me to add?", a: "A line like Sitemap: https://yoursite/sitemap.xml in robots.txt, so every crawler can find the sitemap." },
      { q: "Does ChangeKite also check the sitemap itself?", a: "Yes. The sitemap check looks for a missing, invalid or empty sitemap, and for URLs in it that point to another host." },
    ],
    guide: { href: "/tools/robots-txt-server-error-checker", label: "Also check that robots.txt does not return a server error" },
  },
  {
    slug: "missing-page-title-checker",
    title: "Pages with no title tag? Free missing title checker",
    h1: "Find pages with a missing, empty or doubled title tag",
    description:
      "Find pages with no <title>, an empty <title> or more than one, the title problems rated critical. Free scan, no account needed; each finding names the page.",
    intro:
      "The title is the clickable headline in search results and the label on the browser tab. ChangeKite reads the <title> of every page it crawls and lists the pages that have none, an empty one, or several, each with the page address and how to fix it.",
    checks: ["titles"],
    rules: ["title-missing", "title-empty", "title-multiple"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Page titles in the report: each finding names the page that needs a title.",
      "Add one descriptive <title> inside <head> on that page, or fix the template that leaves it out.",
      "Scan again to confirm the findings are gone.",
    ],
    faq: [
      { q: "How serious is a missing title?", a: "A page with no <title> element, or an empty one, is reported as critical." },
      { q: "What if a page has two titles?", a: "ChangeKite reports it and tells you to keep exactly one <title> in <head>; browsers and search engines use only the first, and the rest are usually left over from a template or plugin." },
      { q: "Does it also check title length and duplicates?", a: "Yes. The same check flags titles that are too long or too short and titles shared by several pages." },
    ],
    guide: { href: "/guides/missing-page-title", label: "Guide: page has no title tag, how to fix it" },
    also: [{ href: "/tools/multiple-title-tags-checker", label: "Two <title> tags on one page" }],
  },
  {
    slug: "missing-meta-description-checker",
    title: "Pages with no meta description? Free missing meta description checker",
    h1: "Find pages with a missing or empty meta description",
    description:
      "Find pages with no meta description, an empty one or more than one. Free scan, no account needed; each finding names the page and says what to add.",
    intro:
      "The meta description is the summary search engines often show under your page title. ChangeKite reads it on every page it crawls and lists the pages that have none, an empty one, or several, each with the page address and how to fix it.",
    checks: ["meta-description"],
    rules: ["description-missing", "description-empty", "description-multiple"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Meta descriptions in the report: each finding names the page that needs one.",
      "Add a one- or two-sentence summary in a <meta name=\"description\"> tag in <head>, or fix the template that leaves it out.",
      "Scan again to confirm the findings are gone.",
    ],
    faq: [
      { q: "How serious is a missing meta description?", a: "A missing or empty meta description is reported as a warning; having more than one is a notice." },
      { q: "What does ChangeKite tell me to add?", a: "A <meta name=\"description\" content=\"…\"> tag with a one- or two-sentence summary of about 70 to 160 characters." },
      { q: "Does it also check description length and duplicates?", a: "Yes. The same check flags descriptions that are too short or too long and descriptions shared by several pages." },
    ],
    guide: { href: "/guides/missing-meta-description", label: "Guide: page has no meta description, how to add one" },
  },
  {
    slug: "title-tag-length-checker",
    title: "Title tag too long or too short? Free title length checker",
    h1: "Title tag length checker for every page",
    description:
      "Find pages whose title tag is over 60 or under 10 characters, with the exact length and the page. Free scan, no account needed; the full report names each page.",
    intro:
      "Search results cut long titles off, and a one-word title tells nobody what the page is about. ChangeKite counts the characters of the <title> on every page it crawls and lists the pages over 60 or under 10 characters, with the length, the title text and the page address.",
    checks: ["titles"],
    rules: ["title-too-long", "title-too-short"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Page titles in the report: each length finding names the page and shows the current title.",
      "Put the most important words first and trim the rest, for example a repeated site name or slogan; expand titles that are too short so they describe the page.",
      "Scan again to confirm the findings are gone.",
    ],
    faq: [
      { q: "What title length does ChangeKite flag?", a: "Titles longer than 60 characters, and titles shorter than 10 characters. Both are reported as notices, not errors." },
      { q: "Does a long title hurt my page?", a: "ChangeKite reports that search results usually cut off around 60 characters, so words after that point may not be seen. It is a notice: the page still works." },
      { q: "Does it also find missing or duplicate titles?", a: "Yes. The same Page titles check also reports missing, empty, multiple and duplicate titles; a missing or empty title is critical." },
    ],
    guide: { href: "/tools/missing-page-title-checker", label: "Also check for pages with no title at all" },
  },
  {
    slug: "meta-description-length-checker",
    title: "Meta description too long or too short? Free length checker",
    h1: "Meta description length checker for every page",
    description:
      "Find pages whose meta description is over 160 or under 50 characters, with the exact length and the page. Free scan, no account needed; the full report names each page.",
    intro:
      "Search results cut long descriptions off, and a few words give searchers no reason to click. ChangeKite counts the characters of the meta description on every page it crawls and lists the pages over 160 or under 50 characters. A finding reads, for example, \u201cMeta description is only 22 characters\u201d, followed by the description text and the page address.",
    checks: ["meta-description"],
    rules: ["description-too-long", "description-too-short"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Meta descriptions in the report: each length finding names the page and shows the current description.",
      "Lead with the key message and keep it under about 160 characters; expand short ones into a useful summary that gives searchers a reason to click.",
      "Scan again to confirm the findings are gone.",
    ],
    faq: [
      { q: "What description length does ChangeKite flag?", a: "Descriptions longer than 160 characters, and descriptions shorter than 50 characters. Both are reported as notices, not errors." },
      { q: "Does a long description hurt my page?", a: "ChangeKite reports that it will likely be cut off around 160 characters, so the end may not be seen. It is a notice: the page still works." },
      { q: "Does it also find missing or duplicate descriptions?", a: "Yes. The same Meta descriptions check also reports missing, empty, multiple and duplicate descriptions." },
    ],
    guide: { href: "/tools/missing-meta-description-checker", label: "Also check for pages with no meta description at all" },
  },
  {
    slug: "canonical-points-to-http-checker",
    title: "Canonical tag points to http instead of https? Free checker",
    h1: "Canonical tag pointing to http:// instead of https://",
    description:
      "Find https pages whose canonical tag points to the insecure http:// version. Free scan, no account needed; each finding names the page and the canonical URL.",
    intro:
      "After a move to HTTPS, a leftover canonical tag can still name the http:// address and tell search engines the insecure version is the real one. ChangeKite reads the canonical of every page it crawls and lists the https pages whose canonical points to http://. A finding reads \u201cCanonical points to the insecure http:// version\u201d, followed by the page address and the canonical URL.",
    checks: ["canonical"],
    rules: ["canonical-http", "canonical-cross-host"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Canonical tags in the report: each finding names the https page and shows the http:// canonical it points to.",
      "Change the canonical to the https:// URL of the page, usually in the template, SEO plugin or site URL setting that builds it.",
      "Scan again to confirm the findings are gone.",
    ],
    faq: [
      { q: "How serious is it?", a: "ChangeKite reports a canonical that points to the insecure http:// version of an https:// page as a warning, with the fix: use the https:// URL in the canonical." },
      { q: "Does it only look at the http:// case?", a: "No. The same Canonical tags check also flags canonicals that point to a different host, redirect, return an error or cannot be fetched, plus missing, duplicate and invalid ones." },
      { q: "Does it also check that http:// redirects to https://?", a: "Yes. The HTTPS check reports when http:// does not redirect to https://; see the HTTP to HTTPS redirect checker." },
    ],
    guide: { href: "/tools/http-to-https-redirect-checker", label: "Also check that http:// redirects to https://" },
  },
  {
    slug: "internal-links-redirect-checker",
    title: "Internal links that redirect? Free redirecting link checker",
    h1: "Find internal links that point at redirecting URLs",
    description:
      "Find internal links whose target redirects (http:// links, missing trailing slashes, old slugs). Free scan, no account needed; the finding lists link and destination.",
    intro:
      "A link that points at an address which only redirects works, but every click pays an extra round-trip and the link points at the old address instead of the real page. ChangeKite checks the target of every internal link it finds and lists those that answer with a redirect, each shown as the linked URL followed by the address it redirects to.",
    checks: ["internal-links"],
    rules: ["internal-link-redirect"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Internal links in the report and find the entry saying how many internal link targets redirect; it lists each link target and where it redirects to.",
      "Change those links in your navigation, content or templates to the final URL shown after the arrow.",
      "Scan again to confirm the entry is gone.",
    ],
    faq: [
      { q: "How serious is it?", a: "It is reported as a notice: the pages still load, the links are just slower than they need to be and easy to tidy up. The fix is to link directly to the final URL." },
      { q: "What usually causes it?", a: "Often an http:// link on an https:// site, or a link without the trailing slash that the server redirects to the version with it." },
      { q: "Is this the same as a redirect chain?", a: "No. A chain is a page that needs two or more redirects to load. This check is about links whose target redirects at all. Both are covered by the redirect chain checker." },
    ],
    guide: { href: "/guides/internal-links-that-redirect", label: "Guide: why internal links point at redirecting URLs" },
    also: [
      { href: "/tools/redirect-chain-checker", label: "Redirect chain checker: pages that need two or more hops" },
      { href: "/tools/http-to-https-redirect-checker", label: "HTTP to HTTPS redirect checker: does http:// go to https://?" },
    ],
  },
  {
    slug: "robots-txt-disallow-all-checker",
    title: "Is robots.txt blocking your whole site? Free Disallow: / checker",
    h1: "robots.txt that blocks the whole site (Disallow: /)",
    description:
      "Find out if your robots.txt tells every crawler to stay away from the whole site with Disallow: /. Free scan, no account needed; it is a critical finding with the fix.",
    intro:
      "A staging robots.txt that ships to the live site is a classic way to vanish from search. ChangeKite fetches your robots.txt and checks the rules for all crawlers. If User-agent: * is followed by Disallow: /, it reports \u201crobots.txt blocks all crawlers from the whole site\u201d as critical, with the rule it found and how to fix it.",
    checks: ["robots"],
    rules: ["robots-blocks-all", "robots-blocks-changekite"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open Robots.txt in the report and look for the critical finding that robots.txt blocks all crawlers from the whole site.",
      "Unless the site is meant to be hidden, such as staging, remove the Disallow: / line from the User-agent: * group.",
      "Scan again to confirm the finding is gone.",
    ],
    faq: [
      { q: "How serious is it?", a: "ChangeKite reports it as critical, because search engines will otherwise drop your pages." },
      { q: "What if only ChangeKiteBot is blocked?", a: "Then the report shows a notice that robots.txt blocks ChangeKiteBot, so pages were not crawled. Allow that user agent if you want a full audit." },
      { q: "Does it also check for a missing robots.txt or Sitemap line?", a: "Yes. The same Robots.txt check reports a missing file as a notice and a robots.txt with no Sitemap: line as a notice." },
    ],
    guide: { href: "/guides/robots-txt-blocking-search-engines", label: "Guide: robots.txt blocking search engines" },
  },
  {
    slug: "robots-txt-server-error-checker",
    title: "robots.txt returns a 5xx error? Free robots.txt server error checker",
    h1: "robots.txt that returns a server error",
    description:
      "Find out whether your robots.txt answers with a 5xx server error, which Google reads as do not crawl anything. Free scan, no account needed; reported as critical.",
    intro:
      "When /robots.txt answers with a 5xx error, Google treats it as a reason not to crawl the site until the file can be read again. ChangeKite requests your robots.txt on every scan and, if the status is 500 or above, reports \u201crobots.txt returns a server error\u201d as critical with the status code.",
    checks: ["robots"],
    rules: ["robots-server-error"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open robots.txt in the report and look for the critical finding that robots.txt returns a server error: it shows the status code.",
      "Make /robots.txt answer 200 with your rules, or 404 if you have no file. Check the server or plugin that generates it.",
      "Scan again to confirm the finding is gone.",
    ],
    faq: [
      { q: "Why is it critical?", a: "Google treats a 5xx robots.txt as do not crawl anything, so a broken file can stall crawling of the whole site until it is fixed." },
      { q: "Is a missing robots.txt the same problem?", a: "No. A missing file (404) is only a notice, because crawlers then assume everything may be crawled. Only a server error is critical." },
      { q: "What if the error is temporary?", a: "The report shows the status at the time of the scan, so scan again after a fix or a restart. Monitoring on a paid plan re-scans on a schedule and emails you when a site changes." },
    ],
    guide: { href: "/tools/robots-txt-checker", label: "Run the full robots.txt check" },
  },
  {
    slug: "form-submits-to-http-checker",
    title: "Form submits to http://? Free insecure form action checker",
    h1: "Forms that submit to an http:// URL",
    description:
      "Find forms on your https pages whose action posts to an insecure http:// address. Free scan, no account needed; it is a critical finding naming the page and the form.",
    intro:
      "A form on an https page that posts to an http:// address sends what visitors typed without encryption, and browsers can warn before it is sent. ChangeKite reads the HTML of every https page it crawls and reports \u201cA form submits to an http:// URL\u201d as critical, naming the page and the form action it found.",
    checks: ["mixed-content"],
    rules: ["mixed-content-form"],
    howTo: [
      "Enter your https homepage above and run the scan.",
      "Open Mixed content in the report and look for the critical finding that a form submits to an http:// URL: it names the page and the form action.",
      "Change the form action to an https:// URL, or to a relative URL, and make sure the endpoint answers over HTTPS.",
      "Scan again to confirm the finding is gone.",
    ],
    faq: [
      { q: "How serious is it?", a: "ChangeKite reports it as critical, because the form data would travel unencrypted." },
      { q: "Does it also find scripts and images loaded over http://?", a: "Yes. The same Mixed content check reports scripts, stylesheets and frames over http:// as critical and images and media as a warning." },
      { q: "Does it find forms added by JavaScript?", a: "No. ChangeKite reads the HTML your server sends and does not run JavaScript, so forms injected later by scripts are not seen." },
    ],
    guide: { href: "/tools/mixed-content-checker", label: "Also check for scripts and images loaded over http://" },
  },
  {
    slug: "images-loaded-over-http-checker",
    title: "Images loading over http://? Free insecure image checker",
    h1: "Images and media loaded over http:// on https pages",
    description:
      "Find images, audio, video and icons loaded over http:// on your https pages. Free scan, no account needed; the report names each page and URL.",
    intro:
      "An https page that pulls in an image over plain http can be shown by the browser as not fully secure. ChangeKite reads the HTML of every https page it crawls and reports \u201cimage/media resources loaded over http://\u201d as a warning, naming the page and the http:// URLs it found.",
    checks: ["mixed-content"],
    rules: ["mixed-content-passive"],
    howTo: [
      "Enter your https homepage above and run the scan.",
      "Open Mixed content in the report and look for the warning about image/media resources loaded over http://: it names the page and the URLs.",
      "Change those URLs to https:// (or to relative URLs) and make sure the files are served over HTTPS.",
      "Scan again to confirm the warning is gone.",
    ],
    faq: [
      { q: "Which tags are checked?", a: "img, srcset, audio, video, source and track, video posters, and icon and preload links." },
      { q: "How serious is it?", a: "ChangeKite reports it as a warning. Scripts, stylesheets and frames over http:// are reported separately as critical." },
      { q: "Does it find images added by JavaScript?", a: "No. ChangeKite reads the HTML your server sends and does not run JavaScript, so images injected later by scripts are not seen." },
    ],
    guide: { href: "/tools/mixed-content-checker", label: "Also check for scripts and forms loaded over http://" },
    also: [
      { href: "/tools/image-alt-text-checker", label: "Image alt text checker: every <img> with no alt attribute" },
    ],
  },
  {
    slug: "sitemap-size-limit-checker",
    title: "Sitemap empty or over 50,000 URLs? Free sitemap size checker",
    h1: "Sitemap that is empty or over the 50,000 URL limit",
    description:
      "Find a sitemap that lists no URLs or more than 50,000 URLs in one file. Free scan, no account needed; the report shows how many URLs your sitemap lists.",
    intro:
      "A sitemap file may list at most 50,000 URLs, and a sitemap that lists none helps nobody. ChangeKite finds your sitemap, counts the URLs it lists (for a sitemap index it adds up the first three child sitemaps) and warns when the count is zero or above 50,000, with the count in the message.",
    checks: ["sitemap"],
    rules: ["sitemap-empty", "sitemap-too-many-urls"],
    howTo: [
      "Enter your homepage above (not the sitemap URL) and run the scan.",
      "Open XML sitemap in the report: it shows how many URLs the sitemap lists, and a warning if the sitemap lists no URLs or more than 50,000.",
      "For an empty sitemap, make the generator include your published pages. For an oversized one, split it into several sitemaps under a sitemap index.",
      "Scan again to confirm the warning is gone.",
    ],
    faq: [
      { q: "What is the limit?", a: "50,000 URLs per sitemap file. ChangeKite warns when a file lists more than that and suggests splitting it under a sitemap index." },
      { q: "How are sitemap indexes counted?", a: "ChangeKite opens up to three child sitemaps of an index and adds up the URLs they list, so very large indexes are only partly counted." },
      { q: "How serious is it?", a: "Both findings are reported as warnings." },
    ],
    guide: { href: "/tools/sitemap-checker", label: "Run the full XML sitemap check" },
  },
  {
    slug: "external-links-certificate-error-checker",
    title: "Linking to a site with a bad SSL certificate? Free link checker",
    h1: "Outbound links to sites with a certificate problem",
    description:
      "Find outbound links whose target site fails its TLS certificate check, so visitors get a browser security warning when they click. Free scan, no account needed.",
    intro:
      "If a site you link to lets its certificate expire or serves the wrong one, your visitors land on a browser security warning. ChangeKite tries the external links it finds while crawling and reports each one whose TLS connection fails as \u201cExternal link has a certificate problem\u201d, with the error and the page that links to it.",
    checks: ["external-links"],
    rules: ["external-link-tls"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open External links in the report and look for the warning that an external link has a certificate problem: it names the outbound URL, the error and the page that links to it.",
      "Link to a working https address, check whether the other site has a new address, or remove the link.",
      "Scan again to confirm the finding is gone.",
    ],
    faq: [
      { q: "How serious is it?", a: "ChangeKite reports it as a warning, because visitors who click the link see a security warning from their browser." },
      { q: "Does it check the certificate of my own site?", a: "Yes, separately. The SSL certificate checker covers your own site's certificate and its expiry." },
      { q: "Does it also find dead domains and 404s on other sites?", a: "Yes. The same External links check reports outbound links whose domain does not resolve and links that return an error status." },
    ],
    guide: { href: "/tools/external-links-dead-domain-checker", label: "Also check outbound links for dead domains and error pages" },
  },
  {
    slug: "links-to-localhost-checker",
    title: "Links to localhost or private IPs? Free broken-link checker",
    h1: "Links that point to localhost, private IPs or odd ports",
    description:
      "Find outbound links to localhost, intranet hosts, raw IP addresses or unusual ports that cannot work for visitors. Free scan, no account needed.",
    intro:
      "A link copied from a development setup, such as http://localhost:3000 or an intranet host, works on your machine and nowhere else. ChangeKite collects the external links it finds while crawling and reports, in one notice, those that point to private, local or non-standard addresses. It does not fetch them, so the notice lists the addresses it found.",
    checks: ["external-links"],
    rules: ["external-link-private"],
    howTo: [
      "Enter your homepage above and run the scan.",
      "Open External links in the report and look for the notice about links to private, local or non-standard addresses: it lists up to six of the addresses.",
      "Replace each one with the public https:// address of the page, or remove the link.",
      "Scan again to confirm the notice is gone.",
    ],
    faq: [
      { q: "Does ChangeKite open these links?", a: "No. Links to localhost, intranet hosts, raw IPs or unusual ports are not fetched for security reasons, so the report lists them instead of testing them." },
      { q: "How serious is it?", a: "It is reported as a notice, because visitors simply get a dead link." },
      { q: "Does it also find dead domains and bad certificates?", a: "Yes. The same External links check reports outbound links whose domain does not resolve, whose certificate fails or that return an error status." },
    ],
    guide: { href: "/tools/external-links-certificate-error-checker", label: "Also find outbound links to sites with a certificate problem" },
  },
  {
    slug: "lazy-loaded-images-alt-text-checker",
    title: "Lazy-loaded images with no alt text: free checker for data-src",
    h1: "Check lazy-loaded images for missing alt text",
    description:
      "Lazy-loaded <img> tags that use data-src still need alt text. Free scan lists the ones with no alt attribute, by page, with the image URL. No account needed.",
    intro:
      "Lazy-loading plugins and themes often write images as <img data-src=\"...\"> and swap in the real source later, and the alt attribute is easy to lose on the way. ChangeKite reads the HTML your server sends, takes the image address from src or, when there is no src, from data-src, and lists every image with no alt attribute, page by page.",
    checks: ["images"],
    rules: ["img-alt-missing"],
    howTo: [
      "Enter your homepage above and run the free scan.",
      "Open Image alt text in the report: each finding names the page and lists image URLs, including ones taken from data-src.",
      "In your theme, plugin or template, make sure the lazy-loading markup keeps the alt attribute: a description, or alt=\"\" for decoration.",
      "Scan again to confirm the warning for that page is gone.",
    ],
    faq: [
      { q: "Does ChangeKite see images that scripts add after the page loads?", a: "No. It reads the HTML your server sends. An <img> tag in that HTML is checked, even if it uses data-src; images a script creates later are not seen." },
      { q: "Which address is shown for a lazy-loaded image?", a: "The src when there is one, otherwise the data-src. If neither exists the report shows (no src)." },
      { q: "Is alt=\"\" flagged?", a: "No. An empty alt is valid for decorative images, so only a missing alt attribute is reported, as a warning." },
    ],
    guide: { href: "/guides/images-missing-alt-text", label: "Read: images missing alt text, what it means and how to fix it" },
    also: [
      { href: "/tools/image-alt-text-checker", label: "Image alt text checker: every <img> with no alt attribute" },
      { href: "/tools/decorative-images-empty-alt-checker", label: "Decorative images: describe it or use alt=\"\"" },
    ],
  },
  {
    slug: "multiple-title-tags-checker",
    title: "Page with two <title> tags? Free multiple title tag checker",
    h1: "Find pages with more than one <title> tag",
    description:
      "Find pages that have two or more <title> elements in the HTML. Free scan, no account needed; each finding names the page and how many titles it has.",
    intro:
      "Two <title> tags on one page usually come from a theme and an SEO plugin each adding their own. Browsers and search engines use only the first, so the one you edited may not be the one that shows. ChangeKite counts the <title> elements in the HTML of every page it crawls and lists each page that has more than one, with the count.",
    checks: ["titles"],
    rules: ["title-multiple"],
    howTo: [
      "Enter your homepage above and run the free scan.",
      "Open Page titles in the report and look for \u201cPage has 2 <title> elements\u201d (or more): each finding names the page.",
      "Find where the extra title is added, often the theme header and an SEO plugin, and turn one of them off so exactly one <title> is left in <head>.",
      "Scan again to confirm the warning is gone.",
    ],
    faq: [
      { q: "Which title is used?", a: "Browsers and search engines use only the first <title>; the rest are usually left over from a template or plugin." },
      { q: "How serious is it?", a: "More than one <title> is reported as a warning. A page with no title, or an empty one, is reported separately as critical." },
      { q: "Does it see titles that JavaScript adds?", a: "No. ChangeKite reads the HTML your server sends and does not run JavaScript, so a title set by a script afterwards is not counted." },
    ],
    guide: { href: "/guides/missing-page-title", label: "Guide: page has no title tag, how to fix it" },
    also: [
      { href: "/tools/missing-page-title-checker", label: "Missing, empty or doubled title tags" },
      { href: "/tools/duplicate-page-titles-checker", label: "Different pages sharing the same title" },
    ],
  },
  {
    slug: "multiple-meta-descriptions-checker",
    title: "Two meta descriptions on a page? Free duplicate meta tag checker",
    h1: "Find pages with more than one meta description tag",
    description:
      "Find pages that have two or more meta description tags in the HTML. Free scan, no account needed; each finding names the page and how many there are.",
    intro:
      "Two meta description tags on one page usually come from a theme and an SEO plugin each adding their own. Search engines pick one, so the summary you wrote may not be the one that shows. ChangeKite counts the meta description tags in the HTML of every page it crawls and lists each page that has more than one, with the count.",
    checks: ["meta-description"],
    rules: ["description-multiple"],
    howTo: [
      "Enter your homepage above and run the free scan.",
      "Open Meta descriptions in the report and look for \u201cPage has 2 meta descriptions\u201d (or more): each finding names the page.",
      "Find where the extra tag is added, often the theme header and an SEO plugin, and turn one of them off so a single meta description is left in <head>.",
      "Scan again to confirm the notice is gone.",
    ],
    faq: [
      { q: "Why does a page end up with two?", a: "A theme and an SEO plugin often both add a meta description; ChangeKite advises keeping a single one." },
      { q: "How serious is it?", a: "More than one meta description is reported as a notice. A missing or empty one is reported separately as a warning." },
      { q: "Does it see tags that JavaScript adds?", a: "No. ChangeKite reads the HTML your server sends and does not run JavaScript, so a tag added by a script afterwards is not counted." },
    ],
    guide: { href: "/guides/missing-meta-description", label: "Guide: page has no meta description, how to add one" },
    also: [
      { href: "/tools/missing-meta-description-checker", label: "Missing or empty meta descriptions" },
      { href: "/tools/duplicate-meta-descriptions-checker", label: "Different pages sharing the same description" },
    ],
  },
  {
    slug: "monitor-website-for-broken-links",
    title: "Monitor your website for broken links, with email alerts",
    h1: "Monitor your website for broken links",
    description:
      `ChangeKite re-scans your sites on a schedule and emails you when a new broken internal link appears, the site goes down or the certificate nears expiry. From ${FROM_PRICE}.`,
    intro:
      "Links break when someone renames a page, a plugin changes URLs or a product is removed. On a paid plan ChangeKite re-scans each site you add on a schedule, remembers which problems it has already told you about, and emails you only when something new goes wrong.",
    checks: ["internal-links", "status", "https"],
    rules: ["internal-link-broken", "start-unreachable", "tls-expiring-soon"],
    alertKinds: ["new_broken_links", "site_down", "cert_expiring"],
    paid: true,
    howTo: [
      "Run a free scan above to see what ChangeKite finds on your site today.",
      "Create an account and choose a plan on the pricing page.",
      "Add your site in the dashboard and pick who in your workspace gets the alert emails.",
      "Fix what the first scan found; after that you are emailed only about new problems.",
    ],
    faq: [
      { q: "How often is my site scanned?", a: `It depends on the plan: ${PLAN_SUMMARY}.` },
      {
        q: "Will I get an email after every scan?",
        a: "No. The first scan is a baseline. After that an alert is sent only when something changes: new broken internal links, a new critical issue, the site going down or coming back, the certificate starting to expire, robots.txt blocking everything, or a drop in the score of 10 points or more. Problems you already know about are not repeated.",
      },
      { q: "Can I pause alerts for a site?", a: "Yes. Each monitored site can be paused or have its alerts muted, and you choose which workspace members receive them." },
    ],
    guide: { href: "/guides/find-and-fix-broken-links", label: "Guide: how to find and fix broken links" },
  },
  {
    slug: "website-change-monitoring",
    title: "Website monitoring for SEO problems: alerts when something breaks",
    h1: "Website change monitoring",
    description:
      `Scheduled scans of the sites you look after, with an email only when something meaningful changes: downtime, new broken links, an expiring certificate. From ${FROM_PRICE}.`,
    intro:
      "Agencies and site owners rarely notice when a deploy adds a Disallow: / or a certificate stops renewing. ChangeKite runs the full inspection on each site you add on a schedule, keeps the history, and compares every scan with the last one so you hear about real changes, not the same list every day.",
    checks: ["status", "internal-links", "https", "robots"],
    rules: ["start-unreachable", "internal-link-broken", "tls-expiring-soon", "robots-blocks-all"],
    alertKinds: ["site_down", "site_up", "home_status", "new_broken_links", "new_critical", "cert_expiring", "robots_blocks_all", "score_drop"],
    paid: true,
    howTo: [
      "Run a free scan above to see the summary and top issues for one site.",
      "Choose a plan on the pricing page and create your workspace.",
      "Add the sites you look after, and invite teammates if your plan includes more than one seat.",
      "ChangeKite re-scans them on schedule and emails you when something changes, including when a critical issue is fixed.",
    ],
    faq: [
      {
        q: "What counts as a meaningful change?",
        a: "The home page becoming unreachable or reachable again, its HTTP status changing between success and error, new broken internal links, any other new critical issue, the certificate starting to expire, robots.txt starting to block all crawlers, and the score dropping by 10 points or more.",
      },
      { q: "Which plans include monitoring?", a: `${PLAN_SUMMARY}. The free plan is for one-off scans.` },
      {
        q: "Does it monitor content or visual changes?",
        a: "No. ChangeKite watches the technical health of your pages (links, status, certificate, robots.txt, titles, canonicals and the other checks in the report), not text edits or screenshots.",
      },
    ],
  },
];

// Every free tool page explains what the free report includes and what the one-time pass adds.
for (const t of TOOLS) if (!t.paid) t.faq.push(FREE_REPORT_FAQ);

export function getTool(slug: string): ToolPage | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
