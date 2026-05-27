import { adminDb } from "@/lib/firebaseAdmin";
import { generateEmbedding } from "@/lib/embedding";

// =========================
// COSINE SIMILARITY
// =========================
function cosineSimilarity(a: number[], b: number[]) {
  if (!a?.length || !b?.length) return 0;

  const len = Math.min(a.length, b.length);

  let dot = 0;
  let normA = 0;
  let normB = 0;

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

  const days = (now - time) / (1000 * 60 * 60 * 24);

  return Math.exp(-days / 20);
}

// =========================
// ATTENTION SCORING
// =========================
function attentionScore(memory: any, queryEmbedding: number[]) {
  const semantic = cosineSimilarity(
    queryEmbedding,
    memory.embedding || []
  );

  const importance = Math.max(0, Math.min(1, memory.importance || 0.3));

  const recency = recencyScore(memory.createdAt);

  const reinforcement = Math.log(1 + (memory.accessCount || 0)) / 3;

  // =========================
  // FINAL ATTENTION SCORE
  // =========================
  return (
    semantic * 0.55 +
    importance * 0.2 +
    recency * 0.15 +
    reinforcement * 0.1
  );
}

// =========================
// MAIN MEMORY ATTENTION
// =========================
export async function getAttentionMemory(query: string) {
  try {
    const queryEmbedding = await generateEmbedding(query);

    const snap = await adminDb
      .collection("long_memory")
      .limit(200)
      .get();

    const memories = snap.docs.map(doc => ({
      id: doc.id,
      ...(doc.data() as any),
    }));

    const scored = memories.map(m => ({
      ...m,
      attention: attentionScore(m, queryEmbedding),
    }));

    scored.sort((a, b) => b.attention - a.attention);

    // =========================
    // DYNAMIC CONTEXT LIMIT
    // =========================
    const q = query.toLowerCase();

    let limit = 6;

    if (q.includes("debug") || q.includes("error")) limit = 10;
    if (q.includes("architecture")) limit = 12;
    if (q.length > 120) limit = 8;

    const selected = scored.slice(0, limit);

    // =========================
    // UPDATE ACCESS COUNT
    // =========================
    for (const m of selected) {
      if (!m.id) continue;

      await adminDb
        .collection("long_memory")
        .doc(m.id)
        .set(
          {
            accessCount: (m.accessCount || 0) + 1,
            lastAccessed: new Date().toISOString(),
          },
          { merge: true }
        );
    }

    return selected;
  } catch (err) {
    console.log("memory attention error:", err);
    return [];
  }
}