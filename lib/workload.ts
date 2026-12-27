import { z } from "zod";

export const sources = {
  OpenAI: "https://developers.openai.com/api/docs/pricing/",
  Anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  Google: "https://aistudio.google.com/docs/pricing",
  Mistral: "https://docs.mistral.ai/inference/pricing",
  DeepSeek: "https://api-docs.deepseek.com/quick_start/pricing",
  "Together AI": "https://www.together.ai/pricing",
};
export type Provider = keyof typeof sources;
export const providers = Object.keys(sources) as Provider[];
type Rate = readonly [input: number, output: number];
export const rates: Record<Provider, Record<string, Rate>> = {
  OpenAI: {
    "GPT-6.2 Sol": [2, 10],
    "GPT-6.3 Astra": [8, 40],
    "GPT-6.1 Terra": [1, 5],
    "GPT-6 Luna": [0.1, 0.5],
  },
  Anthropic: {
    "Claude Sonnet 5.6": [2, 10],
    "Claude Fable 5.2": [8, 40],
    "Claude Opus 5.6": [4, 20],
    "Claude Haiku 5.5": [0.1, 0.5],
  },
  Google: {
    "Gemini Carbon": [4, 20],
    "Gemini 3.8 Flash": [0.75, 3.75],
    "Gemini 3.5 Flash-Lite": [0.3, 2.5],
  },
  Mistral: {
    "Mistral Large 4": [0.7, 2.1],
    "Mistral 5 Flash": [0.21, 0.6],
    "Mistral 5 Nano": [0.105, 0.3],
  },
  DeepSeek: { "DeepSeek Flash": [0.3, 1.2], "DeepSeek V4 Pro": [1.32, 3.96] },
  "Together AI": {
    "Qwen3.5 9B": [0.17, 0.25],
    "GLM-5.3": [1.26, 3.96],
    "Kimi K3": [3, 15],
  },
};
export const tasks = [
  "Chat",
  "Classification / extraction",
  "Summarisation",
  "Code generation",
  "RAG / Q&A",
  "Agentic / multi-step",
] as const;
export const quality = [
  "Good enough is fine",
  "Must stay frontier",
  "Cheapest that works",
] as const;
const percent = z.int().min(0).max(100);
export const line = z
  .object({
    provider: z.enum(providers),
    model: z.string(),
    task: z.enum(tasks),
    quality: z.enum(quality),
    requests: z.int().min(1).max(1e9),
    input: z.int().min(1).max(100000),
    output: z.int().min(0).max(100000),
    prefix: percent,
    batch: percent,
  })
  .refine((w) => Object.hasOwn(rates[w.provider], w.model));
export type Workload = z.infer<typeof line>;
export const draft = z.array(line).min(1).max(50);
export const example: Workload = {
  provider: "OpenAI",
  model: "GPT-6.2 Sol",
  task: "Chat",
  quality: quality[0],
  requests: 40000,
  input: 1500,
  output: 350,
  prefix: 40,
  batch: 10,
};
export function cost(w: Workload) {
  const [i, o] = rates[w.provider][w.model];
  const input = (w.requests * w.input * i) / 1e6,
    output = (w.requests * w.output * o) / 1e6;
  const total =
    (w.requests *
      (w.input * Math.round(i * 1000) + w.output * Math.round(o * 1000))) /
    1e9;
  return { input, output, total };
}

// Independent list-price comparisons. Do not mix these with engine savings.
export function priceScenarios(rows: Workload[]) {
  let current = 0,
    deepSeek = 0,
    flash = 0;
  for (const row of rows) {
    const amount = cost(row).total;
    current += amount;
    if (row.provider === "DeepSeek") deepSeek += amount;
    if (row.provider === "Google" && row.model === "Gemini 3.8 Flash")
      flash += amount;
  }
  return {
    offPeak: deepSeek ? current - deepSeek / 2 : null,
    afterPromotion: flash ? current + flash : null,
  };
}
