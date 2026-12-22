import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { normalize } from "../lib/intake.ts";
import { handle, cloud, modelId, maxCalls } from "../server/intake.ts";
import worker from "../server/worker.ts";
function database() {
  const sql = new DatabaseSync(":memory:");
  sql.exec(readFileSync("drizzle/0000_intake.sql", "utf8"));
  return {
    prepare(query) {
      const stmt = sql.prepare(query);
      return {
        bind: (...values) => ({
          first: async () => stmt.get(...values),
          run: async () => stmt.run(...values),
        }),
      };
    },
  };
}
const request = (description = "40k chats on GPT-6.2 Sol", headers = {}) =>
  new Request("https://example.org/api/intake", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify({ description }),
  });
const fixture = {
  lines: [
    { model: "GPT-6.2 Sol", requests: 40000, task: "Chat" },
    { requests: 200000, task: "Classification / extraction", batch: 0 },
  ],
};
test("multi-workload JSON maps missing values to labelled defaults, preserving explicit zero", () => {
  const [a, b] = normalize(JSON.stringify(fixture)).lines;
  assert.equal(a.workload.requests, 40000);
  assert.equal(b.workload.requests, 200000);
  assert.ok(a.inferred.includes("provider"));
  assert.ok(a.inferred.includes("batch"));
  assert.ok(!b.inferred.includes("batch"));
  assert.ok(!a.inferred.includes("model"));
  assert.ok(b.inferred.includes("model"));
});
test("invalid JSON, extra instructions, wrong numeric types and out-of-range data fail closed", () => {
  for (const v of [
    "bad",
    {},
    { lines: [] },
    { lines: [{}] },
    { lines: Array(6).fill(fixture.lines[0]) },
    ...[
      { requests: "40k" },
      { requests: 0 },
      { requests: 1, batch: 101 },
      { model: "unknown" },
      { model: "GPT-6 Luna", provider: "Anthropic" },
      { requests: 20, price: 1 },
    ].map((x) => ({ lines: [x] })),
  ])
    assert.throws(() => normalize(v));
});
test("server rejects oversized, empty and cross-site inputs before inference", async () => {
  let calls = 0;
  const config = {
    db: database(),
    ip: "a",
    infer: async () => {
      calls++;
      return fixture;
    },
  };
  for (const s of [" ", "x".repeat(1201), "x".repeat(8000)])
    assert.equal((await handle(request(s), config)).status, 400);
  assert.equal(
    (
      await handle(
        request("a workload", { origin: "https://untrusted.example" }),
        config,
      )
    ).status,
    403,
  );
  assert.equal(calls, 0);
});
test("timeout, malformed output and provider errors keep the manual path available", async () => {
  for (const [infer, status] of [
    [() => new Promise(() => {}), 504],
    [async () => ({ bad: 1 }), 502],
    [
      async () => {
        throw Error("secret");
      },
      502,
    ],
  ]) {
    const result = await handle(request(), {
      db: database(),
      ip: "a",
      infer,
      timeout: 10,
    });
    assert.equal(result.status, status);
    assert.doesNotMatch(await result.text(), /secret/);
  }
});
test("disabled AI and unavailable storage never call provider", async () => {
  let calls = 0;
  for (const env of [
    {},
    { AI: { run: () => calls++ } },
    { AI: { run: () => calls++ }, DB: {} },
  ]) {
    const r = await worker.fetch(
      request(undefined, { "CF-Connecting-IP": "127.0.0.1" }),
      env,
    );
    assert.equal(r.status, 503);
  }
  assert.equal(calls, 0);
});
test("simultaneous requests share one IP allowance", async () => {
  const db = database();
  const replies = await Promise.all(
    Array.from({ length: 6 }, () =>
      handle(request(), { ip: "same", db, infer: async () => fixture }),
    ),
  );
  assert.equal(replies.filter((r) => r.ok).length, 3);
  assert.equal(replies.filter((r) => r.status === 429).length, 3);
});
test("day budget is global and includes failed calls", async () => {
  const db = database();
  let calls = 0;
  const results = await Promise.all(
    Array.from({ length: 30 }, (_, i) =>
      handle(request(), {
        db,
        ip: String(i),
        infer: async () => {
          calls++;
          throw Error();
        },
      }),
    ),
  );
  assert.equal(calls, maxCalls);
  assert.equal(results.filter((r) => r.status === 429).length, 30 - maxCalls);
});
test("Workers AI adapter sends a constrained schema and receives a typed response", async () => {
  const infer = cloud({
    run: async (id, body) => {
      assert.equal(id, modelId);
      assert.equal(body.max_tokens, 768);
      assert.equal(body.response_format.type, "json_schema");
      return { response: fixture };
    },
  });
  const r = await handle(request(), { db: database(), ip: "a", infer });
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), normalize(fixture));
});
test("loopback Ollama adapter sends schema and passes response through validation", async (t) => {
  const { local } = await import("../server/intake.ts");
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(url, "http://127.0.0.1:11434/api/chat");
    const body = JSON.parse(init.body);
    assert.equal(body.model, "qwen3:4b");
    assert.equal(body.format.type, "object");
    assert.equal(body.stream, false);
    return Response.json({ message: { content: JSON.stringify(fixture) } });
  });
  const response = await handle(request(), {
    infer: local,
    db: database(),
    ip: "local",
  });
  assert.deepEqual(await response.json(), normalize(fixture));
});
test("worker entrypoint uses its own model, ignoring client pricing and model overrides", async () => {
  const env = {
    DB: database(),
    AI: { run: async () => ({ response: fixture }) },
  };
  const response = await worker.fetch(
    request(undefined, { "CF-Connecting-IP": "192.0.2.1" }),
    env,
  );
  assert.deepEqual(await response.json(), normalize(fixture));
  const malicious = new Request("https://example.org/api/intake", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "CF-Connecting-IP": "192.0.2.1",
    },
    body: JSON.stringify({
      description: "How many chats?",
      model: "other",
      max_tokens: 999999,
      price: 5,
    }),
  });
  assert.equal((await worker.fetch(malicious, env)).status, 400);
});
test("reject a detached model fragment instead of billing an extra default workload", () => {
  const job = { task: "Summarisation", requests: 7500, batch: 60 };
  const details = {
    provider: "Google",
    model: "Gemini Carbon",
    input: 2200,
    output: 300,
  };
  assert.throws(
    () => normalize({ lines: [job, details] }),
    /Ambiguous extra workload/,
  );
  const { lines } = normalize({ lines: [{ ...job, ...details }] });
  assert.equal(lines.length, 1);
  assert.equal(lines[0].workload.requests, 7500);
  assert.equal(lines[0].workload.input, 2200);
  assert.equal(lines[0].workload.batch, 60);
});
test("rejoin linked per-item details only when workload fields agree", () => {
  const job = { requests: 7500, task: "Summarisation", batch: 60 };
  const detail = {
    provider: "Google",
    model: "Gemini Carbon",
    input: 2200,
    output: 300,
  };
  const text =
    "Summarise 7500 articles monthly with Gemini Carbon. Each article uses 2200 input tokens and 300 output tokens. 60% of requests can wait 24 hours.";
  const parsed = normalize({ lines: [job, detail] }, text);
  assert.equal(parsed.lines.length, 1);
  assert.deepEqual(parsed.lines[0].workload, {
    ...job,
    ...detail,
    prefix: 0,
    quality: "Good enough is fine",
  });
  assert.throws(() =>
    normalize({ lines: [job, { ...detail, batch: 90 }] }, text),
  );
  assert.throws(() =>
    normalize(
      { lines: [job, detail] },
      text.replace("Each article", "Each ticket"),
    ),
  );
  assert.throws(() =>
    normalize({ lines: [job, detail] }, text + " Also send emails."),
  );
  assert.equal(
    normalize({ lines: [job, { ...detail, requests: 500 }] }, text).lines
      .length,
    2,
  );
});
