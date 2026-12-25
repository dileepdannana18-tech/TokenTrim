import test from "node:test";
import assert from "node:assert/strict";
import { example } from "../lib/workload.ts";
import { report } from "../lib/engine.ts";
import { compareInvoice } from "../lib/invoice.ts";
import { snapshot } from "../server/reports.ts";

const tickets = {
  ...example,
  task: "Classification / extraction",
  requests: 200000,
  batch: 80,
};

test("a discounted support bill can reverse the list-price recommendation", () => {
  const costs = report([{ ...example, requests: 12000 }]);
  assert.equal(costs.current, 78);
  assert.equal(costs.saved.toFixed(2), "72.02");
  assert.equal(compareInvoice("5", costs.current, costs.net).potential, -0.98);
});

test("a stricter quality floor changes the ticket estimate and preserves the warning", () => {
  const standard = report([tickets]);
  const strict = snapshot([{ ...tickets, quality: "Must stay frontier" }]);
  assert.equal(standard.net.toFixed(2), "37.39");
  assert.equal(strict.lines[0].belowFloor, true);
  assert.equal(strict.lines[0].routed, 0);
  assert.equal(strict.net, 780);
  assert.deepEqual(strict.contributions, [0, 0, 520, 0]);
});

test("a two-workload snapshot exposes exact volumes but excludes private inputs", () => {
  const shared = snapshot([
    { ...example, invoice: "private-amount", company: "private-company" },
    { ...tickets, description: "private-text", email: "private@example.org" },
  ]);
  assert.deepEqual(shared.lines.map((line) => line.requests), [40000, 200000]);
  assert.equal(shared.current, 1560);
  assert.equal(shared.net.toFixed(2), "57.34");
  assert.doesNotMatch(JSON.stringify(shared), /private|invoice|company|description|email/);
});
