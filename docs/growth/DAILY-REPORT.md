# Daily traffic report — 2026-12-05 (generated 14:10 UTC by the traffic boss)

**CHECKOUT BROKEN: `checkout-health.json` has `ok: false`.** The weekly test-mode run (2026-11-30 20:30 UTC, now 5 days old) shows webhooktrail "whole run" with no result ("build, server start or test crashed; see the workflow run"). GridRinse (3 flows) and ChangeKite (2 flows) passed in test mode. The daily live smoke (2026-12-04 15:39 UTC, about 22 h old) is ok. Billing and checkout code are off limits to the boss and the crews, so this needs the owner or a CI fix.

## ARE WE MAKING MONEY? NO
- GridRinse: NO. Sales 24 h 0 / 7 d 0, pass revenue 30 d $0, MRR $0. Live since 2026-11-23 (12 days). No sale ever.
- ChangeKite: NO. Sales 24 h 0 / 7 d 0, pass revenue 30 d $0, MRR $0. Live since 2026-11-23 (12 days). No sale ever.
- WebhookTrail: NO. Sales 24 h 0 / 7 d 0, pass revenue 30 d $0, MRR $0. Live since 2026-11-23 (12 days). No sale ever.
- Total in the last 7 days: $0.

Why not:
- GridRinse: visitors do not try the tool. 9 visitors in 7 d, 2 used the tool, 1 saw pricing, 0 signup starts, 0 checkout starts.
- ChangeKite: visitors do not scan. 5 visitors in 7 d, 1 used the tool, 0 pricing views, 0 checkout starts.
- WebhookTrail: visitors do not create an endpoint. 6 visitors in 7 d, 1 used the tool, 1 pass checkout started and not paid. The webhooktrail test-mode checkout run also crashed (see top).

Today's money move (different from yesterday's):
- GridRinse: sample and "what you get" on the tool pages themselves (Google sent a visit to /tools/fix-dates-csv), plus a neighbour of remove-duplicates-csv.
- ChangeKite: homepage first screen leads to a scan, plus one narrow tool page.
- WebhookTrail: homepage first screen create-endpoint action, plus one provider page.

## Summary
- Visitors across the three sites: 24 h 1 (GridRinse 1, ChangeKite 0, WebhookTrail 0); 7 d 20 (9 + 5 + 6). Samples are far too small to conclude anything.
- Revenue: $0 everywhere, no sale ever. Metrics generated 2026-12-04 21:31 UTC (about 16 h old, not stale).
- Biggest problem: almost no visitors, and nearly all arrive "(direct or hidden)". Only one Google visit in 7 d (GridRinse). Second: WebhookTrail checkout test-mode run crashed.

## GridRinse
- Visitors: 24 h 1 (visits 1) · 7 d 9 · 30 d 113; bots 14.3% of pageviews (7 d), 12.6% (30 d); mobile 11.1% (7 d), 59.5% (30 d).
- Where they came from (7 d): (direct or hidden) 10 visits, google.com 1 visit. Countries: US 4, IE 2, CN 1, HK 1, IN 1. utm campaigns: none tagged.
- Where they landed (7 d): / 6 visits; /tools/merge-csv-files 2; /guides/csv-encoding-excel 1; /tools/fix-dates-csv 1 (google.com); /tools/remove-duplicates-csv 1.
- What they did (7 d): tool users 2, tool runs 3, pricing views 1, signup starts 0, new accounts 0, checkout starts 0.
- Funnel: 9 visitors → 2 tool users → 1 pricing view → 0 signup starts → 0 checkout starts → 0 paid. Biggest drop: 9 → 2, most visitors do not try the tool.
- Revenue (live): active paid 0, MRR $0, subscriptions ever 0, pass sales 1 d 0 / 7 d 0 / 30 d 0, pass revenue 30 d $0.
- Crew shipped since last report (2026-12-04 logs): pages: new /tools/merge-excel-files; guides: /guides/merge-excel-sheets-different-columns; convert: homepage first screen now has free-sample cards per top tool.
- Technical SEO: site-check 2026-12-04 21:31 UTC clean (70 sitemap URLs all 200, 0 broken links, 0 page faults). Nothing to fix.

## ChangeKite
- Visitors: 24 h 0 (visits 0) · 7 d 5 · 30 d 25; bots unknown (24 h, no traffic), 26.7% (30 d); mobile 20% (7 d), 21.1% (30 d).
- Where they came from (7 d): (direct or hidden) 7 visits. Countries: CN 2, US 2, NL 1. utm campaigns: none tagged.
- Where they landed (7 d): / 6 visits; /sample-report 1.
- What they did (7 d): tool users 1, tool runs 1, paywall shown 1, pricing views 0, signup starts 0, new accounts 0, checkout starts 0.
- Funnel: 5 visitors → 1 tool user → 0 pricing views → 0 signup starts → 0 checkout starts → 0 paid. Biggest drop: 5 → 1, visitors do not scan.
- Revenue (live): active paid 0, MRR $0, subscriptions ever 0, pass sales 1 d 0 / 7 d 0 / 30 d 0, pass revenue 30 d $0.
- Crew shipped since last report: pages: /tools/pages-blocked-by-robots-txt-checker; guides: /guides/linked-pages-not-crawled-robots-txt; convert: "No account needed" line on /sample-report.
- Technical SEO: site-check 2026-12-04 21:31 UTC clean (56 sitemap URLs all 200, 0 broken links, 0 page faults). Nothing to fix.

## WebhookTrail
- Visitors: 24 h 0 (visits 0) · 7 d 6 · 30 d 22; bots unknown (24 h), 22.8% (30 d); mobile 33.3% (7 d), 41.2% (30 d).
- Where they came from (7 d): (direct or hidden) 9 visits. Countries: US 4, IE 2. utm campaigns: none tagged.
- Where they landed (7 d): / 6 visits; /tools/replay-webhook 2; /tools 1.
- What they did (7 d): tool users 1, tool runs 1, paywall shown 1, pass checkout started 1, pricing views 0, signup starts 0, new accounts 0.
- Funnel: 6 visitors → 1 tool user → 0 pricing views → 0 signup starts → 1 checkout start → 0 paid. Biggest drop: 6 → 1, visitors do not create an endpoint. The one checkout start did not pay (sample of 1).
- Revenue (live): active paid 0, MRR $0, subscriptions ever 0, pass sales 1 d 0 / 7 d 0 / 30 d 0, pass revenue 30 d $0.
- Crew shipped since last report: pages: /tools/linear-webhook-tester; guides: /guides/verify-linear-webhook-signatures; convert: /guides create-endpoint call (12-04) and /tools index "what appears after one click" line (12-05).
- Technical SEO: site-check 2026-12-04 21:32 UTC clean (53 sitemap URLs all 200, 0 broken links, 0 page faults). Nothing to fix.

## IndexNow (from docs/growth/site-check/indexnow.txt, 2026-12-04 21:31 UTC)
- gridrinse.com: 70 URLs, HTTP 200 (accepted)
- changekite.com: 56 URLs, HTTP 200 (accepted)
- webhooktrail.com: 53 URLs, HTTP 200 (accepted)

## Today's focus
- GridRinse: money focus, show the sample and what the paid pass gives on tool pages (fix-dates-csv, remove-duplicates-csv); neighbour of remove-duplicates-csv.
- ChangeKite: money focus, homepage first screen leads straight to a scan; narrow long-tail tool page; guides link two tool pages.
- WebhookTrail: money focus, homepage first-screen create-endpoint action; new provider page; checkout run crash flagged for owner.
