// Simple in-memory sliding-window limiter. Good enough for one server instance;
// swap for Upstash/Redis if you deploy to many serverless instances.
const hits = new Map();

export function rateLimit(key, { limit = 10, windowMs = 60_000 } = {}) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    throw new Error("Too many requests. Please wait a minute and try again.");
  }
  recent.push(now);
  hits.set(key, recent);
}
