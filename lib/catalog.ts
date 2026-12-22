import { providers, rates, tasks, type Workload } from "./workload.ts";

// Columns follow tasks in workload.ts. Zero means insufficient evidence.
type Entry = {
  tiers: string;
  source: string;
  reason: string;
  read: number | null;
};
const open = "https://developers.openai.com/api/docs/models";
const claude = "https://platform.claude.com/docs/en/models/overview";
const gemini = "https://aistudio.google.com/docs/choosing-a-model";
const mistral = "https://docs.mistral.ai/models";
const glm = "https://huggingface.co/zai-org/GLM-5.3";
function profile(
  tiers: string,
  read: number | null,
  source: string,
  reason: string,
): Entry {
  return { tiers, read, source, reason };
}
export const catalog: Record<string, Entry> = {
  "GPT-6.3 Astra": profile(
    "333333",
    0.4,
    open,
    "Strong fit for complex reasoning and code. Check latency on simple tasks.",
  ),
  "GPT-6.2 Sol": profile(
    "222222",
    0.1,
    open,
    "General coding and agent support. Test difficult multi-step cases.",
  ),
  "GPT-6.1 Terra": profile(
    "222121",
    0.05,
    open,
    "Writing and visual reasoning suit summaries. Test tool reliability.",
  ),
  "GPT-6 Luna": profile(
    "121010",
    0.01,
    open,
    "Focused high-volume work. Validate ambiguous labels and long answers.",
  ),
  "Claude Fable 5.2": profile(
    "333333",
    0.2,
    claude,
    "Long-horizon reasoning. Verify model access and response time.",
  ),
  "Claude Opus 5.6": profile(
    "333333",
    0.2,
    claude,
    "Strong agentic coding and knowledge work. Use only for extraction that needs reasoning.",
  ),
  "Claude Sonnet 5.6": profile(
    "222222",
    0.1,
    claude,
    "Balanced latency and quality. Test your hardest cases before switching.",
  ),
  "Claude Haiku 5.5": profile(
    "121010",
    0.01,
    claude,
    "Built for extraction and routing. Review long answers for missing detail.",
  ),
  "Gemini Carbon": profile(
    "323333",
    0.2,
    gemini,
    "Deep verification and extended reasoning. Include thinking tokens in output.",
  ),
  "Gemini 3.8 Flash": profile(
    "222222",
    0.075,
    "https://aistudio.google.com/docs/models/gemini-3.8-flash",
    "Supports code and long-running agents. Promotional prices end in December 2026.",
  ),
  "Gemini 3.5 Flash-Lite": profile(
    "122110",
    null,
    gemini,
    "Designed for structured extraction and summaries. Verify factual coverage.",
  ),
  "Mistral Large 4": profile(
    "222323",
    0.07,
    mistral,
    "Strong coding and agent support. Validate retrieval citations separately.",
  ),
  "Mistral 5 Flash": profile(
    "222222",
    0.025,
    mistral,
    "Coding and tool workflows. Check preview availability before migration.",
  ),
  "Mistral 5 Nano": profile(
    "111111",
    0.0125,
    mistral,
    "Compact high-volume reasoning. Pilot on short, well-defined requests.",
  ),
  "DeepSeek Flash": profile(
    "222222",
    0.006,
    "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214",
    "Coding and agent evaluations support a pilot. Verify performance with your tool harness.",
  ),
  "DeepSeek V4 Pro": profile(
    "222222",
    0.044,
    glm,
    "Included in cross-model coding evaluations. Validate reasoning token volume.",
  ),
  "Qwen3.5 9B": profile(
    "111110",
    null,
    "https://huggingface.co/Qwen/Qwen3.5-9B",
    "Compact model with published code and long-context tests. Check complex prompts carefully.",
  ),
  "GLM-5.3": profile(
    "222323",
    0.234,
    glm,
    "Published code and long-horizon results. Validate with your own execution environment.",
  ),
  "Kimi K3": profile(
    "222323",
    0.3,
    "https://huggingface.co/moonshotai/Kimi-K3",
    "Strong coding evaluations using a dedicated harness. Recheck with your tools.",
  ),
};
export const models = providers.flatMap((provider) =>
  Object.keys(rates[provider]).map((model) => ({ provider, model })),
);
export type Model = (typeof models)[number];
export function tier(model: string, task: Workload["task"]) {
  return Number(catalog[model].tiers[tasks.indexOf(task)]);
}
export const tierNames = ["Unrated", "Basic", "Standard", "Frontier"];
export function policy({ provider, model }: Model) {
  const entry = catalog[model];
  const minimum =
    provider === "OpenAI" ? 1024 : provider === "Anthropic" ? 512 : 4096;
  const batch = ["OpenAI", "Anthropic", "Google", "Mistral"].includes(provider);
  const writePremium = provider === "OpenAI" || provider === "Anthropic";
  return { read: entry.read, minimum, batch, writePremium };
}
