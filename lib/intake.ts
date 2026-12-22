import { z } from "zod";
import {
  line,
  providers,
  tasks,
  quality,
  rates,
  type Workload,
} from "./workload.ts";

export const maxLength = 1200;
export const inputSchema = z.strictObject({
  description: z.string().trim().min(5).max(maxLength),
});
export const keys = [
  "provider",
  "model",
  "task",
  "quality",
  "requests",
  "input",
  "output",
  "prefix",
  "batch",
] as const;
export type Field = (typeof keys)[number];
export const resultSchema = z.strictObject({
  lines: z
    .array(
      z.strictObject({
        workload: line,
        inferred: z.array(z.enum(keys)).max(keys.length),
      }),
    )
    .min(1)
    .max(5),
});
export type Review = z.infer<typeof resultSchema>["lines"];

// Only explicitly mentioned fields should come from the model.
export const extraction = z.strictObject({
  lines: z
    .array(
      z.strictObject({
        provider: z.enum(providers).optional(),
        model: z.string().min(1).max(60).optional(),
        task: z.enum(tasks).optional(),
        quality: z.enum(quality).optional(),
        requests: z.int().min(1).max(1e9).optional(),
        input: z.int().min(1).max(100000).optional(),
        output: z.int().min(0).max(100000).optional(),
        prefix: z.int().min(0).max(100).optional(),
        batch: z.int().min(0).max(100).optional(),
      }),
    )
    .min(1)
    .max(5),
});

export function normalize(value: unknown) {
  const parsed = extraction.parse(
    typeof value === "string" ? JSON.parse(value) : value,
  );
  const lines = parsed.lines.map((item) => {
    // A model-only fragment must not create a second bill with default traffic.
    if (parsed.lines.length > 1 && !item.requests && !item.task)
      throw Error("Ambiguous extra workload");
    if (!item.requests && !item.model && !item.task)
      throw Error("Missing workload");
    const owner = providers.find((p) =>
      Object.hasOwn(rates[p], item.model ?? ""),
    );
    if (item.model && !owner) throw Error("Unknown model");
    const provider = item.provider ?? owner ?? "OpenAI";
    const workload: Workload = {
      provider,
      model: item.model ?? Object.keys(rates[provider])[0],
      task: item.task ?? tasks[0],
      quality: item.quality ?? quality[0],
      requests: item.requests ?? 1000,
      input: item.input ?? 500,
      output: item.output ?? 100,
      prefix: item.prefix ?? 0,
      batch: item.batch ?? 0,
    };
    return { workload, inferred: keys.filter((k) => item[k] === undefined) };
  });
  return resultSchema.parse({ lines });
}
