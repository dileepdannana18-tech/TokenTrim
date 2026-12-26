import test from "node:test";
import assert from "node:assert/strict";
import { optimise, quote, report, requiredTier } from "../lib/engine.ts";
import { catalog, models, tier } from "../lib/catalog.ts";
import { example as e, tasks, quality } from "../lib/workload.ts";
function close(x, y) {
  assert.ok(Math.abs(x - y) < Math.max(1, Math.abs(y)) * 1e-10, x + " vs " + y);
}
test("published entries cover every task with explicit source and valid tiers", () => {
  for (const m of models) {
    const data = catalog[m.model];
    assert.match(data.source, /^https:/);
    assert.match(data.tiers, /^[0123]{6}$/);
  }
  for (const task of tasks)
    assert.ok(models.filter((m) => tier(m.model, task) === 3).length >= 3);
});
test("one cold write and four reads at short-context Sol prices", () => {
  const q = quote({ ...e, input: 2048, prefix: 50, batch: 0, requests: 5 }, e);
  close(q.cache, (1024 * (4 * (2 - 0.1) - 0.5)) / 1e6);
});
test("skip short prefixes and single cold requests", () => {
  assert.equal(quote({ ...e, input: 1023, prefix: 100 }, e).cache, 0);
  assert.equal(
    quote({ ...e, requests: 1, input: 8000, prefix: 100 }, e).cache,
    0,
  );
});
test("batch and caching never claim the same tokens", () => {
  const w = {
    ...e,
    input: 2000,
    output: 0,
    prefix: 100,
    batch: 50,
    requests: 10,
  };
  const q = quote(w, w);
  close(q.net, (5 * 2000 * 1 + 2000 * 2.5 + 4 * 2000 * 0.1) / 1e6);
  assert.equal(quote({ ...w, batch: 100 }, w).cache, 0);
});
test("replacement recomputes discounts solely on the new model", () => {
  const r = optimise(e);
  assert.notEqual(r.target.model, e.model);
  close(r.net, 19.95);
  close(r.contributions[2], 1.05);
  assert.equal(r.contributions[1], 0);
});
test("frontier locks out cheap routing and unqualified replacements", () => {
  const r = optimise({ ...e, quality: quality[1] });
  assert.equal(r.route, null);
  assert.ok(r.belowFloor);
  assert.ok(r.options.every((o) => o.tier === 3));
});
test("routing conserves requests and excludes replacement savings", () => {
  const r = optimise({
    ...e,
    provider: "Mistral",
    model: "Mistral 5 Flash",
    requests: 101,
  });
  assert.ok(r.routed);
  assert.equal(r.routed.easy.requests, 20);
  assert.equal(r.routed.hard.requests, 81);
  assert.equal(r.contributions[0], 0);
  assert.ok(r.contributions[1] > 0);
});
test("no unsupported batch or cache discounts", () => {
  const q = quote(
    { ...e, input: 9000, prefix: 100, batch: 50 },
    { provider: "Together AI", model: "Qwen3.5 9B" },
  );
  assert.equal(q.cache + q.batch, 0);
});
test("efficient input stays unchanged before the optional commitment", () => {
  const w = {
    ...e,
    model: "GPT-6 Luna",
    output: 0,
    prefix: 0,
    batch: 0,
    quality: quality[2],
  };
  const r = report([w]);
  assert.equal(r.saved, 0);
  close(r.afterCommitment, r.current * 0.8);
});
test("portfolio totals reconcile independently of line order", () => {
  const a = report([e, { ...e, input: 5000 }]),
    b = report([{ ...e, input: 5000 }, e]);
  close(a.net, b.net);
  close(a.extra, a.net * 0.2);
  close(a.saved * 12, a.annual);
  close(
    a.contributions.reduce((x, y) => x + y),
    a.saved,
  );
});
test("all model, task and quality combinations reconcile across boundary cases", () => {
  for (const m of models)
    for (const task of tasks)
      for (const q of quality)
        for (const batch of [0, 37, 100]) {
          const r = optimise({
            ...e,
            ...m,
            input: 8192,
            prefix: 90,
            task,
            quality: q,
            batch,
          });
          assert.ok(r.net >= 0 && r.net <= r.current.list);
          assert.ok(r.options.every((o) => o.tier >= requiredTier[q]));
          assert.ok(r.contributions.every((n) => n >= -1e-9));
          close(
            r.current.list - r.net,
            r.contributions.reduce((a, b) => a + b),
          );
        }
});

test("demo volume reconciles the displayed monthly and annual estimates", () => {
  const r = report([{ ...e, requests: 12000 }]);
  assert.equal(r.current.toFixed(2), "78.00");
  assert.equal(r.net.toFixed(2), "5.98");
  assert.equal(r.saved.toFixed(2), "72.02");
  assert.equal(r.annual.toFixed(2), "864.18");
  close(r.annual, (r.current - r.net) * 12);
});

test("maximum portfolio of fifty workloads stays finite with no double counting", () => {
  const input = {
    ...e,
    requests: 1e9,
    input: 100000,
    output: 100000,
    prefix: 100,
    batch: 100,
  };
  const r = report(Array.from({ length: 50 }, () => input));
  assert.equal(r.current, 60000000000);
  assert.ok(Number.isFinite(r.annual));
  close(
    r.contributions.reduce((sum, n) => sum + n, 0),
    r.saved,
  );
  assert.equal(r.contributions[3], 0);
});
