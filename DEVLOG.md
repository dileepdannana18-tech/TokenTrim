# TokenTrim development notes

[Daily build log](BUILD_LOG.md) · [Architecture](ARCHITECTURE.md) · [Test guide](TESTS.md)

## 22 December 2026

### Give every recommendation the same baseline

The first cost calculation exposed a rounding difference on one request. Combining charges before scaling fixed the discrepancy (913ab2f). The calculator now keeps full precision through annualisation. For the [demo](https://tokentrim.reachsky312.workers.dev/demo.mp4), the monthly savings display rounds to $72.02. The annual figure is $864.18 because the underlying monthly estimate is $72.015.

### Count jobs before counting tokens

A live description of 7,500 articles split into two rows. The second row could acquire a default request count and inflate the bill. Rejecting detached fragments protected the total but forced manual entry (188a8a4). The next change joined compatible per-article details when the description linked them to a counted workload (7483e2d). The [live retest](TESTS.md) produced one row. Two separate tasks still needed separate rows.

### Separate public estimates from private contact details

A saved report needs to remain reproducible when the pricing table changes. The Worker recalculates on save and writes a snapshot. A separate table holds consented contact information (135d868). The email adapter runs after the database commit (16d411e), so provider failure leaves a working URL. Simulated provider tests cover failure and quotas. Live delivery still requires sender configuration.

## 23 December 2026

### Check the submission package

The submission form names this file separately from BUILD_LOG.md. An audit also found an interview guide without a corresponding [customer research record](CUSTOMER_CONVERSATIONS.md). Added both files and regression checks for the required filenames and local README links. These checks run with npm test. They cannot establish the authenticity of interviews or assess the quality of the author's retrospective.

Before submission, review the evidence in the research record, finish the [personal assessment](RETRO.md), verify live email delivery and compare the daily log with actual commit dates.

## 25 December 2026

### What if a customer already pays less than list price?

The calculator estimates savings from public rates. A team with a negotiated rate might already pay less than the recommended model would cost. Added a private comparison against the actual invoice, leaving the shared snapshot and its arithmetic unchanged. The new field lives outside both the workload schema and the report request. Changing workloads clears the comparison so an old invoice is never silently applied to new traffic.

This change came from a hypothetical billing scenario. It has automated coverage but has not been validated in a customer interview.

## 26 December 2026

Testing with maximum input values exposed a total wider than its column in the shared report. The layout now wraps the cost columns earlier, gives narrow screens larger controls and puts the contribution bars below their labels. A warning near the headline alerts readers when any workload misses the requested quality tier.

The optional contact form checks mail configuration when opened. The Worker returns a boolean without revealing credentials or sender details. It cannot verify domain ownership or inbox delivery. A rejected or missing configuration leaves the copyable link available.

The production status check returned email disabled. Added an optional Brevo adapter alongside Resend and a recipient-free email draft for visitors who want to share a link themselves. The server accepts one configured provider at a time and never retries through a different vendor. Only simulated responses have been tested for Brevo.

## 27 December 2026

Rechecked standard input and output prices for the 19 listed models against the six provider pages in [pricing sources](PRICING_SOURCES.md). The standard rates stayed the same. Added two independent comparisons to show how much timing matters. One moves only DeepSeek usage to off-peak hours. The other applies the announced January rates to Gemini 3.8 Flash. Counting either change as a guaranteed saving would distort the comparison, so neither affects the optimisation engine or the public snapshot.

This is a dated pricing snapshot. Update the Flash baseline and retire the promotion comparison when the published January rates take effect.

### 27 December — Delivery and research follow-up

The first report arrived even though the site could not confirm the email. Expanded receipt handling and tested a second report without registering for price alerts. The site showed acceptance and the same report link arrived in the inbox. The manual draft remains available. [Interview notes](USER_INTERVIEWS.md) include the interviewer’s confirmation of the durations and quotations, with the earlier AI examples disclosed separately.
