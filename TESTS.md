# Automated checks

Run `npm test` with Node.js 24 after `npm ci`. All current tests are in `tests/workload.mjs`.
- per-million input and output billing
- zero output
- scale linearly with traffic
- eligibility does not discount the baseline
- no premature rounding
- reject invalid percentages and fractional requests
- reject unknown model and provider mismatch
- restore only valid nonempty multi-line drafts

The baseline tests do not yet prove that overlapping discounts are handled or that LLM output is validated. Add those cases alongside the engine and AI endpoint.
