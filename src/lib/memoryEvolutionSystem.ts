import { searchMemory } from "@/lib/memorySearch";
import { adminDb } from "@/lib/firebaseAdmin";

// =========================
// TYPES
// =========================
export type MemoryScore = {
  id: string;
  relevance: number;
  emotionalWeight: number;
  utility: number;
  finalScore: number;
};

// =========================
// UTIL
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// SCORE MEMORY
// =========================
function scoreMemory(memory: any, query: string): MemoryScore {
  const text = memory?.memory_text ?? "";

  const relevance =
    clamp(text.toLowerCase().includes(query.toLowerCase()) ? 0.9 : 0.4);

  const emotionalWeight =
    clamp(memory?.emotionWeight ?? 0.5);

  const utility =
    clamp(memory?.importance ?? 0.5);

  const finalScore =
    (relevance * 0.4) +
    (emotionalWeight * 0.3) +
    (utility * 0.3);

  return {
    id: memory?.id ?? "",
    relevance,
    emotionalWeight,
    utility,
    finalScore,
  };
}

// =========================
// MEMORY EVOLUTION ENGINE
// =========================
export async function runMemoryEvolutionSystem(
  query: string
): Promise<any> {
  const memories = await searchMemory(query);

  const scored = memories.map((m: any) =>
    scoreMemory(m, query)
  );

  // =========================
  // SORT BY IMPORTANCE
  // =========================
  const sorted = scored.sort(
    (a: MemoryScore, b: MemoryScore) =>
      b.finalScore - a.finalScore
  );

  // =========================
  // DECAY LOW VALUE MEMORY
  // =========================
  for (const mem of sorted.slice(5)) {
    try {
      await adminDb
        .collection("memories")
        .doc(mem.id)
        .update({
          importance: clamp(
            (mem.utility ?? 0.5) * 0.8
          ),
        });
    } catch {}
  }

  // =========================
  // BOOST HIGH VALUE MEMORY
  // =========================
  for (const mem of sorted.slice(0, 3)) {
    try {
      await adminDb
        .collection("memories")
        .doc(mem.id)
        .update({
          importance: clamp(
            (mem.utility ?? 0.5) * 1.1
          ),
        });
    } catch {}
  }

  // =========================
  // MERGE SIMILAR MEMORY (SIMPLIFIED)
  // =========================
  const topCluster = sorted.slice(0, 3);

  const mergedSummary = topCluster
    .map((m) => m.id)
    .join(",");

  return {
    topMemories: sorted.slice(0, 5),
    updated: true,
    mergedCluster: mergedSummary,
  };
}