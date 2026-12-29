"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ScanProgress, ScanReport } from "@/lib/scanner/types";
import { Report } from "./Report";
import { ReportPaywall } from "./ReportPaywall";
import type { LockedSummary } from "@/lib/report-gate";
import type { ReportOffer } from "@/lib/offer";
import { CopyLink } from "./CopyLink";
import { track } from "@/lib/client/track";

type StreamEvent =
  | { type: "accepted"; url: string; maxPages?: number }
  | { type: "progress"; event: ScanProgress }
  | { type: "result"; id: string; reportUrl: string; report: ScanReport; locked?: LockedSummary | null }
  | { type: "error"; error: string };

interface LogLine {
  t: number;
  text: string;
}

type State =
  | { kind: "idle" }
  | { kind: "running"; url: string; started: number; phase: string; pages: number; maxPages: number; log: LogLine[] }
  | { kind: "done"; id: string; reportUrl: string; report: ScanReport; locked: LockedSummary | null }
  | { kind: "error"; message: string };

const PHASE_LABEL: Record<string, string> = {
  robots: "Reading robots.txt",
  crawl: "Crawling pages",
  links: "Checking internal links",
  external: "Checking external links",
  sitemap: "Checking the sitemap",
  https: "Checking HTTPS and the certificate",
  report: "Writing the report",
};

function shortPath(url: string): string {
  try {
    const u = new URL(url);
    return (u.pathname + u.search).slice(0, 80) || "/";
  } catch {
    return url;
  }
}

/**
 * layout="hero": the root uses display:contents so the form and the results become items of the
 * home hero's grid (form under the headline, results across the full width below).
 */
export function Scanner({
  offer,
  layout = "block",
  cta = "Scan free",
  resultsId,
}: {
  offer: ReportOffer;
  layout?: "block" | "hero" | "tile";
  cta?: string;
  /** When set (and the element exists), progress and results render there instead of under the form. */
  resultsId?: string;
}) {
  const hero = layout === "hero";
  const tile = layout === "tile" || hero;
  const [portalEl, setPortalEl] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (resultsId) setPortalEl(document.getElementById(resultsId));
  }, [resultsId]);
  const inputId = useId();
  const hintId = useId();
  const [url, setUrl] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const [announce, setAnnounce] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  const running = state.kind === "running";

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (state.kind === "done") reportRef.current?.focus();
    if (state.kind === "error") errorRef.current?.focus();
  }, [state.kind]);

  useEffect(() => () => abortRef.current?.abort(), []);

  // Results rendered elsewhere on the page: bring them into view when a scan starts.
  useEffect(() => {
    if (running && portalEl) {
      const calm = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      portalEl.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "nearest" });
    }
  }, [running, portalEl]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = url.trim();
    if (!value) {
      inputRef.current?.focus();
      return;
    }
    if (running) return;
    const controller = new AbortController();
    abortRef.current = controller;
    const started = Date.now();
    setNow(started);
    setState({ kind: "running", url: value, started, phase: "Starting", pages: 0, maxPages: offer.freePages, log: [{ t: started, text: `Request accepted for ${value}` }] });
    setAnnounce("Scan started.");

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/x-ndjson" },
        body: JSON.stringify({ url: value }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        let message = `The scan could not start (HTTP ${res.status}).`;
        try {
          const data = (await res.json()) as { error?: string };
          if (data.error) message = data.error;
        } catch {
          /* keep default */
        }
        setState({ kind: "error", message });
        setAnnounce(message);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finished = false;
      for (;;) {
        const { value: chunk, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(chunk, { stream: true });
        let nl: number;
        while ((nl = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, nl).trim();
          buffer = buffer.slice(nl + 1);
          if (!line) continue;
          let ev: StreamEvent;
          try {
            ev = JSON.parse(line) as StreamEvent;
          } catch {
            continue;
          }
          if (ev.type === "accepted") {
            const max = ev.maxPages;
            if (typeof max === "number" && max > 0) setState((s) => (s.kind === "running" ? { ...s, maxPages: max } : s));
          } else if (ev.type === "progress") {
            const p = ev.event;
            setState((s) => {
              if (s.kind !== "running") return s;
              const t = Date.now();
              if (p.type === "phase") {
                const label = PHASE_LABEL[p.phase] ?? p.message;
                return { ...s, phase: label, log: [...s.log, { t, text: p.message }].slice(-40) };
              }
              if (p.type === "page") {
                if (p.status === null) return s;
                return { ...s, pages: p.crawled, maxPages: p.max, log: [...s.log, { t, text: `${p.status}  ${shortPath(p.url)}` }].slice(-40) };
              }
              return s;
            });
            if (p.type === "phase") setAnnounce(PHASE_LABEL[p.phase] ?? p.message);
          } else if (ev.type === "result") {
            finished = true;
            track("tool_used", { tool: "scan", score: ev.report.score });
            setState({ kind: "done", id: ev.id, reportUrl: ev.reportUrl, report: ev.report, locked: ev.locked ?? null });
            setAnnounce(`Scan finished. Score ${ev.report.score} out of 100, ${ev.report.counts.critical} critical issues.`);
          } else if (ev.type === "error") {
            finished = true;
            setState({ kind: "error", message: ev.error });
            setAnnounce(ev.error);
          }
        }
      }
      if (!finished) {
        setState({ kind: "error", message: "The connection closed before the scan finished. Please try again." });
      }
    } catch (err) {
      if ((err as Error)?.name === "AbortError") {
        setState({ kind: "idle" });
        setAnnounce("Scan cancelled.");
      } else {
        setState({ kind: "error", message: "Could not reach the scanner. Check your connection and try again." });
      }
    } finally {
      abortRef.current = null;
    }
  }

  const portal = (node: React.ReactNode) => (portalEl ? createPortal(node, portalEl) : node);

  const elapsed = state.kind === "running" ? Math.max(0, Math.floor((now - state.started) / 1000)) : 0;

  return (
    <div className={hero ? "contents" : undefined}>
      <form
        id="scan"
        onSubmit={onSubmit}
        noValidate
        className={`no-print scroll-mt-28 ${hero ? "ck-in mt-6 lg:col-start-1 lg:row-start-2 lg:mt-8 lg:self-start" : tile ? "mt-6 lg:mt-8" : ""}`}
        style={tile ? { ["--d" as string]: "160ms" } : undefined}
        aria-describedby={hintId}
      >
        <label htmlFor={inputId} className={tile ? "sr-only" : "block text-sm font-extrabold text-ink"}>
          Website address
        </label>
        <div className={`flex flex-col gap-2.5 sm:flex-row sm:gap-2 sm:rounded-full sm:bg-white sm:p-1.5 sm:shadow-[inset_0_0_0_3px_var(--color-ink)] ${tile ? "" : "mt-2"}`}>
          <input
            ref={inputRef}
            id={inputId}
            name="url"
            type="text"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={2048}
            placeholder="yourwebsite.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={running}
            className="min-h-[58px] w-full flex-1 rounded-full bg-white px-6 text-[1.1rem] font-bold text-ink shadow-[inset_0_0_0_3px_var(--color-ink)] placeholder:font-semibold placeholder:text-muted focus:outline-none focus-visible:ring-4 focus-visible:ring-pink disabled:opacity-60 sm:min-h-[52px] sm:px-5 sm:shadow-none sm:focus-visible:ring-0"
          />
          {running ? (
            <button type="button" onClick={() => abortRef.current?.abort()} className="btn-secondary min-h-[58px] sm:min-h-[52px]">
              Cancel
            </button>
          ) : (
            <button type="submit" className="btn-primary min-h-[58px] !px-8 text-[1.05rem] sm:min-h-[52px]">
              {cta} <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
        <p id={hintId} className="mt-4 flex flex-wrap gap-2">
          <span className="chip">Free</span>
          <span className="chip">No account</span>
          <span className="chip">Top {offer.freeIssues} fixes free</span>
          <span className="chip">Full report {offer.price}</span>
        </p>
      </form>

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announce}
      </p>

      {state.kind === "error" && (
        <p ref={errorRef} tabIndex={-1} className={`mt-6 rounded-2xl bg-fail-wash px-4 py-3 font-bold text-fail ${hero ? "lg:col-start-1 lg:row-start-3" : ""}`} role="alert">
          {state.message}
        </p>
      )}

      {portal(
      <>
      {state.kind === "running" && (
        <div className={`card overflow-hidden text-ink ${portalEl ? "" : "mt-8"} ${hero ? "lg:col-span-2 lg:row-start-3" : ""}`} aria-busy="true">
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-rule px-4 py-3">
            <p className="font-medium">{state.phase}&hellip;</p>
            <p className="num text-sm font-semibold text-muted">
              {state.pages}/{state.maxPages} pages &middot; {elapsed}s
            </p>
          </div>
          <div className="h-1.5 bg-paper-deep" aria-hidden="true">
            <div className="h-1.5 rounded-r-full bg-pink transition-[width] duration-500" style={{ width: `${Math.min(100, (state.pages / state.maxPages) * 100)}%` }} />
          </div>
          <ol className="num max-h-56 overflow-y-auto px-4 py-3 font-mono text-[0.78rem] leading-6 text-ink-soft" aria-label="Scan log">
            {state.log.map((l, i) => (
              <li key={i} className="flex gap-3">
                <span className="text-muted">{String(Math.floor((l.t - state.started) / 1000)).padStart(2, "0")}s</span>
                <span className="break-all">{l.text}</span>
              </li>
            ))}
          </ol>
        </div>
      )}


      {state.kind === "done" && (
        <div className={`${portalEl ? "" : "mt-10"} ${tile ? "rounded-[32px] bg-paper p-3 text-ink sm:p-5" : ""} ${hero ? "lg:col-span-2 lg:row-start-3" : ""}`}>
          <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="text-muted">
              Saved as a private link:{" "}
              <a href={state.reportUrl} className="num text-accent underline">
                {state.reportUrl}
              </a>
            </p>
            <div className="flex gap-2">
              <CopyLink path={state.reportUrl} />
              <button type="button" onClick={() => window.print()} className="btn-secondary !min-h-9 !px-3 text-sm">
                Print / PDF
              </button>
            </div>
          </div>
          <div ref={reportRef} tabIndex={-1} className="focus:outline-none">
            <Report
              report={state.report}
              id={state.id}
              locked={state.locked}
              paywall={
                state.locked ? <ReportPaywall locked={state.locked} startUrl={state.report.startUrl} reportId={state.id} offer={offer} where="scan" /> : undefined
              }
            />
          </div>
          {!state.locked && (
            <div className="no-print mt-4 space-y-3 text-sm text-muted">
              <p>
                This free scan reads up to {offer.freePages} pages and lists up to {offer.freeIssues} issues in full. It runs once. Next step: fix the issues above. The {offer.price} full report adds the full issue list with fixes for {offer.duration}, rescans of up to {offer.pagesPerScan} pages{offer.pdf ? " and PDF export" : ""}, with no subscription. Or choose a monitoring plan from {offer.soloPrice}/month, which rescans on a schedule and emails you when something changes.
              </p>
              <div className="flex flex-wrap gap-2">
                <a href="/pricing" className="btn-secondary !min-h-11 !px-4 text-sm">
                  See pricing
                </a>
                <a href="/sample-report" className="btn-secondary !min-h-11 !px-4 text-sm">
                  Open the sample report
                </a>
              </div>
            </div>
          )}
        </div>
      )}
      </>,
      )}
    </div>
  );
}
