# WebhookTrail focus — 2026-11-29
Data: metrics generated 2026-11-28T21:06Z; visitors 7 d 18; visits 7 d 22 (tracking began 2026-11-23, partial window); paid 0.

## Diagnosis
All 22 visits in 7 d are (direct or hidden); 19 landed on /, 2 on /tools/replay-webhook, 1 on /tools. 7 d: 1 tool user, 0 pricing views, 1 pass_checkout_started event (24 h; origin unknown, possibly the daily smoke test), 0 paid. Bots 31.7%, mobile 33.3%. Biggest leak: visitors do not create an endpoint. Create-endpoint buttons, next-screen line and guide CTAs have shipped; the next idea is showing what a capture looks like before clicking. Sample is tiny. Site-check is clean.

## pages
- Homepage and tester pages: add a clearly labelled "Example capture" block (static sample method/headers/body, marked as an example, no invented user numbers) near the Create endpoint button. Copy only.
- Add one more long-tail provider tester page (not covered yet) with the create-endpoint button.
## guides
- Add one short guide on a narrow webhook debugging question, with the top call linking the tester and /tools/send-test-webhook; link it from the matching tool page.
## convert
- Check /tools/replay-webhook (it received landers) so its first screen has one Create endpoint action visible at phone width, and an example capture. Copy and links on its own page only.

## Don't
- No work on pricing pages, billing or paywall code.
- Do not repeat the next-screen line, guide CTA blocks or provider-page buttons; shipped.
- Do not treat the checkout-start event as buyer interest; origin unknown.
