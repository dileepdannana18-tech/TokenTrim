import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";

test("submission documents exist at the root with exact names and nonempty text", () => {
  const names = new Set(readdirSync("."));
  const required = [
    "README", "ARCHITECTURE", "DEVLOG", "BUILD_LOG", "RETRO", "TESTS",
    "PRICING_SOURCES", "MODEL_TIERS", "PROMPTS", "GTM", "UNIT_ECONOMICS",
    "CUSTOMER_CONVERSATIONS", "LANDING_COPY", "METRICS",
  ];
  for (const name of required) {
    const file = name + ".md";
    assert.ok(names.has(file), "Missing " + file);
    assert.ok(readFileSync(file, "utf8").trim(), "Empty " + file);
  }
});

test("relative README links and screenshot paths resolve to nonempty files", () => {
  const markdown = readFileSync("README.md", "utf8");
  for (const [, target] of markdown.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^(https?:|#)/.test(target)) continue;
    const file = statSync(target.split("#")[0]);
    assert.ok(file.isFile() && file.size > 0, target);
  }
});
