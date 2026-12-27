# Automated checks

Run `npm test` with Node.js 24 after `npm ci`. The first group is in `tests/workload.mjs`.
- per-million input and output billing
- zero output
- scale linearly with traffic
- eligibility does not discount the baseline
- no premature rounding
- reject invalid percentages and fractional requests
- reject unknown model and provider mismatch
- restore only valid nonempty multi-line drafts

## Optimisation tests in `tests/engine.mjs`

- published entries cover every task with explicit source and valid tiers
- one cold write and four reads at short-context Sol prices
- skip short prefixes and single cold requests
- batch and caching never claim the same tokens
- replacement recomputes discounts solely on the new model
- frontier locks out cheap routing and unqualified replacements
- routing conserves requests and excludes replacement savings
- no unsupported batch or cache discounts
- efficient input stays unchanged before the optional commitment
- portfolio totals reconcile independently of line order
- all model, task and quality combinations reconcile across boundary cases
- demo volume reconciles the displayed monthly and annual estimates


## Intake tests in `tests/intake.mjs`

Run with `npm test`. These tests use SQLite and controlled provider responses. They require no model credentials and do not measure model accuracy.

- multi-workload JSON maps missing values to labelled defaults, preserving explicit zero
- invalid JSON, extra instructions, wrong numeric types and out-of-range data fail closed
- server rejects oversized, empty and cross-site inputs before inference
- timeout, malformed output and provider errors keep the manual path available
- disabled AI and unavailable storage never call provider
- simultaneous requests share one IP allowance
- day budget is global and includes failed calls
- Workers AI adapter sends a constrained schema and receives a typed response
- loopback Ollama adapter sends schema and passes response through validation
- worker entrypoint uses its own model, ignoring client pricing and model overrides
- reject a detached model fragment instead of billing an extra default workload
- rejoin linked per-item details only when workload fields agree

## Public Worker checks on 2026-12-22

These were interactive checks with live Workers AI, separate from the 31 automated tests.

1. Extract 12,000 monthly support chats on GPT-6.2 Sol with 900 input and 150 output tokens, plus 50,000 ticket classifications on Claude Haiku 5.5 with all classification traffic eligible for batching. Confirm two distinct tasks and no displayed estimate before approval. Change the estimated classification input to 600, leave output at 100 and confirm. The baseline was $39.60 + $5.50 = $45.10 per month, also after reload.
2. Extract the multi-sentence article example from PROMPTS.md. The first run incorrectly produced two lines. The validation-only change prevented billing the extra line but required manual entry. After the grouping change, the same text produced a single Gemini Carbon summarisation workload with 7,500 requests, 2,200 input tokens, 300 output tokens and 60% batch eligibility. Cancelling restored the $45.10 report.

Model output can vary. Test results describe these runs only. Use the automated suite for invalid input and quota checks to avoid consuming the public allowance.

## Report checks in `tests/reports.mjs`

- consent stores contacts separately and public responses omit private data
- anonymous links remain independent after changes to volume
- invalid consent, email, length, provider and forged totals fail validation
- origin, content type, method and unknown link checks
- contact failure rolls back the public snapshot
- per IP limits separate contact and report requests
- PNG cards vary by savings and support HEAD
- email uses the configured origin and limits each recipient across case variants
- missing configuration skips delivery and provider errors leave a usable report
- global email budget includes failed provider attempts

## Mobile audit

On 22 December 2026 the deployed calculator at https://tokentrim.reachsky312.workers.dev (commit 135d868, before the email adapter) scored 96 Performance, 100 Accessibility and 100 Best Practices in one Lighthouse mobile run through the workspace proxy. The assignment thresholds are 85, 90 and 90 respectively. Repeat after release with `npx lighthouse https://tokentrim.reachsky312.workers.dev --only-categories=performance,accessibility,best-practices`. Scores can vary with network conditions.

## Release walkthrough

The captioned demo uses the local build. Set the default workload to 12,000 requests, reload and check that it still shows $78.00 per month. Compare the three alternatives and create a link without email. Open the result and confirm $72.02 estimated monthly savings and $864.18 annual savings. The annual figure uses unrounded values, so multiplying the displayed monthly figure by 12 gives a slightly different number. When prices change, refresh the test and screenshots together.

After deploying 16d411e the same mobile audit returned 99 Performance, 100 Accessibility and 100 Best Practices.

## Submission checks in `tests/submission.mjs`

Run with `npm test` or `node --test tests/submission.mjs` from the project root.

- Verify all 14 required Markdown files have exact case-sensitive names and nonempty contents.
- Verify each relative README link and screenshot points to a nonempty file.

These checks verify packaging only. The customer interviews, personal ratings, calendar history and live delivery require separate review.

## Invoice comparison in `tests/invoice.mjs`

Run `node --test tests/invoice.mjs` or `npm test`. All three scenarios use synthetic amounts.

- A discount can shrink or reverse estimated savings compared with the list price.
- Zero, equal and higher invoice amounts produce the correct signed difference.
- An empty field leaves the comparison blank. Negative, oversized and malformed amounts are rejected.

For a manual check, set the example to 12,000 requests. Enter 65 under **Compare with your actual bill**. The $78 list estimate should be $13 above the bill. Enter 5 and check that the proposed change costs more than the bill. Change the request volume and verify that the invoice clears. The shared report should still contain only the list-based estimate.

## Synthetic product scenarios in `tests/scenarios.mjs`

Run `node --test tests/scenarios.mjs` or `npm test`. These cases exercise the published examples in [Customer conversations](CUSTOMER_CONVERSATIONS.md).

- Check that comparing the model estimate against a discounted invoice reverses the apparent saving.
- Tighten the quality requirement for a classification job and check the warning and batch-only savings.
- Generate a two-line snapshot and verify that request volumes remain visible while private fields are excluded.

## 26 December release checks

Run `npm test` with Node 24. Four additional checks bring the suite to 54 tests.

- `tests/engine.mjs` checks the 50-line maximum with a billion requests per workload, 100,000 input and output tokens each and full batch eligibility. The $60 billion baseline reconciles with the individual savings and caching contributes zero.
- `tests/reports.mjs` checks that the status response contains only the mode and mail configuration flag.
- `tests/reports.mjs` verifies that insecure, malformed or noncanonical report origins cannot trigger provider calls.
- `tests/reports.mjs` checks the shared headline for a quality warning on below-tier workloads and its absence on a qualifying example.

### Local browser verification

Use `npm run local` and inspect the default example, expanded invoice and contact form, maximum inputs, link controls and shared report at widths of 320, 375, 430, 768, 1024 and 1440 CSS pixels. A large report total previously exceeded its column by 23 pixels at 375. The repeat run showed no horizontal overflow in these cases. Editing the workload cleared the invoice. A local 375-pixel test with synthetic contact details reported that no email was sent and excluded both the email and company from the resulting public HTML.

## Email options in `tests/reports.mjs`

Run `npm test` or `node --test tests/reports.mjs`.

- Verify that a manual mail draft contains the saved URL and privacy warning with no preset address or contact fields.
- Check Brevo’s API URL, credential header, message contents and provider receipt with simulated responses.
- Disable ambiguous configuration and invalid senders. Reject the wrong receipt format without retries or provider switching.

These tests do not confirm real inbox delivery.

## Final pricing checks — 27 December 2026

Run `node --test tests/workload.mjs` for the three scenario checks. They cover mixed-provider totals with repeated models and unchanged inputs, unaffected and empty workloads, and both input and output charges for DeepSeek V4 Pro and Gemini 3.8 Flash.

For the browser check, switch the default example to DeepSeek Flash. Add a second workload with Google Gemini 3.8 Flash and leave the remaining inputs unchanged. Reload and check $35.55 current spend, $18.15 with only DeepSeek off-peak, and $36.30 with only the Gemini promotion removed. Saving a report must retain the original $35.55 baseline. Verified locally at 320, 375, 768 and 1280 pixels with no horizontal overflow.

## Report email receipts

Run `node --test tests/reports.mjs` to check direct responses, redirect limits, missing receipts and invalid responses. Only an explicit positive Google response counts as acceptance. An inbox check remains separate. The first live test reached the inbox despite a missing receipt. Never retry the send solely because the receipt is missing.

**27 December production check.** After the receipt update, all 63 automated tests passed. On the deployed calculator, a synthetic workload with 40,000 monthly requests exposed **Save with email**. One consented save showed “Your email was accepted for delivery.” The recipient inbox contained the matching report URL. This checks one Google Apps Script delivery and does not establish deliverability for every recipient.
