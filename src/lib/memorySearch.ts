import { adminDb } from "@/lib/firebaseAdmin";
import { generateEmbedding } from "@/lib/embedding";
import { arbitrateMemory } from "@/lib/memoryArbitration";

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
// COSINE (LIGHT PRE-FILTER)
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
// SEARCH MEMORY + ARBITRATION
// =========================
export async function searchMemory(query: string) {
  try {
    const embedding = await generateEmbedding(query);
    if (!embedding?.length) return [];

    const snapshot = await adminDb
      .collection("long_memory")
      .limit(200)
      .get();

    const raw: MemoryItem[] = snapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...(doc.data() as MemoryItem),
      }))
      .filter((m) => m.memory_text && Array.isArray(m.embedding));

    // STEP 1 — QUICK FILTER
    const pre = raw
      .map((m) => ({
        ...m,
        score: cosine(embedding, m.embedding || []),
      }))
      .sort((a, b) => (b.score || 0) - (a.score || 0))
      .slice(0, 100);

    // STEP 2 — ARBITRATION LAYER (CORE FIX)
    const final = await arbitrateMemory(query, pre, embedding);

    // STEP 3 — DYNAMIC LIMIT
    let limit = 6;

    const q = query.toLowerCase();

    if (q.includes("architecture")) limit = 10;
    if (q.includes("debug") || q.includes("error")) limit = 8;
    if (q.length > 120) limit = 10;

    return final.slice(0, limit);
  } catch (err) {
    console.log("memory search error:", err);
    return [];
  }
}