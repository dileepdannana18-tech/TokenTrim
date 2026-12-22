# Standard text prices

USD per million tokens, uncached inputs. Standard service only.

## OpenAI

- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing/ — checked 2026-12-22
- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing/ — checked 2026-12-22
- GPT-6.1 Terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing/ — checked 2026-12-22
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing/ — checked 2026-12-22

## Anthropic

- Claude Sonnet 5.6: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Opus 5.6: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22

## Google

- Gemini Carbon: input $4 / output $20 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini 3.8 Flash: input $0.75 / output $3.75 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22

## Mistral

- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral 5 Flash: input $0.21 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
- Mistral 5 Nano: input $0.105 / output $0.3 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22

## DeepSeek

- DeepSeek Flash: input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-22
- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-22

## Together AI

- Qwen3.5 9B: input $0.17 / output $0.25 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-22
- GLM-5.3: input $1.26 / output $3.96 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-22
- Kimi K3: input $3 / output $15 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-22

## Limits and conflicts

- The calculator caps average input at 100,000 tokens for the initial standard short-context estimate. Actual requests may cross pricing boundaries. It does not validate context windows.
- Gemini 3.8 Flash uses the December promotion. Google lists $1.50 input and $7.50 output starting 2027-01-01. Annual totals are run rates, not forecasts.
- The [Mistral overview](https://mistral.ai/pricing/) uses $0.50 and $1.50 for an unspecified Large example. The model-specific API table explicitly identifies Large 4, so the engine uses its $0.70 and $2.10 rates.
- DeepSeek lists two direct text choices. Do not count retired aliases as a third model. This first version estimates all traffic at peak prices. The same source lists off-peak Flash at $0.15/$0.60 and V4 Pro at $0.66/$1.98. Add a time distribution before comparing effective rates.
- Cache, batch, routing and capacity adjustments are excluded from this baseline. Verify pricing again before submission.
