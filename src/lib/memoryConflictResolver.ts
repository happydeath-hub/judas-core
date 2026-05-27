import { adminDb } from "@/lib/firebaseAdmin";

type MemoryItem = {
  id: string;
  memory_text: string;
  embedding?: number[];
  importance?: number;
  type?: string;
  createdAt?: string;
};

type ConflictResult = {
  accepted: MemoryItem[];
  rejected: MemoryItem[];
  merged: MemoryItem[];
};

// =========================
// COSINE SIMILARITY
// =========================
function cosineSimilarity(a: number[], b: number[]) {
  if (!a?.length || !b?.length) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;

  const len = Math.min(a.length, b.length);

  for (let i = 0; i < len; i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;

    dot += x * y;
    normA += x * x;
    normB += y * y;
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);

  if (!denom) return 0;

  return dot / denom;
}

// =========================
// RECENCY SCORE
// =========================
function recencyScore(createdAt?: string) {
  if (!createdAt) return 0.3;

  const now = Date.now();
  const time = new Date(createdAt).getTime();

  if (isNaN(time)) return 0.3;

  const diffDays = (now - time) / (1000 * 60 * 60 * 24);

  return Math.exp(-diffDays / 30); // decay 30 hari
}

// =========================
// NORMALIZE IMPORTANCE
// =========================
function normalizeImportance(v?: number) {
  if (typeof v !== "number") return 0.3;
  return Math.max(0, Math.min(1, v));
}

// =========================
// MEMORY SCORE ENGINE
// =========================
function computeMemoryScore(
  memory: MemoryItem,
  queryEmbedding?: number[]
) {
  const semantic = queryEmbedding && memory.embedding
    ? cosineSimilarity(queryEmbedding, memory.embedding)
    : 0.2;

  const importance = normalizeImportance(memory.importance);
  const recency = recencyScore(memory.createdAt);

  const typeBoost =
    memory.type === "technical" ? 0.15 :
    memory.type === "goal" ? 0.1 :
    memory.type === "emotion" ? 0.1 :
    0.05;

  return semantic * 0.6 +
    importance * 0.2 +
    recency * 0.15 +
    typeBoost * 0.05;
}

// =========================
// CONFLICT DETECTION
// =========================
function isConflict(a: MemoryItem, b: MemoryItem) {
  const textA = a.memory_text.toLowerCase();
  const textB = b.memory_text.toLowerCase();

  // simple contradiction detection
  const contradictionPairs = [
    ["like", "hate"],
    ["always", "never"],
    ["can", "cannot"],
    ["yes", "no"]
  ];

  return contradictionPairs.some(([x, y]) =>
    (textA.includes(x) && textB.includes(y)) ||
    (textA.includes(y) && textB.includes(x))
  );
}

// =========================
// MAIN RESOLVER
// =========================
export async function resolveMemoryConflicts(
  memories: MemoryItem[],
  queryEmbedding?: number[]
): Promise<ConflictResult> {

  const scored = memories.map(m => ({
    ...m,
    score: computeMemoryScore(m, queryEmbedding)
  }));

  const accepted: MemoryItem[] = [];
  const rejected: MemoryItem[] = [];
  const merged: MemoryItem[] = [];

  const used = new Set<string>();

  for (let i = 0; i < scored.length; i++) {
    const a = scored[i];
    if (!a || used.has(a.id)) continue;

    let best = a;
    let group = [a];

    for (let j = i + 1; j < scored.length; j++) {
      const b = scored[j];
      if (!b || used.has(b.id)) continue;

      const similarity = cosineSimilarity(
        a.embedding || [],
        b.embedding || []
      );

      // conflict detection
      if (isConflict(a, b) && similarity > 0.7) {
        // pick higher score
        best = a.score >= b.score ? a : b;
        rejected.push(a.score >= b.score ? b : a);
        used.add(b.id);
      }

      // merge similar memories
      else if (similarity > 0.85) {
        group.push(b);
        used.add(b.id);
      }
    }

    used.add(a.id);

    // merge group logic
    if (group.length > 1) {
      merged.push({
        ...best,
        memory_text: group.map(g => g.memory_text).join(" | "),
        importance: Math.max(...group.map(g => g.importance || 0.3))
      });
    } else {
      accepted.push(best);
    }
  }

  // final sort
  accepted.sort((a, b) => (b.importance || 0) - (a.importance || 0));

  return {
    accepted,
    rejected,
    merged
  };
}