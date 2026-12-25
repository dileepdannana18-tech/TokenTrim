import test from "node:test";
import assert from "node:assert/strict";
import { compareInvoice } from "../lib/invoice.ts";

test("discounted invoices can reverse the apparent benefit of switching", () => {
  assert.deepEqual(compareInvoice("5", 78, 5.985), {
    difference: -73,
    potential: -0.99,
  });
  assert.deepEqual(compareInvoice("65.00", 78, 5.98499), {
    difference: -13,
    potential: 59.02,
  });
});

test("invoice comparison handles zero, exact matches and higher bills", () => {
  assert.deepEqual(compareInvoice("0", 0, 0), { difference: 0, potential: 0 });
  assert.deepEqual(compareInvoice("80.1", 78, 6), {
    difference: 2.1,
    potential: 74.1,
  });
});

test("empty invoices produce no result and malformed amounts fail validation", () => {
  assert.equal(compareInvoice("", 78, 6), null);
  for (const value of ["-1", "1e2", "1,000", "3.999", "NaN", "9999999999999"]) {
    assert.equal(compareInvoice(value, 78, 6), "invalid");
  }
});
