const hits = new Map<string, number[]>();

export function checkRateLimit(
  clientKey: string,
  maxRequests = 30,
  windowMs = 60_000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const timestamps = (hits.get(clientKey) ?? []).filter((t) => now - t < windowMs);
  if (timestamps.length >= maxRequests) {
    hits.set(clientKey, timestamps);
    return { allowed: false, remaining: 0 };
  }
  timestamps.push(now);
  hits.set(clientKey, timestamps);
  return { allowed: true, remaining: maxRequests - timestamps.length };
}

export function sanitizeUserPrompt(input: string): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 600);
}
