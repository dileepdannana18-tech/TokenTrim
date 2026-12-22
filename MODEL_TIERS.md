# Task-specific model tiers

These are screening judgments, not measured accuracy guarantees. Each row links to the model guidance or evaluation used for all six placements. Checked 2026-12-22.

- **3, Frontier** — reserve for a provider's strongest reasoning systems or specialist models with published evidence for complex work in that column.
- **2, Standard** — plausible for mixed production tasks, subject to evaluation on held-out examples.
- **1, Basic** — narrow, well-defined requests. Suitable for an easy subset only after validation.
- **0, Unrated** — insufficient support here. Exclude from recommendations.

| Model and evidence | Chat | Extraction | Summary | Code | RAG | Agents | Reason and caveat |
|---|---:|---:|---:|---:|---:|---:|---|
| [GPT-6.2 Sol](https://developers.openai.com/api/docs/models) | 2 | 2 | 2 | 2 | 2 | 2 | General coding and agent support. Test difficult multi-step cases. |
| [GPT-6.3 Astra](https://developers.openai.com/api/docs/models) | 3 | 3 | 3 | 3 | 3 | 3 | Strong fit for complex reasoning and code. Check latency on simple tasks. |
| [GPT-6.1 Terra](https://developers.openai.com/api/docs/models) | 2 | 2 | 2 | 1 | 2 | 1 | Writing and visual reasoning suit summaries. Test tool reliability. |
| [GPT-6 Luna](https://developers.openai.com/api/docs/models) | 1 | 2 | 1 | 0 | 1 | 0 | Focused high-volume work. Validate ambiguous labels and long answers. |
| [Claude Sonnet 5.6](https://platform.claude.com/docs/en/models/overview) | 2 | 2 | 2 | 2 | 2 | 2 | Balanced latency and quality. Test your hardest cases before switching. |
| [Claude Fable 5.2](https://platform.claude.com/docs/en/models/overview) | 3 | 3 | 3 | 3 | 3 | 3 | Long-horizon reasoning. Verify model access and response time. |
| [Claude Opus 5.6](https://platform.claude.com/docs/en/models/overview) | 3 | 3 | 3 | 3 | 3 | 3 | Strong agentic coding and knowledge work. Use only for extraction that needs reasoning. |
| [Claude Haiku 5.5](https://platform.claude.com/docs/en/models/overview) | 1 | 2 | 1 | 0 | 1 | 0 | Built for extraction and routing. Review long answers for missing detail. |
| [Gemini Carbon](https://aistudio.google.com/docs/choosing-a-model) | 3 | 2 | 3 | 3 | 3 | 3 | Deep verification and extended reasoning. Include thinking tokens in output. |
| [Gemini 3.8 Flash](https://aistudio.google.com/docs/models/gemini-3.8-flash) | 2 | 2 | 2 | 2 | 2 | 2 | Supports code and long-running agents. Promotional prices end in December 2026. |
| [Gemini 3.5 Flash-Lite](https://aistudio.google.com/docs/choosing-a-model) | 1 | 2 | 2 | 1 | 1 | 0 | Designed for structured extraction and summaries. Verify factual coverage. |
| [Mistral Large 4](https://docs.mistral.ai/models) | 2 | 2 | 2 | 3 | 2 | 3 | Strong coding and agent support. Validate retrieval citations separately. |
| [Mistral 5 Flash](https://docs.mistral.ai/models) | 2 | 2 | 2 | 2 | 2 | 2 | Coding and tool workflows. Check preview availability before migration. |
| [Mistral 5 Nano](https://docs.mistral.ai/models) | 1 | 1 | 1 | 1 | 1 | 1 | Compact high-volume reasoning. Pilot on short, well-defined requests. |
| [DeepSeek Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214) | 2 | 2 | 2 | 2 | 2 | 2 | Coding and agent evaluations support a pilot. Verify performance with your tool harness. |
| [DeepSeek V4 Pro](https://huggingface.co/zai-org/GLM-5.3) | 2 | 2 | 2 | 2 | 2 | 2 | Included in cross-model coding evaluations. Validate reasoning token volume. |
| [Qwen3.5 9B](https://huggingface.co/Qwen/Qwen3.5-9B) | 1 | 1 | 1 | 1 | 1 | 0 | Compact model with published code and long-context tests. Check complex prompts carefully. |
| [GLM-5.3](https://huggingface.co/zai-org/GLM-5.3) | 2 | 2 | 2 | 3 | 2 | 3 | Published code and long-horizon results. Validate with your own execution environment. |
| [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) | 2 | 2 | 2 | 3 | 2 | 3 | Strong coding evaluations using a dedicated harness. Recheck with your tools. |

## Where judgment matters

The providers use different test harnesses. I treat their evidence as a starting point, never a single shared score. Extraction prioritises schema adherence, chat prioritises instruction following and summary prioritises coverage. For RAG, long-context results and knowledge work are proxies for reading retrieved evidence. They do not establish citation accuracy. Code and agent tiers put more weight on execution and multi-step tool tasks. High scores on code alone do not justify a frontier rating for general chat.

The three user settings require at least 3, 2 and 1 respectively for frontier, good enough and cheapest. A routing pilot may handle separately identified easy requests on a basic model only if the main model meets the floor and frontier is unlocked. Use the exact production prompt, decoding settings and tool harness on a sample first. Compare false negatives for classification, factual omissions for summaries, grounded answers for RAG, tests passed for code and successful completion for agents. Reject a switch that fails the team's acceptance criteria.
