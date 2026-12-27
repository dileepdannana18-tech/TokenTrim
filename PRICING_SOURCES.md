# Standard text prices

USD per million tokens, uncached inputs. Standard service only.

## OpenAI

- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing/ — checked 2026-12-27
- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing/ — checked 2026-12-27
- GPT-6.1 Terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing/ — checked 2026-12-27
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing/ — checked 2026-12-27

## Anthropic

- Claude Sonnet 5.6: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-27
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-27
- Claude Opus 5.6: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-27
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-27

## Google

- Gemini Carbon: input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-27
- Gemini 3.8 Flash: input $0.75 / output $3.75 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-27
- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-27

## Mistral

- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-27
- Mistral 5 Flash: input $0.21 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-27
- Mistral 5 Nano: input $0.105 / output $0.3 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-27

## DeepSeek

- DeepSeek Flash: input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-27
- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-27

## Together AI

- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-27
- GLM-5.3: input $1.26 / output $3.96 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-27
- Kimi K3: input $3 / output $15 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-27

## Limits and conflicts

- The calculator caps average input at 100,000 tokens for the initial standard short-context estimate. Actual requests may cross pricing boundaries. It does not validate context windows.
- Gemini 3.8 Flash uses the December promotion. Google lists $1.50 input and $7.50 output starting 2027-01-01. Annual totals are run rates, not forecasts.
- The [Mistral overview](https://mistral.ai/pricing/) uses $0.50 and $1.50 for an unspecified Large example. The model-specific API table explicitly identifies Large 4, so the engine uses its $0.70 and $2.10 rates.
- DeepSeek lists two direct text choices. Do not count retired aliases as a third model. This first version estimates all traffic at peak prices. The same source lists off-peak Flash at $0.15/$0.60 and V4 Pro at $0.66/$1.98. The separate off-peak scenario applies half price to DeepSeek traffic only. The Gemini scenario doubles 3.8 Flash charges only. Each holds every other line fixed and neither changes the public snapshot.
- The baseline excludes cache, batch, routing and capacity adjustments. The comparison below models them separately. Verify pricing again before submission.

## Optimisation inputs

USD per million tokens, checked 2026-12-22. The first column links to each provider’s rate table. A dash means no saving applied. A cold request uses the input rate unless a separate write rate is shown.

| Model | Cache read | Cache write | Batch input | Batch output |
|---|---:|---:|---:|---:|
| [GPT-6.2 Sol](https://developers.openai.com/api/docs/pricing/) | $0.1 | $2.5 | $1 | $5 |
| [GPT-6.3 Astra](https://developers.openai.com/api/docs/pricing/) | $0.4 | $10 | $4 | $20 |
| [GPT-6.1 Terra](https://developers.openai.com/api/docs/pricing/) | $0.05 | $1.25 | $0.5 | $2.5 |
| [GPT-6 Luna](https://developers.openai.com/api/docs/pricing/) | $0.01 | $0.125 | $0.05 | $0.25 |
| [Claude Sonnet 5.6](https://platform.claude.com/docs/en/about-claude/pricing) | $0.1 | $2.5 | $1 | $5 |
| [Claude Fable 5.2](https://platform.claude.com/docs/en/about-claude/pricing) | $0.2 | $10 | $4 | $20 |
| [Claude Opus 5.6](https://platform.claude.com/docs/en/about-claude/pricing) | $0.2 | $5 | $2 | $10 |
| [Claude Haiku 5.5](https://platform.claude.com/docs/en/about-claude/pricing) | $0.01 | $0.125 | $0.05 | $0.25 |
| [Gemini Carbon](https://aistudio.google.com/docs/pricing) | $0.2 | — | $2 | $10 |
| [Gemini 3.8 Flash](https://aistudio.google.com/docs/pricing) | $0.075 | — | $0.375 | $1.875 |
| [Gemini 3.5 Flash-Lite](https://aistudio.google.com/docs/pricing) | — | — | $0.15 | $1.25 |
| [Mistral Large 4](https://docs.mistral.ai/inference/pricing) | $0.07 | — | $0.35 | $1.05 |
| [Mistral 5 Flash](https://docs.mistral.ai/inference/pricing) | $0.025 | — | $0.105 | $0.3 |
| [Mistral 5 Nano](https://docs.mistral.ai/inference/pricing) | $0.0125 | — | $0.0525 | $0.15 |
| [DeepSeek Flash](https://api-docs.deepseek.com/quick_start/pricing) | $0.006 | — | — | — |
| [DeepSeek V4 Pro](https://api-docs.deepseek.com/quick_start/pricing) | $0.044 | — | — | — |
| [Qwen3.5 9B](https://www.together.ai/pricing) | — | — | — | — |
| [GLM-5.3](https://www.together.ai/pricing) | $0.234 | — | — | — |
| [Kimi K3](https://www.together.ai/pricing) | $0.3 | — | — | — |

## Eligibility and assumptions

- [OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching/) uses a 1,024-token minimum and 30-minute writes. [Claude](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) uses 512 tokens for these models and five-minute writes. Both have a 25% write premium.
- [Google implicit caching](https://aistudio.google.com/docs/caching) uses 4,096 tokens for Carbon and 3.8 Flash. Exclude Flash-Lite explicit cache storage because retention hours were not supplied. Recheck Gemini 4 write pricing before 12 January 2027.
- [DeepSeek](https://api-docs.deepseek.com/guides/kv_cache/), [Mistral](https://docs.mistral.ai/inference/conversations/advanced) and [Together](https://www.together.ai/pricing) use a conservative 4,096-token planning threshold where a read price is available. This threshold is our assumption. No provider hit rate is guaranteed.
- Batch uses the provider tables above and the [Google Batch guide](https://aistudio.google.com/docs/batch-api) and [Mistral FAQ](https://docs.mistral.ai/resources/faq). Do not extrapolate a half-price rate to Together or DeepSeek. Treat an unavailable discount as zero.
- All rates are a snapshot. The December Flash promotion is annualised only as a run rate. Inputs must include billed reasoning tokens in the output count. The calculator does not model geography, tiered contracts or actual model tokenisation differences.

## Reconciliation

1. Compare the current model, a full switch, and an alternative split at list prices before attributing discounts. Rank candidates on final cost. Keep the current model on ties. Exclude higher-list-price migrations from automatic recommendations to avoid relying on fragile hits.
2. As a small pilot, route one in five requests to a basic model only when they can be identified cheaply, leaving the rest on the incumbent. This 20% is a scenario assumption, not a measured fraction. Round down to whole requests. Ignore router overhead, so compare against measured overhead before adopting.
3. In each selected pool separately, batch the eligible whole requests first. Cache only the remaining requests, even when a provider supports stacking. Use a shared prefix rounded down to whole tokens and one cold request per group of five, approximating four reuses per cache lifetime under steady traffic. Charge the write premium, then count reads. Skip negative savings.
4. The model or routing price difference plus batch and cache savings equals the baseline minus the final bill. Show Meterline separately as a hypothetical 20% reduction of remaining spend, per assignment page 3. Applying the original list discount to traffic already removed would overstate savings.

## Intake budget

[Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) and [Llama 3.3 70B FP8 Fast](https://developers.cloudflare.com/workers-ai/models/llama-3.3-70b-instruct-fp8-fast/), checked 2026-12-22. Input $0.293, output $2.253 per million tokens. Input 26,668 and output 204,805 neurons per million tokens. The model's entire 24,000-token context is used as a conservative input bound, plus 768 output tokens. At 10 reservations per UTC day, the upper estimate is 7,973.22 neurons and $0.088 before free allocation. The Workers Free allowance is 10,000 neurons per day shared with other usage. Free-plan exhaustion can disable AI earlier.

The server reserves each attempt using an atomic conditional SQLite upsert. Failed calls retain their slot. Limit each IP to three attempts per fixed minute, with a separate global day limit. Counters expire on subsequent requests. Keep the binding on Workers Free and do not share it with unrelated paid traffic. The loopback Ollama adapter uses no billed provider and resets its local test counters on restart.
