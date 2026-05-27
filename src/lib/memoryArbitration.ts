import { generateEmbedding } from "@/lib/embedding";

type MemoryItem = {
  id?: string;
  memory_text: string;
  importance?: number;
  embedding?: number[];
  createdAt?: string;
  type?: string;
  score?: number;
};

// =========================
// INTERNAL TYPE (FIX FOR semantic FIELD)
// =========================
type ScoredMemory = MemoryItem & {
  semantic: number;
};

// =========================
// COSINE SIMILARITY
// =========================
function cosine(a: number[], b: number[]) {
  if (!a?.length || !b?.length) return 0;

  let dot = 0;
  let na = 0;
  let nb = 0;

  const len = Math.min(a.length, b.length);

  for (let i = 0; i < len; i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;

    dot += x * y;
    na += x * x;
    nb += y * y;
  }

  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom ? dot / denom : 0;
}

// =========================
// TYPE AFFINITY
// =========================
function typeAffinity(query: string, type?: string) {
  if (!type) return 0;

  const q = query.toLowerCase();

  if (type === "technical" && /code|bug|error|system|robot|esp32/.test(q)) {
    return 0.25;
  }

  if (type === "goal" && /goal|target|plan|build/.test(q)) {
    return 0.2;
  }

  if (type === "emotion" && /feel|sad|happy|angry/.test(q)) {
    return 0.2;
  }

  return 0.05;
}

// =========================
// RECENCY SCORE
// =========================
function recencyScore(createdAt?: string) {
  if (!createdAt) return 0.3;

  const diff =
    (Date.now() - new Date(createdAt).getTime()) /
    (1000 * 60 * 60 * 24);

  return Math.exp(-diff / 25);
}

// =========================
// MEMORY ARBITRATION CORE
// =========================
export async function arbitrateMemory(
  query: string,
  memories: MemoryItem[],
  queryEmbedding: number[]
): Promise<MemoryItem[]> {
  if (!memories?.length) return [];

  // =========================
  // STEP 1 - SEMANTIC SCORE
  // =========================
  const scored: ScoredMemory[] = memories.map((m) => ({
    ...m,
    semantic: cosine(queryEmbedding, m.embedding || []),
  }));

  // =========================
  // STEP 2 - FILTER LOW SIGNAL
  // =========================
  const filtered = scored.filter((m) => {
    const importance = m.importance ?? 0.3;
    return m.semantic > 0.15 || importance > 0.6;
  });

  // =========================
  // STEP 3 - CONFLICT RESOLUTION
  // =========================
  const resolved: ScoredMemory[] = [];

  for (const m of filtered) {
    const conflict = resolved.find((r) => {
      return (
        r.type === m.type &&
        Math.abs((r.importance || 0) - (m.importance || 0)) < 0.2 &&
        cosine(r.embedding || [], m.embedding || []) > 0.9
      );
    });

    if (!conflict) {
      resolved.push(m);
    } else {
      if ((m.importance || 0) > (conflict.importance || 0)) {
        const idx = resolved.indexOf(conflict);
        resolved[idx] = m;
      }
    }
  }

  // =========================
  // STEP 4 - FINAL SCORING
  // =========================
  const final = resolved.map((m) => {
    const importance = m.importance ?? 0.3;
    const recency = recencyScore(m.createdAt);
    const affinity = typeAffinity(query, m.type);

    const score =
      m.semantic * 0.55 +
      importance * 0.25 +
      recency * 0.15 +
      affinity * 0.05;

    return {
      ...m,
      score,
    };
  });

  // =========================
  // STEP 5 - SORT
  // =========================
  return final.sort((a, b) => (b.score || 0) - (a.score || 0));
}