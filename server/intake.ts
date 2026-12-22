import { inputSchema, normalize } from "../lib/intake.ts";
import { messages, schema } from "./prompt.ts";

export const modelId = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
export const maxCalls = 10;
export const maxOutput = 768;
export const reserveSQL = `INSERT INTO intake_quota(bucket,uses,expires) VALUES (?,1,?)
ON CONFLICT(bucket) DO UPDATE SET uses=uses+1 WHERE uses < ?
RETURNING uses`;
export type Database = {
  prepare: (sql: string) => {
    bind: (...values: (string | number | null)[]) => {
      first: () => Promise<unknown>;
      run: () => Promise<unknown>;
    };
  };
};
export type Infer = (
  description: string,
  signal: AbortSignal,
) => Promise<unknown>;
type Settings = { db?: Database; ip?: string; infer?: Infer; timeout?: number };
const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const fail = (error: string, status: number) => reply({ error }, status);
async function boundedBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw Error();
  let size = 0;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let raw = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 6000) {
      void reader.cancel();
      throw Error();
    }
    raw += decoder.decode(value, { stream: true });
  }
  return inputSchema.parse(JSON.parse(raw + decoder.decode())).description;
}
async function reserve(db: Database, ip: string) {
  const now = Math.floor(Date.now() / 1000);
  const minute = Math.floor(now / 60),
    day = Math.floor(now / 86400);
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(day + ":" + ip),
  );
  const key = Array.from(new Uint8Array(hash), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
  await db
    .prepare("DELETE FROM intake_quota WHERE expires <= ?")
    .bind(now)
    .run();
  const take = (id: string, end: number, cap: number) =>
    db.prepare(reserveSQL).bind(id, end, cap).first();
  if (!(await take("minute:" + minute + ":" + key, (minute + 1) * 60, 3)))
    return "rate";
  if (!(await take("day:" + day, (day + 1) * 86400, maxCalls))) return "budget";
  return "ok";
}
export async function handle(request: Request, config: Settings) {
  if (request.method !== "POST") return fail("method", 405);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return fail("origin", 403);
  if (
    request.headers.get("content-type")?.split(";")[0].trim() !==
    "application/json"
  )
    return fail("input", 415);
  let description;
  try {
    description = await boundedBody(request);
  } catch {
    return fail("input", 400);
  }
  const { infer, ip, db } = config;
  if (!infer || !db || !ip) return fail("disabled", 503);
  try {
    const result = await reserve(db, ip);
    if (result !== "ok") return fail(result, 429);
  } catch {
    return fail("unavailable", 503);
  }
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const expiry = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(Error());
      }, config.timeout ?? 12000);
    });
    const value = await Promise.race([
      infer(description, controller.signal),
      expiry,
    ]);
    return reply(normalize(value, description));
  } catch {
    return controller.signal.aborted
      ? fail("timeout", 504)
      : fail("invalid", 502);
  } finally {
    clearTimeout(timer);
  }
}

export type AI = {
  run: (
    id: string,
    body: unknown,
    options?: { signal: AbortSignal },
  ) => Promise<{ response?: unknown }>;
};
export function cloud(ai: AI): Infer {
  return async (description, signal) => {
    const input = {
      messages: messages(description),
      max_tokens: maxOutput,
      temperature: 0,
      response_format: { type: "json_schema", json_schema: schema },
    };
    if (new TextEncoder().encode(JSON.stringify(input)).length > 7500)
      throw Error("input envelope");
    const result = await ai.run(modelId, input, { signal });
    return result.response ?? result;
  };
}
export const local: Infer = async (description, signal) => {
  const result = await fetch("http://127.0.0.1:11434/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify({
      model: "qwen3:4b",
      messages: messages(description),
      think: false,
      stream: false,
      format: schema,
      options: { temperature: 0, num_predict: maxOutput },
    }),
  });
  if (!result.ok) throw Error("Local model offline");
  return (await result.json()).message.content;
};
