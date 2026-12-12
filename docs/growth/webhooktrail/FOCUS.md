# WebhookTrail focus — 2026-12-12
Data: 2026-12-12T06:38:30Z; visitors 7 d 11; visits 7 d 11; paid 0.

## Diagnosis
Money focus. Leak: visitors do not create an endpoint (8 in 24 h, 11 in 7 d, all direct; 5 landed on /, one each on /login, /signup and a pricing pass link; 0 tool users in 7 d). 30 d: 1 pass checkout start went unpaid. The test-mode Developer monthly checkout failed at Stripe (hCaptcha) on 2026-12-07; live smoke is fine. Sample too small to conclude. Provider titles and tester links shipped; try a different fix.

## pages
1. Add one narrow page for a common webhook debugging problem (e.g. a specific signature or timeout error), linked from the relevant provider tester and guide.
## guides
1. Link the new /tools/paddle-webhook-tester and the Typeform guide from /guides and from one related guide each.
## convert
1. On the homepage, say plainly above the Create endpoint action that no account is needed to get a test URL (only if that is true in the app today; check the code), copy only; no pricing or paywall code.

## Don't
No more sample-capture or provider-list-link work: already on the homepage. No work on pricing/checkout (off limits).
