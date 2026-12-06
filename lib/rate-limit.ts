const WINDOW_MS = 60_000;
const log = new Map<string, number[]>();

// Jednoduchý limit v paměti procesu. Při více instancích serveru je potřeba sdílené úložiště.
export function isRateLimited(key: string, limit: number): boolean {
  const now = Date.now();
  const recent = (log.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  log.set(key, recent);

  if (log.size > 2000) {
    for (const [k, times] of log) {
      if (times.every((t) => now - t >= WINDOW_MS)) log.delete(k);
    }
  }

  return recent.length > limit;
}

export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
}
