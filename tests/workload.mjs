import test from "node:test";
import assert from "node:assert/strict";
import {
  priceScenarios,
  cost,
  line,
  draft,
  example as e,
} from "../lib/workload.ts";
test("per-million input and output billing", () =>
  assert.deepEqual(cost(e), { input: 120, output: 140, total: 260 }));
test("zero output", () => assert.equal(cost({ ...e, output: 0 }).total, 120));
test("scale linearly with traffic", () =>
  assert.equal(cost({ ...e, requests: 80000 }).total, 520));
test("eligibility does not discount the baseline", () =>
  assert.equal(cost({ ...e, prefix: 100, batch: 100 }).total, 260));
test("no premature rounding", () =>
  assert.equal(cost({ ...e, requests: 1 }).total, 0.0065));
test("reject invalid percentages and fractional requests", () => {
  for (const patch of [
    { prefix: -1 },
    { batch: 101 },
    { requests: 2.5 },
    { requests: 0 },
    { input: 100001 },
  ])
    assert.equal(line.safeParse({ ...e, ...patch }).success, false);
});
test("reject unknown model and provider mismatch", () => {
  for (const patch of [{ model: "constructor" }, { provider: "Google" }])
    assert.equal(line.safeParse({ ...e, ...patch }).success, false);
});
test("restore only valid nonempty multi-line drafts", () => {
  assert.equal(draft.safeParse([]).success, false);
  assert.deepEqual(draft.parse(JSON.parse(JSON.stringify([e, e]))), [e, e]);
});

test("price scenarios change only affected lines and leave the input untouched", () => {
  const deep = {
    ...e,
    provider: "DeepSeek",
    model: "DeepSeek Flash",
    requests: 1000,
    input: 1000,
    output: 0,
  };
  const google = { ...deep, provider: "Google", model: "Gemini 3.8 Flash" };
  const rows = [e, deep, google, deep];
  const original = structuredClone(rows);
  const result = priceScenarios(rows);
  assert.equal(result.offPeak.toFixed(2), "261.05");
  assert.equal(result.afterPromotion.toFixed(2), "262.10");
  assert.deepEqual(rows, original);
});
test("no pricing warning for unaffected models or missing traffic", () => {
  assert.deepEqual(priceScenarios([e]), {
    offPeak: null,
    afterPromotion: null,
  });
  assert.deepEqual(priceScenarios([]), { offPeak: null, afterPromotion: null });
});
test("input and output price changes include the DeepSeek Pro and Flash promotion rates", () => {
  const row = { ...e, requests: 1000, input: 1000, output: 1000 };
  assert.equal(
    priceScenarios([{ ...row, provider: "DeepSeek", model: "DeepSeek V4 Pro" }])
      .offPeak,
    2.64,
  );
  assert.equal(
    priceScenarios([{ ...row, provider: "Google", model: "Gemini 3.8 Flash" }])
      .afterPromotion,
    9,
  );
});
