import test from "node:test";
import assert from "node:assert/strict";
import { rateLimit } from "../lib/rate-limit.js";

test("rateLimit blocks after the limit and is per key", () => {
  rateLimit("a", { limit: 2, windowMs: 1000 });
  rateLimit("a", { limit: 2, windowMs: 1000 });
  assert.throws(() => rateLimit("a", { limit: 2, windowMs: 1000 }), /Too many requests/);
  assert.doesNotThrow(() => rateLimit("b", { limit: 2, windowMs: 1000 }));
});
