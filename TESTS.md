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

LLM response tests are pending the intake implementation.
