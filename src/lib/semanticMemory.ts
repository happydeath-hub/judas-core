type MemoryItem = {
  memory_text: string;
  type?: string;
  importance?: number;
  timestamp?: string;
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/g)
    .filter(Boolean);
}

function similarity(a: string, b: string): number {
  const aTokens = new Set(tokenize(a));
  const bTokens = new Set(tokenize(b));

  const intersection = [...aTokens].filter((x) => bTokens.has(x)).length;

  const union = new Set([...aTokens, ...bTokens]).size;

  return union === 0 ? 0 : intersection / union;
}

function recencyScore(timestamp?: string): number {
  if (!timestamp) return 0.5;

  const age = Date.now() - new Date(timestamp).getTime();

  const day = 1000 * 60 * 60 * 24;

  // makin baru = makin tinggi
  return Math.max(0, 1 - age / (7 * day));
}

export function rankSemanticMemory(
  query: string,
  memories: MemoryItem[]
) {
  return memories
    .map((m) => {
      const relevance = similarity(query, m.memory_text || "");

      const importance = m.importance || 0.3;

      const recency = recencyScore(m.timestamp);

      // =========================
      // FINAL SCORE WEIGHT
      // =========================
      const score =
        relevance * 0.5 +
        importance * 0.3 +
        recency * 0.2;

      return {
        ...m,
        score,
      };
    })
    .sort((a, b) => b.score - a.score);
}