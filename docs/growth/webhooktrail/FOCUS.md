# WebhookTrail focus — 2026-11-30
Data: metrics generated 2026-11-29T21:23Z; visitors 7 d 18; visits 7 d 22 (tracking began 2026-11-23, partial window); paid 0.

## Diagnosis
All 22 visits in 7 d are (direct or hidden); 19 landed on /, 2 on /tools/replay-webhook, 1 on /tools. 7 d: 1 tool user, 0 pricing views, 1 pass_checkout_started event (origin unknown), 0 paid. 24 h: 0 visitors. Bots 31.7%, mobile 33.3%. Biggest leak: visitors do not create an endpoint. Create-endpoint buttons, example capture and replay first screen have shipped; the next idea is answering the hesitation (free? account? my data?). Sample is tiny. Site-check is clean.

## pages
- Homepage and /tools: next to Create endpoint, add one line stating only what the code does: free to start, no account needed (check first), and how long captures are kept (read it from the code; if unclear, omit). Copy only.
- Add one more long-tail provider tester page not yet covered, with the create-endpoint button.
## guides
- Add one short guide on a narrow webhook debugging question; top call links the tester and /tools/send-test-webhook; link it from the matching tool page.
## convert
- Check the homepage first screen at phone width: Create endpoint and the example capture are reachable without long scrolling. Copy and layout of its own page only.

## Don't
- No work on pricing pages, billing or paywall code.
- Do not repeat the next-screen line, guide CTA blocks, example capture or replay first screen; shipped.
- Do not treat the checkout-start event as buyer interest; origin unknown.
