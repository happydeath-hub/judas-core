export function normalizeImportance(value: any): number {
  const n = Number(value);

  if (isNaN(n)) return 0.3;
  if (n < 0) return 0;
  if (n > 1) return 1;

  return n;
}

/**
 * Safe timestamp parser (ISO string → ms)
 */
export function parseTimestamp(ts: any): number {
  if (!ts) return Date.now();

  const t = new Date(ts).getTime();

  if (isNaN(t)) return Date.now();

  return t;
}