# WebhookTrail focus — 2026-12-01
Data: metrics generated 2026-12-01T03:59Z; visitors 7 d 7; visits 7 d 10; paid 0.

## Diagnosis
All 10 visits in 7 d are (direct or hidden); 7 landed on /, 2 on /tools/replay-webhook, 1 on /tools. 7 d: 1 tool user, 0 pricing views, 1 pass_checkout_started event (origin unknown), 0 paid. 24 h: 0 visitors. Biggest leak: visitors do not create an endpoint. Create-endpoint buttons, example capture, free/no-account line and provider links have shipped. Note: the weekly test-mode checkout run crashed for this app (see report); pass checkout is unverified. Sample is tiny. Site-check is clean.

## pages
- Homepage, /tools and /tools/replay-webhook: review the titles and meta descriptions so each says in plain words what the page does and for whom (from the code's real behaviour). /tools: Create endpoint visible in the first screen. Copy only.
- Add one more long-tail provider tester page not yet covered, with the create-endpoint button.
## guides
- Add one short guide on a narrow webhook debugging question; top call links the tester and /tools/send-test-webhook; link it from the matching tool page.
## convert
- /tools/replay-webhook: one line above Create endpoint saying what replay needs (a captured request) and that capturing takes one click; wording of its own page only. No pricing or paywall code.

## Don't
- No work on pricing pages, billing or paywall code.
- Do not repeat the free/no-account line, example capture, provider row or replay first-screen button; shipped.
- Do not treat the checkout-start event as buyer interest; origin unknown.
