# TokenTrim

TokenTrim estimates monthly text API spend for engineers and founders running multiple LLM workloads. The first build separates input and output charges and saves edits in the current browser.

## Local development

With Node.js 24 and npm, run `npm ci` and `npm run dev`. Open http://localhost:3000. No API keys are needed for this browser-only build. Run `npm run build` and serve the generated out directory on a static host.

## Decisions

1. Use Next.js and TypeScript so input types can be reused by future server routes.
2. Start with a static export to validate the manual path without an API dependency. Remove static export when enabling server handlers.
3. Store validated drafts only in the browser. This supports reloads without collecting an email but does not sync across devices.
4. Keep the pricing table in source so reviewers can trace each price to a dated document. Refresh it manually when prices change.
5. Display standard rates before discounts to give every optimisation a common comparison point.

See [pricing](PRICING_SOURCES.md) and [checks](TESTS.md). This is a development build. AI intake, public reports and email are pending. The calculator compares the three cheapest qualifying models, evaluates routing, estimates batch and cache savings, and shows an optional capacity discount. See [model tiers](MODEL_TIERS.md) for the evidence and assumptions.
