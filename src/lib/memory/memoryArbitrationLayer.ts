import { adminDb } from "@/lib/firebaseAdmin";

/**
 * =========================
 * MEMORY ARBITRATION LAYER
 * =========================
 * Standalone version (NO external types dependency)
 */

type MemoryItem = {
  id?: string;
  memory_text: string;
  importance?: number;
  embedding?: number[];
  createdAt?: string;
  type?: string;
  score?: number;
};

type ArbitrationResult = {
  accepted: MemoryItem[];
  rejected: MemoryItem[];
  compressedContext: string;
};

function similarityBoost(score: number) {
  return Math.pow(score, 1.2);
}

function conflictPenalty(a: MemoryItem, b: MemoryItem) {
  if (!a.type || !b.type) return 0;

  if (a.type === "emotion" && b.type === "technical") return 0.25;
  if (a.type === "goal" && b.type === "chat") return 0.1;

  return 0;
}

function isRedundant(a: MemoryItem, b: MemoryItem) {
  if (!a.memory_text || !b.memory_text) return false;

  const textA = a.memory_text.toLowerCase();
  const textB = b.memory_text.toLowerCase();

  if (textA === textB) return true;

  if (textA.includes(textB) || textB.includes(textA)) {
    return true;
  }

  return false;
}

function computeArbitrationScore(m: MemoryItem) {
  const semantic = m.score || 0;
  const importance = m.importance || 0.3;

  const recencyFactor = m.createdAt
    ? Math.max(
        0.1,
        1 -
          (Date.now() - new Date(m.createdAt).getTime()) /
            (1000 * 60 * 60 * 24 * 30)
      )
    : 0.3;

  return (
    similarityBoost(semantic) * 0.6 +
    importance * 0.25 +
    recencyFactor * 0.15
  );
}

export async function resolveMemoryArbitration(
  memories: MemoryItem[],
  queryEmbedding?: number[]
): Promise<ArbitrationResult> {
  try {
    if (!memories?.length) {
      return {
        accepted: [],
        rejected: [],
        compressedContext: "",
      };
    }

    // =========================
    // SCORE ALL MEMORIES
    // =========================
    const scored = memories.map((m) => ({
      ...m,
      arbitrationScore: computeArbitrationScore(m),
    }));

    // =========================
    // SORT
    // =========================
    scored.sort(
      (a, b) =>
        (b.arbitrationScore || 0) -
        (a.arbitrationScore || 0)
    );

    const accepted: MemoryItem[] = [];
    const rejected: MemoryItem[] = [];

    // =========================
    // ARBITRATION LOOP
    // =========================
    for (const mem of scored) {
      let conflict = false;

      for (const acc of accepted) {
        if (isRedundant(mem, acc)) {
          conflict = true;
          break;
        }

        const penalty = conflictPenalty(mem, acc);

        if (
          penalty > 0.2 &&
          (mem.arbitrationScore || 0) < 0.6
        ) {
          conflict = true;
          break;
        }
      }

      if (!conflict) {
        accepted.push(mem);
      } else {
        rejected.push(mem);
      }

      if (accepted.length >= 10) break;
    }

    // =========================
    // COMPRESS CONTEXT
    // =========================
    const compressedContext = accepted
      .map((m) => `[${m.type || "unknown"}] ${m.memory_text}`)
      .join("\n");

    return {
      accepted,
      rejected,
      compressedContext,
    };
  } catch (err) {
    console.log("memory arbitration error:", err);

    return {
      accepted: memories.slice(0, 5),
      rejected: [],
      compressedContext: memories
        .slice(0, 5)
        .map((m) => m.memory_text)
        .join("\n"),
    };
  }
}