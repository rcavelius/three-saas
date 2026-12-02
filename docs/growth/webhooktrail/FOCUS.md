# WebhookTrail focus — 2026-12-02
Data: metrics generated 2026-12-02T11:54Z; visitors 7 d 7; visits 7 d 10; paid 0.

## Diagnosis
Money: NO. 7 d: 7 visitors, 1 tool user, 1 paywall shown, 1 pass checkout start, 0 sales. All 10 visits are (direct or hidden); landings: / 7, /tools/replay-webhook 2, /tools 1. 24 h: 1 visitor on /. Biggest leak: visitors do not create an endpoint (6 of 7 in 7 d never did); the one who hit the paywall started a pass checkout and did not pay. Checkout health flags the test-mode whole run as crashed (2026-11-30), so that checkout path is unverified; live smoke is OK. Sample is tiny. Site-check clean.

## pages
- Money move: add one long-tail provider or use-case tester page (not Jira/Bitbucket) with Create endpoint as the first action; link it from /tools and the homepage provider row.
## guides
- Add one guide pairing with that page; top call links the tester page and /tools/send-test-webhook.
## convert
- Homepage and /tools/replay-webhook: put a short 'what you see after one click' line (the request appears with headers and body) next to Create endpoint, from behaviour the code really has. Copy only; no paywall or pricing code.

## Don't
- No work on pricing pages, billing or paywall code, even though one checkout start was lost; that is for the owner.
- Do not repeat the free/no-account line, the replay-webhook line or the provider row links; shipped.
