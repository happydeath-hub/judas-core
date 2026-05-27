import { getInternalState, updateInternalState } from "./internalState";

// =========================
// TYPES
// =========================
export type MemoryItem = {
  id: string;

  content: string;

  emotionalWeight: number;

  cognitiveImpact: number;

  createdAt: number;

  tags?: string[];
};

export type WeightedMemory = MemoryItem & {
  gravity: number;
};

export type MemoryGravityResult = {
  weightedMemories: WeightedMemory[];

  dominantMemory: WeightedMemory | null;

  totalGravity: number;

  memoryInfluenceIndex: number;
};

// =========================
// HELPERS
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

function timeDecay(createdAt: number) {
  const ageHours =
    (Date.now() - createdAt) / (1000 * 60 * 60);

  // decay exponential sederhana
  return Math.exp(-ageHours / 48);
}

function identityRelevance(content: string) {
  const keywords = [
    "judas",
    "identity",
    "memory",
    "self",
    "goal",
    "emotion",
  ];

  const match = keywords.filter((k) =>
    content.toLowerCase().includes(k)
  ).length;

  return clamp(match / keywords.length);
}

// =========================
// CORE ENGINE
// =========================
export function runMemoryGravitySystem(
  memories: MemoryItem[]
): MemoryGravityResult {

  if (!memories.length) {
    return {
      weightedMemories: [],
      dominantMemory: null,
      totalGravity: 0,
      memoryInfluenceIndex: 0,
    };
  }

  // =========================
  // WEIGHT CALCULATION
  // =========================
  const weightedMemories: WeightedMemory[] =
    memories.map((m) => {
      const decay = timeDecay(m.createdAt);
      const relevance = identityRelevance(m.content);

      const gravity =
        clamp(
          (m.emotionalWeight * 0.4) +
          (m.cognitiveImpact * 0.4) +
          (decay * 0.1) +
          (relevance * 0.1)
        );

      return {
        ...m,
        gravity,
      };
    });

  // =========================
  // DOMINANT MEMORY
  // =========================
  const dominantMemory =
    weightedMemories.reduce((a, b) =>
      a.gravity > b.gravity ? a : b
    );

  // =========================
  // TOTAL GRAVITY
  // =========================
  const totalGravity =
    weightedMemories.reduce(
      (acc, m) => acc + m.gravity,
      0
    );

  // =========================
  // MEMORY INFLUENCE INDEX
  // =========================
  const memoryInfluenceIndex =
    clamp(totalGravity / memories.length);

  return {
    weightedMemories,
    dominantMemory,
    totalGravity,
    memoryInfluenceIndex,
  };
}