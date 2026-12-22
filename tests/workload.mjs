import test from "node:test";
import assert from "node:assert/strict";
import { cost, line, draft, example as e } from "../lib/workload.ts";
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
