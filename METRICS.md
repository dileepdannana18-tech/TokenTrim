# Measure whether a report starts a buying conversation

## North Star

Count distinct companies booking a qualified Meterline call from a TokenTrim report in a rolling 30-day window. Require a confirmed meeting, a person responsible for API spend and a workload that could use routing or committed capacity. Count reschedules once. An expression of interest in the demo does not count. A team may check its bill quarterly and still be an excellent prospect.

## Three inputs

1. **Completed estimates.** Count unique visitors who edit or confirm their own workload and reach valid results. Exclude example-only sessions, internal testing and bots.
2. **High-savings share.** Divide completed estimates showing more than $1,000 monthly savings by all completed estimates. Check this against invoice ranges volunteered on calls. A jump after a price update could signal a calculation error.
3. **Qualified booking rate.** Of high-savings estimates, measure the fraction linked to a verified booking within 14 days. Keep lower-spend referrals in a separate segment so promising smaller accounts remain visible.

## Instrumentation plan

Start with result viewed, share link created, call interest saved and booking confirmed. Connect events through a random journey identifier and record only channel, time and savings band in analytics. Keep email, raw descriptions, company names and public report URLs out of events. Reconcile booking IDs with the sales team weekly. This is a proposed measurement plan. The demo currently records reports and contact interest only.

## When to change course

After 100 high-savings estimates have had a full 14 days to convert, fewer than two confirmed bookings would trigger a pause in distribution. Ask five willing prospects to compare the recommendation with a real invoice. If they dispute quality, prioritise a replay checklist. If the estimate is credible but procurement blocks commitment, test a smaller routing pilot.
