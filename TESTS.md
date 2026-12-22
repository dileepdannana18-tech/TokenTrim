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
