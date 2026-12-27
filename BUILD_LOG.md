## Day 1 — 2026-12-22
**Hours worked:** 0.95 (approximate assisted build sessions, excludes personal review time)
**Shipped today:** Built a manual text workload calculator, saved drafts, six provider price tables and initial tests. Verified duplication, removal and reload in Chrome. Published the baseline on GitHub with passing CI. Started the planned Day 2 work early on this same date. Added task-specific comparisons, mutually exclusive routing and replacement scenarios, cache writes, batch estimates and a separate capacity scenario. The first 19 tests passed locally. Started the planned Day 3 work on the same date. Added structured intake, review, quota enforcement, adapters for Ollama and Workers AI, and ten more tests. Deployed to Cloudflare Workers Free with D1. Verified live extraction of two tasks, edited one inferred value, confirmed a $45.10 total and tested reload and cancellation. Also started the Day 4 milestone today. Added report comparisons, D1 snapshots, optional contact capture and dynamic social cards. Started the Day 5 milestone on this same date. Added a Resend adapter with delivery limits and documented architecture, launch strategy, economics, landing copy and metrics. Prepared the Day 6 materials early. Captured four screenshots and a captioned demo of a local sample. Documented the intake debugging and AI assistance. Added a regression check for the demo figures.
**Learned:** DeepSeek lists two direct choices. Counting old aliases would misrepresent the options. The baseline uses peak prices until traffic timing is available.
**Stuck on:** A single request produced a floating-point discrepancy. Combining charges before scaling fixed the test. A browser policy prevented a repeat interactive check of the savings page. Verified the three generated options and example figures in the production HTML. The separate private preview has no AI binding. Live testing on the public Worker exposed a model splitting the token details of one summarisation task into a second job. Added grouping instructions and two regression tests. The live retest returned one correct line. The first 31 automated tests passed. A report test caught a 503 on unsupported methods without an IP. Moved the method check ahead of the IP check. All 38 tests passed locally. Added three email tests with fake provider responses. All 41 passed. Live delivery remains disabled pending a verified sender and key. Customer conversations and personal ratings are still outstanding.
**Tomorrow:** Connect email delivery when a verified sender is available. Validate pricing and task assumptions against user feedback.

## Day 2 — 2026-12-23
**Hours worked:** 0.05 (approximate assisted review and documentation time)
**Shipped today:** Compared the public repository with the submission form. Added DEVLOG.md, a customer interview record with three research questions, README links and two packaging tests. All 44 tests passed locally.
**Learned:** The form explicitly requires DEVLOG.md alongside BUILD_LOG.md. The development notes explain engineering decisions while this log records work by actual date.
**Stuck on:** The interview guide contains questions but no participant evidence. The research record is still incomplete. Personal ratings and verified email delivery also remain open.
**Tomorrow:** Review the first available interview notes for consent and specific product changes. Check report email delivery if a verified sender is available.

## Day 3 — 2026-12-24
**Hours worked:** 0 recorded
**Shipped today:** No commits. This entry was added on 25 December after reviewing the repository history. No assisted project work was recorded for 24 December.
**Learned:** No observations recorded.
**Stuck on:** No activity recorded.
**Tomorrow:** No plan recorded for this date.

## Day 4 — 2026-12-25
**Hours worked:** 0.05 (approximate assisted work, excluding personal review)
**Shipped today:** Added a private invoice comparison to the savings screen and three automated tests. Then used three AI-generated scenarios to test invoice credits, quality limits and public snapshot privacy. All 50 tests passed. The simulations are documented separately from interview evidence.
**Learned:** A cheaper list price can still exceed a discounted invoice. Comparing the proposed cost with the bill reveals that risk without changing the public estimate.
**Stuck on:** No interviews are documented. The invoice scenarios are synthetic. Live email delivery and the author's self-assessment are still pending.
**Tomorrow:** Check the invoice comparison with real users if available and review the release against the submission checklist.

## Day 5 — 2026-12-26
**Hours worked:** 0.1 (approximate assisted review and testing time)
**Shipped today:** Fixed narrow report columns, improved mobile controls and moved quality warnings near the headline. Added an email configuration indicator and four regression tests. Added a manual email draft and an optional Brevo adapter after checking Resend’s domain requirement. All 57 tests passed locally. Drafted provisional ratings with AI assistance.
**Learned:** The default workload hid a 23-pixel overflow at 375 pixels. Maximum traffic and token counts reproduced it. Retested the calculator and report at six widths.
**Stuck on:** The local test exercised the disabled-email path. Live inbox delivery has not been verified. Real interview evidence remains outstanding.
**Tomorrow:** Recheck prices, run the final mobile audit, verify the public release and count actual commit dates before reviewing the submission form.

## Day 6 — 2026-12-27
**Hours worked:** 0.1 (approximate assisted release checks, excluding personal review)
**Shipped today:** Rechecked the standard text price table and added independent off-peak and post-promotion comparisons. Verified a two-provider workload through editing, reload and sharing. All 60 automated tests, lint, type checking and the production build passed locally.
**Learned:** For the mixed example, timing alone changes the $35.55 baseline to $18.15. Removing the Flash promotion instead gives $36.30. Keeping those scenarios separate prevents misleading savings.
**Stuck on:** The first Google relay test reached the inbox, but the app could not confirm the receipt. Google Apps Script is outside the three providers listed in the brief.
**Tomorrow:** After the submission window, revisit the Flash baseline before January and validate the assumptions with paying API users.

**Follow-up:** Added a checklist to the results for comparing quality, planning for 20% higher request volume and checking batch deadlines. [Research notes](USER_INTERVIEWS.md) distinguish the supplied accounts from synthetic calculator tests.

**Release check:** I confirmed all nine quotations and the approximate call lengths. The interview files retain the earlier AI disclosure. The email flow now handles direct and redirected receipts and provides the report link when no receipt is available.
