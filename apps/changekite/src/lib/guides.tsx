/** Original guides (content + structured data). Plain facts, no filler; each links to the check it relates to. */
import type { ReactNode } from "react";
import Link from "next/link";

export interface Guide {
  slug: string;
  title: string;
  description: string;
  updated: string;
  /** Optional HowTo steps for structured data (also rendered as the "Steps" list). */
  steps?: { name: string; text: string }[];
  body: ReactNode;
}

export const GUIDES: Guide[] = [
  {
    slug: "find-and-fix-broken-links",
    title: "How to find and fix broken internal links",
    description: "Why internal links break, three ways to find them, and how to choose between updating the link, restoring the page and a 301 redirect.",
    updated: "2026-11-11",
    steps: [
      { name: "Crawl the site", text: "Run a crawler such as ChangeKite over the site and list every internal link that answers 4xx or 5xx, with the pages that link to it." },
      { name: "Check what search engines saw", text: "In Google Search Console, open Pages and filter by “Not found (404)” to see URLs Google tried and failed to load." },
      { name: "Decide per URL", text: "If the page moved, link to the new address and add a 301 redirect from the old one; if it was deleted on purpose, remove the links; if it was removed by mistake, restore it." },
      { name: "Update links at the source", text: "Change the links in menus, templates and content to the final URL so visitors do not depend on redirects." },
      { name: "Re-scan", text: "Run the crawl again and confirm the broken links and any new redirect chains are gone." },
    ],
    body: (
      <>
        <p>
          Scan your own site free, no account needed: the <Link href="/#scan">free scan</Link> reports each one as a critical finding such as{" "}
          <em>Broken internal link (404): https://example.com/old-page</em>, with the pages that link to it. See the{" "}
          <Link href="/sample-report">sample report</Link> first, or read about the{" "}
          <Link href="/tools/broken-link-checker">broken link checker</Link>.
        </p>
        <p>
          A broken internal link is a link from one of your pages to another page on the same site that answers with an error, usually 404 Not
          Found. Visitors hit a dead end, and search engine crawlers waste visits on addresses that do not exist.
        </p>
        <h2>Why links break</h2>
        <ul>
          <li>A page was renamed (a new slug or category) and the old address was not redirected.</li>
          <li>A page was deleted but menus, footers or older articles still point to it.</li>
          <li>Typos and small differences: a missing trailing slash on a server that treats <code>/about</code> and <code>/about/</code> differently, upper-case letters, or a stray space.</li>
          <li>Links copied from a staging or local site (<code>localhost</code>, <code>staging.</code> hostnames).</li>
          <li>A server error (5xx) on one template, which looks like a broken link from the outside.</li>
        </ul>
        <h2>Fix or redirect?</h2>
        <p>
          Use a <strong>301 (permanent) redirect</strong> when the content moved: it tells browsers and search engines the new address and passes
          the old URL&rsquo;s links on. Use 302 only for a genuinely temporary move. Do not redirect deleted pages to the home page; search engines
          treat that like a 404 anyway (a &ldquo;soft 404&rdquo;), and visitors are confused.
        </p>
        <p>
          Redirects are a safety net, not the fix. Update the links themselves so each click reaches the final page in one request, and avoid chains
          such as <code>http://</code> → <code>https://</code> → <code>www</code> → new slug.
        </p>
        <p>
          ChangeKite reports broken internal links as critical, lists up to three pages that link to each one, and flags redirecting internal links
          separately. See <Link href="/docs#internal-links">how the internal link check works</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "tls-certificate-expiry",
    title: "Stop your HTTPS certificate from expiring unnoticed",
    description: "What happens when a TLS certificate expires, why lifetimes are getting shorter, and a checklist for renewal that does not depend on remembering.",
    updated: "2026-11-11",
    body: (
      <>
        <p>
          When the certificate expires, browsers show a full-page security warning instead of your site. Most visitors leave, and API clients
          simply fail. Nothing on your server needs to break for this to happen: the date passes and the warning starts.
        
          Free checker, no account needed: <Link href="/tools/ssl-certificate-checker">SSL certificate checker</Link> or <Link href="/#scan">scan your whole site free</Link>.
        </p>
        <p>
          <strong>Free scan, no account:</strong> the <Link href="/tools/ssl-certificate-checker">SSL certificate checker</Link> shows how many days
          your certificate has left, and the <Link href="/tools/hsts-header-checker">HSTS header checker</Link> covers the Strict-Transport-Security
          header. See a finished report in the <Link href="/sample-report">sample report</Link>.
        </p>
        <h2>Lifetimes are getting shorter</h2>
        <p>
          Publicly trusted certificates already have a maximum lifetime set by the CA/Browser Forum, and a 2025 decision shortens it in steps:
          200 days from March 2026, 100 days from March 2027 and 47 days from March 2029. Manual renewal once a year is no longer an option;
          renewal has to be automatic.
        </p>
        <h2>Checklist</h2>
        <ul>
          <li>
            <strong>Automate issuance and renewal</strong> with ACME: your host&rsquo;s built-in certificates, Caddy, or certbot with its renewal
            timer enabled. Let&rsquo;s Encrypt certificates last 90 days and are renewed around 30 days before expiry.
          </li>
          <li>
            <strong>Cover every hostname</strong> people use: both <code>example.com</code> and <code>www.example.com</code>, plus any subdomain
            you link to.
          </li>
          <li>
            <strong>Serve the full chain.</strong> A missing intermediate certificate works in some browsers and fails in others and in most API
            clients.
          </li>
          <li>
            <strong>Check after deploys and migrations.</strong> Moving to a new server or CDN often leaves renewal configured on the old one.
          </li>
          <li>
            <strong>Watch the date from outside.</strong> Renewal jobs fail silently (DNS changes, rate limits, a full disk). An external check that
            warns two weeks ahead turns an outage into a to-do item.
          </li>
        </ul>
        <p>
          You can read the expiry yourself with <code>openssl s_client -connect example.com:443 -servername example.com</code> and look at
          &ldquo;NotAfter&rdquo;. ChangeKite checks the certificate on every scan, warns under 30 days and treats under 14 days as critical; with
          monitoring it emails you once when that happens. See <Link href="/docs#https">the HTTPS check</Link>. If only images are affected, read{" "}
          <Link href="/guides/images-loaded-over-http">images loaded over http://</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "robots-txt-blocking-search-engines",
    title: "Is robots.txt blocking your whole site?",
    description: "How one line in robots.txt can stop search engines crawling every page, how to check, and the difference between robots.txt and noindex.",
    updated: "2026-11-11",
    steps: [
      { name: "Open your robots.txt", text: "Visit https://your-domain/robots.txt in a browser and read the groups that apply to User-agent: * and to the crawlers you care about." },
      { name: "Look for a site-wide Disallow", text: "A line “Disallow: /” in the group for User-agent: * blocks every compliant crawler from every page." },
      { name: "Remove or narrow the rule", text: "Delete the line, or replace it with the specific paths you really want to keep crawlers out of (for example /admin/)." },
      { name: "Confirm with the search engine", text: "In Google Search Console, check the robots.txt report and use URL Inspection on an important page." },
    ],
    body: (
      <>
        <p>
          Check your own site free, no account needed: the <Link href="/#scan">free scan</Link> reads your robots.txt and reports what it blocks, or look
          at the <Link href="/sample-report">sample report</Link> first.
        
          Free checker, no account needed: <Link href="/tools/robots-txt-checker">robots.txt checker</Link>.
        </p>
        <p>
          <code>robots.txt</code> tells crawlers which paths they may fetch. Two lines are enough to shut every search engine out of the whole site:
        </p>
        <pre className="mt-3 overflow-x-auto bg-paper-deep p-3 text-sm">
          <code>{"User-agent: *\nDisallow: /"}</code>
        </pre>
        <p>
          This is usually an accident: a staging site&rsquo;s file deployed to production, a CMS &ldquo;discourage search engines&rdquo; option left on
          after launch, or a migration that copied the wrong file.
        </p>
        <h2>robots.txt is not noindex</h2>
        <p>
          Blocking a URL in robots.txt stops crawling, not indexing. A blocked page can still appear in results (usually without a description) if
          other sites link to it. To keep a page out of search results, let crawlers fetch it and add <code>&lt;meta name=&quot;robots&quot;
          content=&quot;noindex&quot;&gt;</code> or an <code>X-Robots-Tag: noindex</code> header; a crawler that cannot fetch the page never sees
          that instruction.
        </p>
        <h2>Other things worth checking</h2>
        <ul>
          <li>Rules match by path prefix: <code>Disallow: /p</code> also blocks <code>/products</code> and <code>/pricing</code>.</li>
          <li>A crawler obeys only the most specific group that names it; a separate <code>User-agent: Googlebot</code> group replaces the <code>*</code> rules for Google.</li>
          <li>A robots.txt that answers 5xx can make crawlers treat the whole site as off-limits until it recovers; see <Link href="/guides/robots-txt-server-error">robots.txt returns a server error</Link> or try the <Link href="/tools/robots-txt-server-error-checker">robots.txt server error checker</Link>.</li>
          <li>List your sitemap with a <code>Sitemap:</code> line so crawlers find it.</li>
        </ul>
        <p>
          ChangeKite reads robots.txt on every scan, reports a site-wide block as critical, and with monitoring emails you once when the rule
          appears. See <Link href="/docs#robots">the robots.txt check</Link>. A related mixed signal is a
          page that is <Link href="/guides/noindex-and-canonical-conflict">noindex but canonicalises to another URL</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "not-secure-after-moving-to-https",
    title: "Site says “not secure” after moving to HTTPS: how to fix it",
    description: "The usual cause is mixed content: an https page still loading images, scripts or forms over http://. Find each one and fix it.",
    updated: "2026-11-23",
    steps: [
      { name: "Find the http:// resources", text: "Scan the site with a mixed content checker such as ChangeKite, or open the page source and search for src=\"http:// and href=\"http://." },
      { name: "Switch them to https", text: "Change each URL to https:// (or a relative URL). If the other host does not serve HTTPS, host the file yourself or drop it." },
      { name: "Check forms", text: "Make sure every form action points to an https:// URL, so submitted data is encrypted." },
      { name: "Fix the source", text: "Update templates, theme settings, widgets and database content, not just one page, then scan again." },
    ],
    body: (
      <>
        <p>
          You installed a certificate and the site loads over <code>https://</code>, yet the browser shows a warning or no padlock. The most common
          reason is <strong>mixed content</strong>: the page itself is delivered over HTTPS, but something on it is still requested over plain{" "}
          <code>http://</code>.{" "}
          <Link href="/#scan">Scan your site free, no account needed</Link> to list every http:// resource, or start with the{" "}
          <Link href="/tools/mixed-content-checker">mixed content checker</Link> or the{" "}
          <Link href="/tools/form-submits-to-http-checker">form submits to HTTP checker</Link>.
        </p>
        <h2>What the browser does</h2>
        <ul>
          <li><strong>Scripts, stylesheets and frames</strong> over http are active content. Browsers block them on https pages, so the page can lose its layout or features.</li>
          <li><strong>Images, audio and video</strong> over http are passive content. Browsers may upgrade or block them and can show the page as not fully secure.</li>
          <li><strong>Forms</strong> whose action is an http:// URL would send what visitors type unencrypted, and browsers can warn about that.</li>
        </ul>
        <h2>Where the http:// links hide</h2>
        <ul>
          <li>Hard-coded absolute URLs in templates, themes and menus from before the move.</li>
          <li>Images and embeds inside older articles, stored in the database with <code>http://</code> addresses.</li>
          <li>Third-party widgets, fonts or scripts added with an http:// address.</li>
          <li><code>srcset</code> lists and <code>&lt;source&gt;</code> tags, which are easy to miss when searching for <code>src=</code>.</li>
        </ul>
        <h2>How to fix it</h2>
        <p>
          Change each address to <code>https://</code>, or to a relative URL such as <code>/images/logo.png</code>. If the other host does not serve
          HTTPS, copy the file to your own server or remove it. Then fix the source (template, theme setting, database content), because fixing
          one page leaves the rest as they were.
        </p>
        <p>
          ChangeKite reads the HTML of every https page it crawls and lists each http:// resource by page, split into active content (critical),
          images and media (warning) and form actions (critical). It does not run JavaScript, so resources that scripts add after load are not
          seen. Try the <Link href="/tools/mixed-content-checker">mixed content checker</Link>. Also confirm that plain http:// requests redirect to
          https with the <Link href="/tools/http-to-https-redirect-checker">HTTP to HTTPS redirect checker</Link>, and see{" "}
          <Link href="/docs#https">the HTTPS check</Link>. If images are the cause, the guides on{" "}
          <Link href="/guides/images-loaded-over-http">images loaded over http://</Link> and{" "}
          <Link href="/guides/images-missing-alt-text">images missing alt text</Link> cover the image fixes.
        </p>
      </>
    ),
  },
  {
    slug: "wrong-canonical-tag",
    title: "What a wrong canonical tag does, and how to find it",
    description: "A canonical tag that points at the wrong URL can pull a page out of search results. The common mistakes, what each one tells search engines, and how to fix them.",
    updated: "2026-11-25",
    steps: [
      { name: "List each page's canonical", text: "Scan the site with a canonical tag checker such as ChangeKite, or view the page source and search for rel=\"canonical\"." },
      { name: "Compare it with the page's own address", text: "On a normal page the canonical should be the page's own final https:// URL. Any other value tells search engines to prefer a different page." },
      { name: "Fix the template", text: "Most wrong canonicals come from one template, plugin or setting, so fix the source rather than single pages." },
      { name: "Scan again", text: "Confirm each finding is gone and that no page declares more than one canonical." },
    ],
    body: (
      <>
        <p>
          Scan your own site free, no account needed: the <Link href="/#scan">free scan</Link> checks the canonical tag on each page it crawls, or see the{" "}
          <Link href="/sample-report">sample report</Link> first.
        
          Free checker, no account needed: <Link href="/tools/canonical-tag-checker">canonical tag checker</Link>.
        </p>
        <p>
          A canonical tag, <code>&lt;link rel=&quot;canonical&quot; href=&quot;&hellip;&quot;&gt;</code> in the <code>&lt;head&gt;</code>, tells search
          engines which URL is the preferred version of a page. Pointed at the right address it merges duplicates such as tracking-parameter
          URLs. Pointed at the wrong one, it can tell search engines to prefer another page and drop this one.
        </p>
        <h2>Common mistakes</h2>
        <ul>
          <li><strong>Canonical to a page that returns an error.</strong> If the target answers 404 or another 4xx/5xx, the page can fall out of search results.</li>
          <li><strong>Canonical to a URL that redirects.</strong> It should point straight at the final URL.</li>
          <li><strong>Canonical to the http:// version</strong> of an https page, often left over from before an HTTPS move.</li>
          <li><strong>Canonical to another host</strong>, for example a staging site or the www/non-www variant you do not use. That is only right for a deliberate copy.</li>
          <li><strong>Several different canonicals</strong> on one page, usually a theme plus an SEO plugin. With conflicting values search engines may ignore all of them.</li>
          <li><strong>Canonical outside the head</strong>, often caused by an unclosed element, which makes it ignored.</li>
          <li><strong>Empty or invalid href</strong>, which gives search engines nothing to use.</li>
          <li><strong>noindex plus a canonical to another page</strong>: two conflicting signals.</li>
        </ul>
        <h2>How to fix it</h2>
        <p>
          For an ordinary page, the canonical should be that page&rsquo;s own final <code>https://</code> URL. Only point it elsewhere when the page is
          a deliberate duplicate of that other page. Fix the template or plugin that writes the tag, then scan again.
        </p>
        <p>
          ChangeKite reads the canonical on every page it crawls and reports each of the cases above, rating a canonical that returns 4xx/5xx as
          critical and the others as warnings. A missing canonical is only a notice. It reads the HTML as delivered and does not run JavaScript, so a
          canonical added by a script is not seen. Try the <Link href="/tools/canonical-tag-checker">canonical tag checker</Link>, and check the
          related conflict with the{" "}
          <Link href="/tools/noindex-canonical-conflict-checker">noindex and canonical conflict checker</Link>. The guide on a <Link href="/guides/noindex-and-canonical-conflict">noindex page with a canonical to another URL</Link> explains that case. Then scan your own site below.
        </p>
      </>
    ),
  },
  {
    slug: "sitemap-urls-redirect-or-404",
    title: "Sitemap URLs that redirect or return 404: why it matters and how to fix it",
    description: "A sitemap should list only final URLs that return 200. What goes wrong when it lists redirected, deleted or other-host URLs, and how to clean it up.",
    updated: "2026-11-26",
    steps: [
      { name: "Open your sitemap", text: "Load /sitemap.xml (or the Sitemap: address in robots.txt) and look at the <loc> entries." },
      { name: "Check what each URL returns", text: "Request a few listed URLs. Each should answer 200 on the same host as the sitemap, not a redirect or an error." },
      { name: "Replace or remove", text: "Swap redirected URLs for their final targets and remove pages that no longer exist, ideally by fixing the generator." },
      { name: "Scan again", text: "Run the scan again and confirm the sitemap finding is gone." },
    ],
    body: (
      <>
        <p>
          <strong>Free scan, no account:</strong> the <Link href="/#scan">free scan</Link> checks your sitemap, and the{" "}
          <Link href="/tools/sitemap-urls-redirect-or-404-checker">sitemap URLs redirect or 404 checker</Link> and{" "}
          <Link href="/tools/sitemap-wrong-host-checker">sitemap wrong host checker</Link> cover the two most common problems. See a finished
          report in the <Link href="/sample-report">sample report</Link>.
        </p>
        <p>
          A sitemap is a list of the URLs you want search engines to index. It works best when every entry is a final address that answers
          200. Entries that redirect, were deleted or sit on another host make the file less useful: crawlers spend requests on them and have less
          reason to trust the rest of the list.
        </p>
        <h2>What usually goes wrong</h2>
        <ul>
          <li><strong>Redirected URLs.</strong> Pages moved or renamed, or http:// and trailing-slash variants, while the sitemap still lists the old address.</li>
          <li><strong>Deleted pages.</strong> The page returns 404 but the generator still lists it.</li>
          <li><strong>The wrong host.</strong> A sitemap served from one host that lists another, such as www mixed with non-www, or http mixed with https.</li>
        </ul>
        <h2>How to fix it</h2>
        <p>
          List only final, indexable URLs that return 200 on the host serving the sitemap. Replace redirected entries with their targets, remove
          deleted pages, and fix the plugin or build step that generates the file so the problem does not return. Then scan again.
        </p>
        <p>
          ChangeKite finds your sitemap, samples up to five of the URLs it lists and reports any that do not return 200, showing each status and, for
          a redirect, where it points. That is a sample, not every URL in the file. A sitemap that lists URLs on a different host is reported
          separately. Both are warnings. Try the{" "}
          <Link href="/tools/sitemap-urls-redirect-or-404-checker">sitemap URLs redirect or 404 checker</Link>, and see the{" "}
          <Link href="/tools/sitemap-checker">sitemap checker</Link> for the other sitemap checks. Then scan your own site below.
        </p>
      </>
    ),
  },
  {
    slug: "duplicate-page-titles",
    title: "Duplicate page titles: what the warning means and how to fix it",
    description: "Several pages sharing one <title> is a common SEO warning. Why it happens, why it matters, and how to give each page its own title.",
    updated: "2026-11-27",
    steps: [
      { name: "Find the pages that share a title", text: "Scan the site with a duplicate page titles checker such as ChangeKite, or compare the <title> of your main pages by viewing their source." },
      { name: "Find the cause", text: "Look for a template or plugin that writes the same title everywhere, such as a site name used as the whole title, or pagination and filter pages that repeat their parent's title." },
      { name: "Write a title per page", text: "Put what the page is about first and the site name last, so each page has its own title." },
      { name: "Scan again", text: "Confirm the finding is gone and that no page has more than one <title> element." },
    ],
    body: (
      <>
        <p>
          Start with the <Link href="/#scan">free scan</Link> (no account needed) or look at the <Link href="/sample-report">sample report</Link> first.
        
          Free checker, no account needed: <Link href="/tools/duplicate-page-titles-checker">duplicate page titles checker</Link>.
        </p>
        <p>
          The <code>&lt;title&gt;</code> of a page is the clickable headline in search results and the label on the browser tab. When two or more
          pages share the same title, search engines and visitors cannot tell them apart, and the pages compete with each other.
        </p>
        <h2>Why it happens</h2>
        <ul>
          <li><strong>A template that sets one title everywhere</strong>, often just the site name.</li>
          <li><strong>Pagination and filtered lists</strong> that repeat the title of the first page.</li>
          <li><strong>Copied pages</strong> whose title was never changed.</li>
          <li><strong>Two title elements</strong> on one page, usually a theme plus an SEO plugin. Browsers and search engines use only the first.</li>
        </ul>
        <h2>How to fix it</h2>
        <p>
          Give every page a title that reflects its own content, with the page name first and the site name last. Titles around 30&ndash;60
          characters usually fit in search results. If one template is the cause, fix the template rather than single pages, then scan again.
        </p>
        <p>
          ChangeKite reads the title of every page it crawls, compares them case-insensitively and reports each group of pages that share one as a
          warning, naming the first pages in the group. Pages marked noindex are left out of the comparison. A page with more than one title element
          is also a warning. Try the{" "}
          <Link href="/tools/duplicate-page-titles-checker">duplicate page titles checker</Link>, and see the{" "}
          <Link href="/tools/title-and-meta-description-checker">title and meta description checker</Link> for missing, empty, too long or too short
          titles, or the <Link href="/tools/title-tag-length-checker">title tag length checker</Link> for titles over 60 or under 10 characters.
          Then scan your own site below.
        </p>
      </>
    ),
  },
  {
    slug: "meta-description-warnings",
    title: "Meta description warnings: missing, too short, too long or duplicate",
    description: "What each meta description warning means, whether it matters, and how to fix it so every page has its own useful summary.",
    updated: "2026-11-28",
    steps: [
      { name: "Find the affected pages", text: "Scan the site with a meta description checker such as ChangeKite, or view the source of a page and look for <meta name=\"description\">." },
      { name: "Add or fix the description", text: "Write one or two sentences that summarise the page, roughly 50 to 160 characters, with the key message first." },
      { name: "Make each one different", text: "Give every page its own description, or remove it on pages where you cannot write a distinct one." },
      { name: "Keep a single tag", text: "If a theme and an SEO plugin both add a description, turn one off so each page has exactly one." },
    ],
    body: (
      <>
        <p>
          The meta description is the short summary a search engine may show under your page title. It is not a ranking switch, but a clear one gives
          searchers a reason to click. Scans report five kinds of problem with it.
        
          Free checker, no account needed: <Link href="/tools/title-and-meta-description-checker">title and meta description checker</Link> or <Link href="/#scan">scan your whole site free</Link>.
        </p>
        <h2>What each warning means</h2>
        <ul>
          <li><strong>No meta description / empty:</strong> the tag is missing or its content is blank, so search engines pick text from the page themselves. Reported as a warning.</li>
          <li><strong>Too short:</strong> under 50 characters, usually too little to say anything useful. Reported as a notice.</li>
          <li><strong>Too long:</strong> over 160 characters, so it will likely be cut off in results. Put the key message first. Reported as a notice.</li>
          <li><strong>More than one description:</strong> usually a theme plus an SEO plugin both adding one. Keep a single tag. Reported as a notice.</li>
          <li><strong>Duplicate:</strong> several pages share the same description. Write a distinct one for each, or remove it where you cannot. Reported as a warning.</li>
        </ul>
        <h2>How to fix it</h2>
        <p>
          Describe what is on the page in one or two sentences, lead with the most useful part, and keep it between about 50 and 160 characters. If one
          template writes the same text everywhere, fix the template rather than single pages, then scan again. Pages marked noindex are left out of the
          duplicate comparison.
        </p>
        <p>
          Check your site with the <Link href="/tools/title-and-meta-description-checker">title and meta description checker</Link> or the{" "}
          <Link href="/tools/duplicate-meta-descriptions-checker">duplicate meta descriptions checker</Link>. Titles have their own warnings; see{" "}
          <Link href="/guides/duplicate-page-titles">duplicate page titles</Link>. Then scan your own site below.
        </p>
      </>
    ),
  },
  {
    slug: "redirect-chains",
    title: "Redirect chains: what they are and how to fix them",
    description: "A page that takes two or more redirects to load is slower and harder to maintain. How to spot a redirect chain and collapse it into one hop.",
    updated: "2026-11-29",
    steps: [
      { name: "Find the chains", text: "Scan the site with a redirect chain checker such as ChangeKite, which lists every hop with its HTTP status for pages that need two or more redirects." },
      { name: "Find the final URL", text: "Follow the chain to the last address, the one that returns the page." },
      { name: "Redirect in one hop", text: "Change the first redirect so it points straight at the final URL." },
      { name: "Update internal links", text: "Link to the final URL directly, so visitors and crawlers no longer pass through a redirect at all." },
    ],
    body: (
      <>
        <p>
          <strong>Free scan, no account:</strong> the <Link href="/#scan">free scan</Link> lists redirect chains with every hop, and the{" "}
          <Link href="/tools/redirect-chain-checker">redirect chain checker</Link> and{" "}
          <Link href="/tools/internal-links-redirect-checker">internal links that redirect checker</Link> explain what it looks for. See a
          finished report in the <Link href="/sample-report">sample report</Link>.
        </p>
        <p>
          A redirect chain is a URL that sends the browser to a second URL, which sends it on to a third, before the page finally loads. Typical
          causes are stacked rules: <code>http://</code> to <code>https://</code>, then to <code>www</code>, then to a renamed page. One redirect is
          normal; each extra hop adds a round-trip before the visitor sees anything.{" "}
          <Link href="/#scan">Scan your site free, no account needed</Link> to find them, or use the{" "}
          <Link href="/tools/redirect-chain-checker">redirect chain checker</Link> or the{" "}
          <Link href="/tools/internal-links-redirect-checker">internal links that redirect checker</Link>.
        </p>
        <h2>What a scan reports</h2>
        <ul>
          <li><strong>Redirect chain:</strong> a page that needs two or more redirects. The report lists each hop with its status code and the final URL. Reported as a notice.</li>
          <li><strong>Internal link targets redirect:</strong> links on your own pages that point at a URL which redirects, often a missing trailing slash or an <code>http://</code> link. Reported as a notice.</li>
        </ul>
        <h2>How to fix it</h2>
        <p>
          Work out the final URL, then make every old address redirect straight to it in a single hop. After that, update your menus, templates and
          content so internal links use the final URL directly. Both findings are notices: the pages still load, they are just slower and easy to
          tidy up.
        </p>
        <p>
          Run the <Link href="/tools/redirect-chain-checker">redirect chain checker</Link> on your homepage, or look at the{" "}
          <Link href="/sample-report">sample report</Link> to see what a finished report looks like. Related: the{" "}
          <Link href="/tools/http-to-https-redirect-checker">HTTP to HTTPS redirect checker</Link>. Then scan your own site below.
        </p>
      </>
    ),
  },
  {
    slug: "images-missing-alt-text",
    title: "How to fix images missing alt text (and when to use alt=\"\")",
    description: "Find every <img> with no alt attribute, add useful alt text, and use empty alt=\"\" for decorative images so screen readers skip them.",
    updated: "2026-11-30",
    steps: [
      { name: "Find the images", text: "Scan the site with an image alt text checker such as ChangeKite, which lists the images without an alt attribute page by page." },
      { name: "Decide what each image is", text: "If the image carries information or acts as a link or button, it needs a short description. If it is purely decoration, it needs an empty alt." },
      { name: "Add the attribute", text: "Write alt=\"a short description\" for meaningful images, or alt=\"\" for decorative ones." },
      { name: "Scan again", text: "Run the scan again to confirm the warnings are gone." },
    ],
    body: (
      <>
        <p>
          Screen-reader users hear an image’s alt text instead of seeing it. When an <code>&lt;img&gt;</code> has no <code>alt</code> attribute at
          all, many screen readers read out the file name instead, which is rarely helpful.{" "}
          <Link href="/#scan">Scan your site free, no account needed</Link> to see which images are missing alt, or jump to the{" "}
          <Link href="/tools/decorative-images-empty-alt-checker">decorative image checker</Link> or the{" "}
          <Link href="/tools/images-loaded-over-http-checker">images loaded over HTTP checker</Link>.
        </p>
        <p>
          <strong>Free scan, no account:</strong> use the <Link href="/tools/image-alt-text-checker">image alt text checker</Link> to list every
          image missing alt, page by page, or <Link href="/#scan">scan your own site free</Link> from the homepage. See a finished report in the{" "}
          <Link href="/sample-report">sample report</Link>.
        </p>
        <h2>What a scan reports</h2>
        <ul>
          <li>
            <strong>Images without an alt attribute:</strong> one finding per page, listing the images concerned. Reported as a warning.
          </li>
          <li>
            <strong>Not flagged:</strong> images with <code>alt=""</code> (the correct markup for decoration) and images marked{" "}
            <code>aria-hidden="true"</code>.
          </li>
        </ul>
        <h2>A worked example</h2>
        <p>
          Say one page has three <code>&lt;img&gt;</code> tags with no <code>alt</code> attribute. The scan reports one warning for that page, worded
          like this (the file names are illustrative):
        </p>
        <ul>
          <li>
            <strong>Finding:</strong> 3 images without an alt attribute
          </li>
          <li>
            <strong>Detail:</strong> Images: /img/hero.jpg, /img/team.jpg, /img/badge.svg
          </li>
          <li>
            <strong>Suggested fix:</strong> add alt text that describes what the image shows or does; for purely decorative images use an empty{" "}
            <code>alt=""</code>.
          </li>
        </ul>
        <p>
          After you fix the markup and scan again, that page drops out of the findings. The detail line names up to four images and says how many
          more there are. Ready to try it on your own pages? Use the <Link href="/#scan">scan box on the homepage</Link>.
        </p>
        <h2>How to fix it</h2>
        <p>
          For an image that shows something or works as a link, describe what it shows or does in a few words. For a purely decorative image, set an
          empty <code>alt=""</code> so screen readers skip it. The check only looks at the HTML your server sends, and it is not a full accessibility audit.
        </p>
        <p>
          Want to know how many images on your own pages still need this? <a href="#scan">Scan your site free at the top of this page</a>: it lists
          the images without an alt attribute, page by page, and you can fix them with this list in hand.
        </p>
        <p>
          Not sure whether an image needs a description or an empty alt? Use the{" "}
          <Link href="/tools/decorative-images-empty-alt-checker">decorative image and empty alt checker</Link> to list the images that still need that
          decision. Or run the <Link href="/tools/image-alt-text-checker">image alt text checker</Link> on your homepage, use the{" "}
          <Link href="/tools/missing-alt-text-seo-checker">missing alt text checker for SEO</Link> to see which pages to fix first, or look at the{" "}
          <Link href="/sample-report">sample report</Link> to see what a finished report looks like.
        </p>
        <h2>Related image checks</h2>
        <p>
          While you are fixing image markup, also check that the images load securely: the{" "}
          <Link href="/tools/images-loaded-over-http-checker">images loaded over HTTP checker</Link> lists images still requested over{" "}
          <code>http://</code> on HTTPS pages, and the guide on <Link href="/guides/images-loaded-over-http">images loaded over HTTP</Link> explains
          how to fix them. If your images are lazy-loaded with <code>data-src</code>, the{" "}
          <Link href="/tools/lazy-loaded-images-alt-text-checker">lazy-loaded images alt text checker</Link> covers that case. If the padlock
          is missing after a move to HTTPS, read <Link href="/guides/not-secure-after-moving-to-https">&ldquo;not secure&rdquo; after moving to HTTPS</Link>.
        </p>
        <p>
          Alt text is one of several on-page basics that search engines read from your HTML. The same scan also reports pages with no title, see{" "}
          <Link href="/guides/missing-page-title">page has no title tag</Link>, and pages with no description, see{" "}
          <Link href="/guides/missing-meta-description">missing meta description</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "internal-links-403-forbidden",
    title: "Internal links that return 403 Forbidden or 401: what to do",
    description: "A link on your own site that answers 403 Forbidden or 401 Unauthorized is either a private page or a server rule that blocks the wrong thing. How to tell which and how to fix it.",
    updated: "2026-12-01",
    steps: [
      { name: "Find the links", text: "Scan the site with a link checker such as ChangeKite, which lists internal links answering 401 or 403 together with the page that links to them." },
      { name: "Open the link yourself", text: "If it loads for you while logged out, a firewall or bot rule is blocking automated requests. If it asks you to log in or is denied, the page is restricted." },
      { name: "Decide who the page is for", text: "If it should be private, remove the public link to it. If it should be public, fix the server, firewall or plugin rule that blocks it." },
      { name: "Scan again", text: "Run the scan again to confirm the finding is gone." },
    ],
    body: (
      <>
        <p>
          A link that leads visitors to a <strong>403 Forbidden</strong> or <strong>401 Unauthorized</strong> page is not the same as a 404. The
          page exists, but the server refuses to show it. That is correct for an admin area and a bug for a public product page.
        
          Free checker, no account needed: <Link href="/tools/internal-links-403-forbidden-checker">403 links checker</Link> or <Link href="/#scan">scan your whole site free</Link>.
        </p>
        <h2>What a scan reports</h2>
        <ul>
          <li>
            <strong>Internal link answering 401 or 403:</strong> reported as a notice, not as broken, because the page may be private on purpose.
            The finding names the target and the page that links to it.
          </li>
          <li>
            <strong>Other 4xx and 5xx answers:</strong> reported as broken internal links, which are critical.
          </li>
          <li>
            <strong>Links on a non-standard port or non-public address:</strong> listed as a notice without being checked, because ChangeKite only
            fetches ports 80 and 443 on public addresses.
          </li>
        </ul>
        <h2>How to tell the cause</h2>
        <p>
          Open the link in a private browser window. If it is denied there too, the page is restricted: remove the public link, or make the page
          public. If it works for you but the scan sees 403, a firewall, security plugin or bot-protection rule may answer automated requests
          differently from browsers; check those rules.
        </p>
        <p>
          Run the <Link href="/tools/internal-links-403-forbidden-checker">401/403 internal link checker</Link> on your homepage, or look at the{" "}
          <Link href="/sample-report">sample report</Link> to see what a finished report looks like.
        </p>
      </>
    ),
  },
  {
    slug: "external-links-dead-domain",
    title: "Outbound links to dead domains or bad certificates: how to find and fix them",
    description: "A link to another site can break without you touching anything: the domain expires, the certificate lapses or the page disappears. How to find those links and what to do with each.",
    updated: "2026-12-02",
    steps: [
      { name: "Find the outbound links", text: "Scan the site with a link checker such as ChangeKite, which lists external links whose domain does not resolve, whose certificate fails or that return an error, with the page that links to them." },
      { name: "Check each one in a browser", text: "Open the link. A domain that no longer exists or a certificate warning means visitors see the same problem." },
      { name: "Fix or remove it", text: "Correct a mistyped domain, link to a working https address, or replace the link with the page's new address or remove it." },
      { name: "Scan again", text: "Run the scan again to confirm the finding is gone." },
    ],
    body: (
      <>
        <p>
          Links to other sites rot without any change on your side. A partner lets a domain expire, a blog moves, or a certificate lapses and
          your visitors land on a browser warning.
        
          Free checker, no account needed: <Link href="/tools/external-links-dead-domain-checker">dead external links checker</Link> or <Link href="/#scan">scan your whole site free</Link>.
        </p>
        <h2>What a scan reports</h2>
        <ul>
          <li>
            <strong>Domain does not resolve:</strong> a warning. The domain may have expired or been mistyped.
          </li>
          <li>
            <strong>Certificate problem:</strong> a warning. Visitors see a security warning when they follow the link.
          </li>
          <li>
            <strong>404 or other 4xx:</strong> a warning; replace the link with the new address or remove it.
          </li>
          <li>
            <strong>5xx server error:</strong> a warning too, but it may be temporary, so re-check later before removing the link.
          </li>
          <li>
            <strong>Could not be verified:</strong> a single notice for links that answered 401, 403 or 429, timed out or reset the connection.
            Bot-protected sites do this often, so open them in a browser to confirm.
          </li>
        </ul>
        <h2>How to fix them</h2>
        <p>
          For a dead domain, check the spelling first. If the site is really gone, remove the link or point to an archived copy. For a
          certificate problem, try the https address of the site; if it still warns, remove the link.
        </p>
        <p>
          Run the <Link href="/tools/external-links-dead-domain-checker">external link checker</Link> on your homepage, or look at the{" "}
          <Link href="/sample-report">sample report</Link> to see what a finished report looks like. Links to localhost or private addresses are
          reported separately: see <Link href="/guides/links-to-localhost">why your site links to localhost</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "sitemap-wrong-host",
    title: "Sitemap lists www or http URLs: how to fix a sitemap on the wrong host",
    description: "After a move to www, a new domain or HTTPS, a sitemap generator often keeps writing the old host. How to spot it and fix the generator setting.",
    updated: "2026-12-03",
    steps: [
      { name: "Open your sitemap", text: "Load /sitemap.xml and read the host in the <loc> entries: www or not, http or https, old or new domain." },
      { name: "Compare with your real host", text: "The host in the entries should be the one your site finally serves, the one visitors end up on after redirects." },
      { name: "Change the generator's site URL", text: "Set the base or site URL option of your sitemap plugin, framework config or build script to that host and regenerate the file." },
      { name: "Scan again", text: "Run the scan again and confirm the warning is gone." },
    ],
    body: (
      <>
        <p>
          www.example.com and example.com are different hosts, and so are http:// and https:// addresses. A sitemap should list URLs on the same
          host it is served from. After a migration the generator often still writes the old one, so every entry points somewhere your site now
          redirects.
        
          Free checker, no account needed: <Link href="/tools/sitemap-wrong-host-checker">sitemap host checker</Link> or <Link href="/#scan">scan your whole site free</Link>.
        </p>
        <h2>What ChangeKite reports</h2>
        <p>
          ChangeKite reads your sitemap, samples a few of the URLs it lists and compares their host with your site's host. If they differ it
          shows a warning, &ldquo;The sitemap lists URLs on a different host&rdquo;, with up to three example URLs. Because it is a sample, one
          example usually means the generator uses the wrong host for the whole file. Sampled URLs that redirect or error are reported
          separately as URLs that do not return 200.
        </p>
        <h2>How to fix it</h2>
        <p>
          Pick the one host your site really uses, redirect the others to it, and set that host in the generator's base URL setting. Regenerate
          the sitemap, reload it and check that every entry uses the final host. Then scan again.
        </p>
        <p>
          Try the <Link href="/tools/sitemap-wrong-host-checker">sitemap wrong host checker</Link>, read the guide on{" "}
          <Link href="/guides/sitemap-urls-redirect-or-404">sitemap URLs that redirect or return 404</Link>, or look at the{" "}
          <Link href="/sample-report">sample report</Link> to see what a finished report looks like.
        </p>
      </>
    ),
  },
  {
    slug: "linked-pages-not-crawled-robots-txt",
    title: "“Linked URLs were not crawled because robots.txt disallows them”: what it means",
    description: "What the robots.txt notice in a ChangeKite report means, how to tell blocked-on-purpose pages from accidental ones, and how to narrow a Disallow rule.",
    updated: "2026-12-04",
    steps: [
      { name: "Read the example URLs", text: "Open the Crawl notice in your report: it gives the number of linked URLs skipped and up to five examples." },
      { name: "Decide if each block is intended", text: "Admin, cart, login and internal search pages are usually fine to block. Pages you want in search results are not." },
      { name: "Find the matching rule", text: "Open /robots.txt and find the Disallow line whose path is a prefix of the example URL." },
      { name: "Narrow or remove the rule, then scan again", text: "Make the path more specific, or add an Allow line for the pages you want, then run the scan again." },
    ],
    body: (
      <>
        <p>
          A ChangeKite report can include a notice such as &ldquo;3 linked URLs were not crawled because robots.txt disallows them&rdquo;. It is
          a notice, not an error: blocking some paths is often deliberate, so ChangeKite only reports it and lists up to five example URLs.
        
          Free checker, no account needed: <Link href="/tools/pages-blocked-by-robots-txt-checker">pages blocked by robots.txt checker</Link> or <Link href="/#scan">scan your whole site free</Link>.
        </p>
        <h2>What ChangeKite does</h2>
        <p>
          Before it fetches a linked page, ChangeKite checks your robots.txt. It follows the group for ChangeKiteBot, or the <code>*</code> group
          if there is no group for it, and never requests a URL that group disallows. Skipped pages are counted and listed in the notice, and
          they are not checked for other problems such as broken links or missing titles.
        </p>
        <h2>Intended or accidental?</h2>
        <ul>
          <li>Rules match by path prefix: <code>Disallow: /p</code> also covers <code>/products</code> and <code>/pricing</code>.</li>
          <li>A rule left over from a staging site or an old folder layout can still match pages that now matter.</li>
          <li>If an example URL is a page you want in search results, the rule that matches it needs narrowing.</li>
        </ul>
        <h2>How to fix it</h2>
        <p>
          Make the Disallow path more specific, for example <code>/admin/</code> instead of <code>/a</code>, or remove it. If you do nothing,
          nothing breaks: the notice just tells you which pages the scan could not look at. If robots.txt blocks everything for every crawler,
          ChangeKite reports that separately as critical; see the guide on{" "}
          <Link href="/guides/robots-txt-blocking-search-engines">robots.txt blocking search engines</Link>.
        </p>
        <p>
          Try the <Link href="/tools/pages-blocked-by-robots-txt-checker">robots.txt blocked pages checker</Link>, or look at the{" "}
          <Link href="/sample-report">sample report</Link> to see what a finished report looks like.
        </p>
      </>
    ),
  },
  {
    slug: "robots-txt-no-sitemap-line",
    title: "“robots.txt does not reference a sitemap”: how to add the Sitemap line",
    description: "What the robots.txt Sitemap notice in a ChangeKite report means, whether it matters, and the one line to add so every crawler can find your sitemap.",
    updated: "2026-12-05",
    steps: [
      { name: "Find your sitemap's full address", text: "Open /sitemap.xml (or wherever your generator publishes it) and copy the complete URL, including https:// and the right host." },
      { name: "Open robots.txt", text: "Load /robots.txt on your site, or open the file in your project or CMS settings." },
      { name: "Add the Sitemap line", text: "Add a line such as Sitemap: https://yoursite/sitemap.xml on its own line. It does not belong to any User-agent group." },
      { name: "Scan again", text: "Run the scan again and confirm the notice is gone." },
    ],
    body: (
      <>
        <p>
          Start with the <Link href="/sample-report">sample report</Link> to see how notices look. A ChangeKite report can include the notice
          &ldquo;robots.txt does not reference a sitemap&rdquo;. It is a notice, not an error: nothing is broken, but your robots.txt could
          tell crawlers where the sitemap is and does not.
        
          Free checker, no account needed: <Link href="/tools/robots-txt-sitemap-line-checker">robots.txt sitemap line checker</Link> or <Link href="/#scan">scan your whole site free</Link>.
        </p>
        <h2>What ChangeKite does</h2>
        <p>
          ChangeKite reads your robots.txt and looks for Sitemap lines. If there are none, it reports the notice and suggests adding a line like
          &ldquo;Sitemap: https://yoursite/sitemap.xml&rdquo;. If no XML sitemap can be found at all, that is reported separately as a
          warning.
        </p>
        <h2>Does it matter?</h2>
        <p>
          Crawlers read robots.txt before anything else, so a Sitemap line lets any of them discover the sitemap without being given its address
          one by one. If you already submit the sitemap to the search engines you care about, the notice is low priority.
        </p>
        <h2>How to fix it</h2>
        <ul>
          <li>Use the full absolute URL of the sitemap, not a relative path.</li>
          <li>Use the host your site finally serves (see <Link href="/guides/sitemap-wrong-host">sitemap on the wrong host</Link>).</li>
          <li>You can list several Sitemap lines if you have more than one file.</li>
        </ul>
        <p>
          Try the <Link href="/tools/robots-txt-sitemap-line-checker">robots.txt Sitemap line checker</Link> or the{" "}
          <Link href="/tools/sitemap-checker">sitemap checker</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "missing-page-title",
    title: "Page has no title tag: how to find and fix it",
    description: "Find pages with a missing, empty or doubled <title> and fix the page or template behind them.",
    updated: "2026-12-06",
    steps: [
      { name: "Scan your site", text: "Enter your homepage in the free scan, no account needed, and open the Page titles section of the report." },
      { name: "Note the page named in each finding", text: "Each finding names the page that has no title, an empty title or more than one." },
      { name: "Fix the page or its template", text: "Keep exactly one descriptive <title> inside <head>. If many pages are affected, fix the shared template." },
      { name: "Scan again", text: "Run the scan again and confirm the findings are gone." },
    ],
    body: (
      <>
        <p>
          Start with the <Link href="/#scan">free scan</Link> (no account needed) or look at the <Link href="/sample-report">sample report</Link> first.
          A ChangeKite report can say a page has no &lt;title&gt; element, an empty one, or more than one.
        
          Free checker, no account needed: <Link href="/tools/missing-page-title-checker">missing page title checker</Link>.
        </p>
        <h2>How serious is it?</h2>
        <p>
          A missing or empty title is reported as critical. Several &lt;title&gt; elements on one page are reported as a warning. The title is the
          clickable headline in search results and the label on the browser tab, so a page without one is hard to recognise in either place.
        </p>
        <h2>How to fix it</h2>
        <ul>
          <li>Missing: add one descriptive &lt;title&gt; inside &lt;head&gt;, or fix the template that leaves it out.</li>
          <li>Empty: write a title that says what the page is about, ideally 30&ndash;60 characters.</li>
          <li>Multiple: keep exactly one &lt;title&gt; in &lt;head&gt; and remove the others, often left over from a theme or plugin.</li>
        </ul>
        <p>
          Titles that are too long, too short or shared by several pages are flagged by the same check; see{" "}
          <Link href="/guides/duplicate-page-titles">duplicate page titles</Link>, or check lengths with the{" "}
          <Link href="/tools/title-tag-length-checker">title tag length checker</Link>. Try the{" "}
          <Link href="/tools/missing-page-title-checker">missing page title checker</Link> or the{" "}
          <Link href="/tools/title-and-meta-description-checker">title and meta description checker</Link>. Images with no alt attribute
          are reported by the same scan: see <Link href="/guides/images-missing-alt-text">images missing alt text</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "missing-meta-description",
    title: "Missing meta description: how to find and add one",
    description: "Find pages with a missing, empty or doubled meta description and add one in the page or template behind them.",
    updated: "2026-12-07",
    steps: [
      { name: "Scan your site", text: "Enter your homepage in the free scan, no account needed, and open the Meta descriptions section of the report." },
      { name: "Note the page named in each finding", text: "Each finding names the page that has no meta description, an empty one or more than one." },
      { name: "Add one summary per page", text: "Put a single <meta name=\"description\" content=\"...\"> tag in <head> with a one- or two-sentence summary. If many pages are affected, fix the shared template." },
      { name: "Scan again", text: "Run the scan again and confirm the findings are gone." },
    ],
    body: (
      <>
        <p>
          Start with the <Link href="/#scan">free scan</Link> (no account needed) or look at the <Link href="/sample-report">sample report</Link> first.
          A ChangeKite report can say a page has no meta description, an empty one, or more than one.
        
          Free checker, no account needed: <Link href="/tools/missing-meta-description-checker">missing meta description checker</Link>.
        </p>
        <h2>How serious is it?</h2>
        <p>
          A missing or empty meta description is reported as a warning; more than one on a page is a notice. Search engines often show the description
          under your title, and without one they pick text from the page themselves, which is rarely the sentence you would have chosen.
        </p>
        <h2>How to fix it</h2>
        <ul>
          <li>Missing: add <code>&lt;meta name=&quot;description&quot; content=&quot;...&quot;&gt;</code> inside &lt;head&gt;, or fix the template that leaves it out.</li>
          <li>Empty: fill in the content attribute with a one- or two-sentence summary of about 70&ndash;160 characters, or remove the empty tag.</li>
          <li>Multiple: keep a single tag; a theme and an SEO plugin often both add one.</li>
        </ul>
        <p>
          Descriptions that are too short, too long or shared by several pages are flagged by the same check; see{" "}
          <Link href="/guides/meta-description-warnings">meta description warnings</Link>. To run step 1 now, scan with the{" "}
          <Link href="/tools/missing-meta-description-checker">missing meta description checker</Link> or the{" "}
          <Link href="/tools/title-and-meta-description-checker">title and meta description checker</Link>, then scan again after the fix (step 4). Missing titles have their own guide:{" "}
          <Link href="/guides/missing-page-title">page has no title tag</Link>. Images are checked too: see{" "}
          <Link href="/guides/images-missing-alt-text">images missing alt text</Link> and the{" "}
          <Link href="/tools/missing-alt-text-seo-checker">missing alt text checker for SEO</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "noindex-and-canonical-conflict",
    title: "Page is noindex but has a canonical to another URL: which signal wins?",
    description: "What the \u201cnoindex but also canonicalises to another URL\u201d warning in a ChangeKite report means, why mixed signals are risky, and how to pick one.",
    updated: "2026-12-11",
    steps: [
      { name: "Scan your site", text: "Enter your homepage in the free scan, no account needed, and open the Canonical URLs section of the report." },
      { name: "Find the pages named in the warning", text: "Each finding names a page that is noindex and whose canonical points at a different URL." },
      { name: "Pick one signal", text: "Either keep noindex and remove the canonical, or make the page indexable and let the canonical consolidate it." },
      { name: "Scan again", text: "Run the scan again and confirm the warning is gone." },
    ],
    body: (
      <>
        <p>
          Start with the <Link href="/#scan">free scan</Link> (no account needed) or look at the <Link href="/sample-report">sample report</Link> first.
          A ChangeKite report can warn that a page &ldquo;is noindex but also canonicalises to another URL&rdquo;.
        
          Free checker, no account needed: <Link href="/tools/noindex-canonical-conflict-checker">noindex and canonical conflict checker</Link>.
        </p>
        <h2>Why it is a problem</h2>
        <p>
          <code>noindex</code> says &ldquo;keep this page out of search results&rdquo;. A canonical pointing at another URL says &ldquo;treat that other
          page as the main version of this one&rdquo;. Together the page tells search engines two opposite things, and the mixed signal can drop the
          target page too. ChangeKite reports it as a warning.
        </p>
        <h2>What is flagged, and what is not</h2>
        <ul>
          <li>Flagged: a noindex page whose canonical resolves to a different URL than the page itself.</li>
          <li>Not flagged: a noindex page with a self-referencing canonical.</li>
          <li>ChangeKite reads the canonical from &lt;head&gt; and from the Link HTTP header of each crawled page.</li>
        </ul>
        <h2>How to fix it</h2>
        <ul>
          <li>Page should stay out of search: keep noindex and remove the canonical to another URL (or point it at the page itself).</li>
          <li>Page is a duplicate you want merged into another: remove noindex and keep the canonical, so the signals can be consolidated.</li>
          <li>Check themes and SEO plugins: one often adds noindex while another adds the canonical.</li>
        </ul>
        <p>
          The same check also reports canonicals whose target returns an error (critical) or redirects (warning); see{" "}
          <Link href="/guides/wrong-canonical-tag">wrong canonical tag</Link>. To run step 1 now, scan with the{" "}
          <Link href="/tools/noindex-canonical-conflict-checker">noindex and canonical conflict checker</Link> or the{" "}
          <Link href="/tools/canonical-tag-checker">canonical tag checker</Link>, then scan again after the fix (step 4).
        </p>
      </>
    ),
  },
  {
    slug: "robots-txt-server-error",
    title: "robots.txt returns a 5xx server error: why Google may stop crawling and how to fix it",
    description: "What the critical \u201crobots.txt returns a server error\u201d finding in a ChangeKite report means, why a 5xx robots.txt is worse than a missing one, and how to fix it.",
    updated: "2026-12-15",
    steps: [
      { name: "Scan your site", text: "Enter your homepage in the free scan, no account needed, and open the robots.txt section of the report." },
      { name: "Read the status code", text: "The critical finding shows the status code your /robots.txt returned, 500 or above." },
      { name: "Make robots.txt answer normally", text: "Make /robots.txt return 200 with your rules, or 404 if you have no file. Check the server, plugin or app that generates it." },
      { name: "Scan again", text: "Run the scan again and confirm the finding is gone." },
    ],
    body: (
      <>
        <p>
          Start with the <Link href="/#scan">free scan</Link> (no account needed) or look at the <Link href="/sample-report">sample report</Link> first.
          A ChangeKite report can say &ldquo;robots.txt returns a server error&rdquo; followed by a status code such as 500 or 503.
        
          Free checker, no account needed: <Link href="/tools/robots-txt-server-error-checker">robots.txt server error checker</Link>.
        </p>
        <h2>Why it is critical</h2>
        <p>
          ChangeKite requests your robots.txt on every scan. If the status is 500 or above, it reports a critical finding, because Google treats a 5xx
          robots.txt as &ldquo;do not crawl anything&rdquo;. Crawling can stall for the whole site until the file can be read again.
        </p>
        <h2>A server error is not the same as a missing file</h2>
        <ul>
          <li>No robots.txt (404): reported only as a notice, because crawlers then assume everything may be crawled.</li>
          <li>robots.txt with a 5xx status: reported as critical, and ChangeKite stops there without reading any rules.</li>
        </ul>
        <h2>How to fix it</h2>
        <ul>
          <li>Make /robots.txt return 200 with your rules, or 404 if you have none.</li>
          <li>Check what generates the file: a plugin, a framework route or a server rule that fails on that path.</li>
          <li>The report shows the status at the time of the scan, so scan again after a fix or a restart.</li>
        </ul>
        <p>
          To run step 1 now, scan with the <Link href="/tools/robots-txt-server-error-checker">robots.txt server error checker</Link>, then scan again
          after the fix (step 4). A site-wide block is a different problem; see{" "}
          <Link href="/guides/robots-txt-blocking-search-engines">is robots.txt blocking your whole site?</Link> and{" "}
          <Link href="/guides/robots-txt-no-sitemap-line">robots.txt does not reference a sitemap</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "links-to-localhost",
    title: "Why does my site link to localhost or a private IP? How to find and fix those links",
    description: "A link to http://localhost:3000 or an intranet address works on your machine and nowhere else. What the ChangeKite notice means and how to fix each link.",
    updated: "2026-12-16",
    steps: [
      { name: "Scan your site", text: "Enter your homepage in the free scan, no account needed, and open External links in the report." },
      { name: "Read the notice", text: "Look for the notice about links to private, local or non-standard addresses. It lists up to six of the addresses it found." },
      { name: "Replace each link", text: "Use the public https:// address of the page, or remove the link." },
      { name: "Scan again", text: "Run the scan again and confirm the notice is gone." },
    ],
    body: (
      <>
        <p>
          Start with the <Link href="/#scan">free scan</Link> (no account needed) or look at the <Link href="/sample-report">sample report</Link> first.
          A ChangeKite report can say that some links &ldquo;point to private, local or non-standard addresses&rdquo;.
        
          Free checker, no account needed: <Link href="/tools/links-to-localhost-checker">links-to-localhost checker</Link>.
        </p>
        <h2>Why it happens</h2>
        <p>
          A link like http://localhost:3000/pricing or an intranet host name works on the computer or network where it was written, so it often
          slips into content during development and gets published. For visitors it is a dead link.
        </p>
        <h2>What ChangeKite does and does not do</h2>
        <ul>
          <li>It collects the external links it finds while crawling and lists those that point to localhost, intranet hosts, raw IP addresses or unusual ports.</li>
          <li>It does not fetch these links for security reasons, so the notice lists the addresses instead of testing them.</li>
          <li>It is reported as a notice, not a warning.</li>
        </ul>
        <h2>How to fix it</h2>
        <ul>
          <li>Replace each address with the public https:// address of the page it should point to.</li>
          <li>If the target is not public, remove the link.</li>
          <li>Search your templates and editor content for the addresses in the notice, then scan again.</li>
        </ul>
        <p>
          To run step 1 now, scan with the <Link href="/tools/links-to-localhost-checker">localhost links checker</Link>, then scan again after the fix
          (step 4). Outbound links that fail in other ways are covered in{" "}
          <Link href="/guides/external-links-dead-domain">outbound links to dead domains or bad certificates</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "images-loaded-over-http",
    title: "Images loading over http:// on an https page: fix “not secure”",
    description: "Find the images on an https page that still load over http:// and change each one to https so the padlock can show.",
    updated: "2026-12-17",
    steps: [
      { name: "Scan your site", text: "Enter your https homepage in the free scan, no account needed, and open Mixed content in the report." },
      { name: "Read the warning", text: "Look for the warning about image/media resources loaded over http://. It names the page and up to five of the URLs." },
      { name: "Switch each URL to https", text: "Change the address to https:// or to a relative URL, and make sure the file is served over HTTPS. If the other host has no HTTPS, host the file yourself or remove it." },
      { name: "Scan again", text: "Run the scan again and confirm the warning is gone." },
    ],
    body: (
      <>
        <p>
          Start with the <Link href="/#scan">free scan</Link> (no account needed) or look at the <Link href="/sample-report">sample report</Link> first.
          A ChangeKite report can say that a page has &ldquo;image/media resources loaded over http://&rdquo;.
        
          Free checker, no account needed: <Link href="/tools/images-loaded-over-http-checker">images loaded over HTTP checker</Link>.
        </p>
        <h2>Why one image matters</h2>
        <p>
          The page is delivered over HTTPS, but an image on it is requested over plain <code>http://</code>. Browsers may upgrade or block such
          passive content and can show the page as not fully secure. Scripts, stylesheets and frames over http:// are a different, more serious
          case (ChangeKite reports them as critical); this guide is about images and media.
        </p>
        <h2>Where these images hide</h2>
        <ul>
          <li>Pictures inside older articles, stored with <code>http://</code> addresses in the database.</li>
          <li><code>srcset</code> lists and <code>&lt;source&gt;</code> tags, which are easy to miss when searching for <code>src=</code>.</li>
          <li>Video posters, audio and video files and <code>&lt;track&gt;</code> files.</li>
          <li>Favicons and preload links in the page head.</li>
        </ul>
        <h2>What ChangeKite does and does not do</h2>
        <ul>
          <li>It reads the HTML of every https page it crawls and lists the http:// image and media URLs it finds, by page.</li>
          <li>It reports them as a warning.</li>
          <li>It does not run JavaScript, so images that scripts add after load are not seen.</li>
        </ul>
        <h2>How to fix it</h2>
        <ul>
          <li>Change each address to <code>https://</code> or to a relative URL such as <code>/images/photo.jpg</code>.</li>
          <li>If the other host does not serve HTTPS, copy the file to your own server or remove it.</li>
          <li>Fix the source (template, theme setting, database content), then scan again.</li>
        </ul>
        <p>
          To run step 1 now, use the <Link href="/tools/images-loaded-over-http-checker">images over http:// checker</Link>. For scripts, stylesheets
          and forms over http://, use the <Link href="/tools/mixed-content-checker">mixed content checker</Link>, and see the wider{" "}
          <Link href="/guides/not-secure-after-moving-to-https">&ldquo;not secure&rdquo; after moving to HTTPS</Link> guide. While you are
          in the image markup, also check for images with no alt attribute: see{" "}
          <Link href="/guides/images-missing-alt-text">how to fix images missing alt text</Link> or run the{" "}
          <Link href="/tools/missing-alt-text-seo-checker">missing alt text checker for SEO</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "internal-links-that-redirect",
    title: "Why do my internal links point at redirecting URLs? How to find and fix them",
    description: "Links to http:// addresses, missing trailing slashes or old slugs work, but every click takes a redirect. What the ChangeKite notice lists and how to update each link.",
    updated: "2026-12-18",
    steps: [
      { name: "Scan your site", text: "Enter your homepage in the free scan, no account needed, and open Internal links in the report." },
      { name: "Read the notice", text: "Look for the notice saying how many internal link targets redirect. It lists up to five as the linked URL followed by an arrow and the address it redirects to." },
      { name: "Link to the final URL", text: "Change those links in your navigation, content or templates to the address shown after the arrow." },
      { name: "Scan again", text: "Run the scan again and confirm the notice is gone." },
    ],
    body: (
      <>
        <p>
          Start with the <Link href="/#scan">free scan</Link> (no account needed) or look at the <Link href="/sample-report">sample report</Link> first.
          A ChangeKite report can say that some &ldquo;internal link targets redirect&rdquo;.
        
          Free checker, no account needed: <Link href="/tools/internal-links-redirect-checker">internal links redirect checker</Link>.
        </p>
        <h2>Why it happens</h2>
        <p>
          The link works, but the address it points at only answers with a redirect to the real page. Typical causes are an{" "}
          <code>http://</code> link on an https:// site, a link without the trailing slash that the server redirects to the version with it, and
          a link to an old slug after a page was moved.
        </p>
        <h2>What ChangeKite does and does not do</h2>
        <ul>
          <li>It checks the target of every internal link it finds, without following redirects, and lists the ones that answer with a redirect.</li>
          <li>Each entry shows the linked URL, an arrow and the address it redirects to; the notice shows up to five and a count of the rest.</li>
          <li>It is reported as a notice, not a warning: the pages still load.</li>
          <li>Broken links (4xx and 5xx) are reported separately, and a page that needs two or more redirects is reported as a redirect chain.</li>
        </ul>
        <h2>How to fix it</h2>
        <ul>
          <li>Change each link to the final URL shown after the arrow.</li>
          <li>Fix the source, such as the menu, footer, template or editor content, so the same link is not published again.</li>
          <li>Keep the redirect in place for visitors and search engines that still use the old address.</li>
        </ul>
        <p>
          To run step 1 now, scan with the <Link href="/tools/internal-links-redirect-checker">redirecting links checker</Link>, then scan again
          after the fix (step 4). For pages that need two or more hops, see{" "}
          <Link href="/guides/redirect-chains">redirect chains</Link>.
        </p>
      </>
    ),
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
