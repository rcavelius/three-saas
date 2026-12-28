import Link from "next/link";
import { freeProcessingLimits, passOffer, upgradeOffers } from "@/server/plans";
import { formatBytes } from "@/lib/limits";

/**
 * "After the sample: what the paid pass adds." Copy and links only; every number is read from the billing catalog.
 */
export function PaidPassNote({ className = "" }: { className?: string }) {
  const free = freeProcessingLimits();
  const pass = passOffer();
  const pro = upgradeOffers().find((o) => o.planId === "pro");
  const freeDl = free.downloadRows > 0 ? `${free.downloadRows.toLocaleString("en-US")} rows` : "";
  return (
    <p className={`text-[15px] text-ink-2 ${className}`} data-testid="paid-pass-note">
      <strong>After the sample, on your own file:</strong> previews and the sample run are free
      {freeDl ? `, and so is a cleaned download of up to ${freeDl}${free.downloadsPerDay > 0 ? `, ${free.downloadsPerDay} a day` : ""}` : ""}.
      {pass && (
        <>
          {" "}
          The ${pass.price} day pass adds files up to {formatBytes(pass.maxFileBytes)} and {pass.maxRows.toLocaleString("en-US")} rows, up to {pass.maxFiles} files at once and unlimited downloads for {pass.durationHours} hours, with no subscription.
        </>
      )}
      {pro && (
        <>
          {" "}
          Pro (${pro.priceMonthly}/month) keeps those limits and adds {pro.savedWorkflows} saved workflows.
        </>
      )}{" "}
      <Link href="/pricing" className="font-semibold underline underline-offset-2">
        Compare plans
      </Link>
      .
    </p>
  );
}
