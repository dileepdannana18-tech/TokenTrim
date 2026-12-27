# How TokenTrim produces a report

```mermaid
flowchart TD
  A[Plain English] --> B[Worker validation and D1 quota]
  B --> C[Workers AI or local Ollama]
  C --> D[Validate and review suggestions]
  D --> E[Editable workload rows]
  F[Manual input or browser draft] --> E
  E --> G[Browser cost engine]
  G --> H[Compare options and savings]
  H -->|Explicit save| I[Worker validates and recalculates]
  I --> J[(D1 snapshots)]
  I -->|Consent| K[(D1 leads)]
  J --> L[Public HTML and PNG]
  K -->|Configured and within quota| M[Google Apps Script, Resend or Brevo]
```

## Why these boundaries

The manual calculator needs instant feedback while someone adjusts a token count. A static Next.js export provides the initial page, and React keeps the editable rows and totals together. TypeScript lets the Worker import the same cost engine and workload types. Zod validates data at runtime because browser storage, model output and incoming requests can all be wrong. A static deployment alone cannot protect an inference credential or save a report, so the Worker owns those operations. D1 provides conditional updates for quotas and an atomic batch for linked contact and snapshot writes.

## From description to estimate

The server accepts up to 1,200 characters. It asks for structured workloads, validates up to five lines and flags inferred values. The visitor reviews them before replacing the draft. A parsing failure leaves the existing rows available. The model never sets prices. The engine checks task tiers, compares eligible models and accounts for routing, caching and batching without charging the same tokens twice. Annual savings use unrounded monthly figures. The capacity scenario stays separate.

The server recomputes a shared result from validated rows and persists a projection, so a caller cannot set the savings figure. Public routes read only the snapshot. A random URL provides possession-based access. Anyone who receives it can pass it on. A failed email attempt leaves the saved link usable.

## Operating limits

The hosted path reserves three attempts per IP per minute and ten globally per UTC day, counting failures. Output is capped at 768 tokens and the hosted wait at 12 seconds. The local Ollama wait is 35 seconds. Manual entry needs neither quota. See [budget assumptions](PRICING_SOURCES.md#intake-budget). The Google relay has a 22-second timeout. Resend and Brevo each use five seconds. Only one provider is active at a time. The Worker sends the report ID and recipient to the relay, which constructs the link using the fixed production origin. Receipt redirects use GET without the secret. Global limits can be exhausted by a few users, an intentional availability trade-off for this demo.

## At 10,000 reports per day

That averages about 0.12 writes per second. Test bursts of 20 saves per second and measure database latency, contention on quota rows and PNG generation time before changing databases. Cache immutable report assets, move expired quota cleanup to scheduled batches and queue email through a transactional outbox with idempotent retries. Measure the proportion requesting inference separately. Keep the hard spend ceiling and show remaining availability before submission. Establish a retention period and a deletion workflow before expanding contact collection.
