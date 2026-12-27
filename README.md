# TokenTrim

[Open the live calculator](https://tokentrim.reachsky312.workers.dev)

TokenTrim estimates monthly text API spend for engineers and founders running multiple LLM workloads. Compare model changes, routing, caching and batching, then share a cost breakdown without sharing contact information.

[Watch the 42-second captioned demo](https://tokentrim.reachsky312.workers.dev/demo.mp4) · [Open a sample report](https://tokentrim.reachsky312.workers.dev/report/703f1e37-e095-4779-854a-9c825b6c5679)

## Walkthrough

The local build uses a synthetic chat workload. The separate live sample above uses two workloads.

| 1. Set volume and quality | 2. Compare monthly and annual estimates |
|---|---|
| ![Chat workload for 12,000 requests](docs/workload.webp) | ![Estimated savings and monthly costs](docs/savings.webp) |
| **3. Check alternatives and evidence** | **4. Share a snapshot** |
| ![Three qualifying models and cost differences](docs/comparison.webp) | ![Public report with $72.02 monthly savings](docs/report.webp) |

## Local development

With Node.js 24 and npm, run `npm ci` and `npm run dev`. Open http://localhost:3000. No API keys are needed for this browser-only build. Run `npm run build` and serve the generated out directory on a static host.

## Decisions

1. Use Next.js and TypeScript so input types can be reused by future server routes.
2. Start with a static export to validate the manual path without an API dependency. Route the API through a separate Worker so manual mode remains usable without a backend.
3. Store validated drafts only in the browser. This supports reloads without collecting an email but does not sync across devices.
4. Keep the pricing table in source so reviewers can trace each price to a dated document. Refresh it manually when prices change.
5. Display standard rates before discounts to give every optimisation a common comparison point.

See [pricing](PRICING_SOURCES.md) and [checks](TESTS.md). The public Worker provides AI-assisted entry through Cloudflare Workers AI and D1. The shared limit is ten attempts per UTC day. Manual entry continues when that allowance runs out. Public reports are available. The live app sends requested report links through Google Apps Script. A [production test](TESTS.md#report-email-receipts) verified inbox delivery. The calculator compares the three cheapest qualifying models, evaluates routing, estimates batch and cache savings, and shows an optional capacity discount. See [model tiers](MODEL_TIERS.md) for the evidence and assumptions.

## AI-assisted entry

On a machine running Ollama with `qwen3:4b` installed, use Node 24, run `npm ci` then `npm run local` and open http://127.0.0.1:3100. The loopback server sends descriptions only to Ollama on port 11434. No cloud keys are needed. The ordinary Next development server and static preview run in manual mode. “Review an example” uses an explicitly labelled fixture.

For hosted inference use a Cloudflare Workers Free account, the included `wrangler.jsonc`, Workers AI and a dedicated D1 database. Run `npm run build`, sign in with Wrangler and create `tokentrim-db` using `npx wrangler d1 create tokentrim-db`. For a separate installation, replace the existing database_id with the returned ID before running `npx wrangler d1 migrations apply DB --remote` and `npx wrangler deploy`. Confirm the Free plan before enabling the binding. No API keys or user secrets belong in this repository.

The server accepts at most 1,200 characters and five extracted lines. It limits attempts to 3 per IP per minute and 10 globally per UTC day before calling the model. A missing binding, depleted quota, provider failure, validation failure or timeout leaves the manual form usable. The hosted timeout is 12 seconds and the local timeout is 35 seconds. Descriptions are not stored by the app. Only validated inputs are saved in the browser after confirmation. Read [prompts](PROMPTS.md) and [budget assumptions](PRICING_SOURCES.md#intake-budget).

To test manually, use “Fill example”, extract the two lines, check the estimated fields and cancel. Check that the original workload remains. Repeat and confirm after editing the token counts. The cost report should update only after confirmation.

## Sharing results

Choose **Create public link** to save a snapshot without providing an email. The server recalculates the results. Anyone with the URL can view the models, tasks, monthly request counts and cost estimates. Links have no automatic expiry. Social previews include estimated monthly savings. Use synthetic workloads when demonstrating the app.

The optional form saves contact details separately with explicit consent. The live demo has email disabled and does not schedule calls or deliver alerts. POST /api/reports accepts JSON up to 24,000 bytes. Each IP gets ten valid report attempts per fixed minute, including up to three contact saves.

Apply both SQL files in drizzle in order to a new D1 database. Bind it as DB and configure your own database ID before deploying. For local sharing tests use npm run local. Local SQLite data disappears on restart.

## Optional report email

Production uses a dedicated Google account. This differs from the providers named in the brief. Resend is supported but requires a verified sending domain.

Configure exactly one provider through Cloudflare Worker secrets. For Resend or Brevo, use `npx wrangler secret put REPORT_FROM` for the verified sender address and `npx wrangler secret put REPORT_ORIGIN` for the canonical HTTPS origin without a trailing slash. For TokenTrim the origin is `https://tokentrim.reachsky312.workers.dev`.

- [Resend](https://resend.com/docs/api-reference/emails/send-email) uses `npx wrangler secret put RESEND_API_KEY` with a sending-only key.
- [Brevo](https://developers.brevo.com/reference/send-transac-email) uses `npx wrangler secret put BREVO_API_KEY`. Use a bare email address for the sender. Verify the sender and confirm transactional sending is active in the Brevo dashboard.

- Google Apps Script is an alternative outside the three providers in the brief. Copy [the relay](scripts/report.gs) into a private project. Generate a random 32-byte token encoded as lowercase hex. Replace the placeholder with the SHA-256 digest of that **hex string** in lowercase hex. Set your own fixed report origin in the script. Deploy as a web app executing as the sender, reachable by anyone with requests authenticated by the script. Recipients see the sender address. Store `deploymentID:token` only in the encrypted Worker secret `GOOGLE_REPORT_RELAY`. Revoke a deployment and rotate its token if compromised.

Setting multiple provider keys disables automatic sending to avoid routing private information to the wrong service. Leave these unset to disable sending. Never put credentials in public variables or source files.

Only consented saves attempt delivery. The configured provider receives the recipient and link after the database transaction commits. The provider accepting the request does not guarantee inbox placement. Attempts are limited to two per lowercased address and 25 globally per UTC day, including provider errors. There are no automatic retries. Copy the public link if delivery is unavailable.

See [architecture](ARCHITECTURE.md), [launch plan](GTM.md), [economics](UNIT_ECONOMICS.md), [landing copy](LANDING_COPY.md) and [metrics](METRICS.md).

## Development and research

[Development notes](DEVLOG.md) · [Daily build log](BUILD_LOG.md) · [Customer conversations](CUSTOMER_CONVERSATIONS.md) · [Retrospective](RETRO.md)

## Compare a bill privately

Open **Compare with your actual bill** under the savings chart and enter the pretax USD amount for the same workloads and month. The comparison uses the displayed list and optimised costs. For example, a $78 list estimate and a $65 invoice differ by $13. Existing discounts can make a proposed switch more expensive than staying put. The invoice field is held only in component state. It clears when you edit the workloads or reload, and is excluded from stored drafts and public reports.

Opening the contact form checks `/api/status`. The `emailConfigured` flag checks for a database binding and either the Google relay configuration or a sender, key and HTTPS origin. It reports configuration only. Verify the sender and check delivery separately before promising email to users.


After creating a link, **Open email draft** launches the visitor’s configured mail app with a blank recipient and the public report URL. The visitor decides whether to send. This manual option works separately from automatic transactional delivery.
