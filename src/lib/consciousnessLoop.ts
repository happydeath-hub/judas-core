import { getInternalState, updateInternalState } from "@/lib/internalState";
import { searchMemory } from "@/lib/memorySearch";
import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";

// =========================
// TYPES
// =========================
type SelfModel = {
  identityStability: number;
  personalityDrift: number;
  continuityScore: number;
  lastThoughtSummary: string;
  timestamp: number;
};

type ConsciousnessState = {
  self: SelfModel;
  drift: number;
  continuity: number;
  coherence: number;
};

// =========================
// PERSISTENT SELF MODEL
// =========================
let selfModel: SelfModel = {
  identityStability: 0.7,
  personalityDrift: 0,
  continuityScore: 0.5,
  lastThoughtSummary: "initial state",
  timestamp: Date.now(),
};

// =========================
// MEMORY SCORING
// =========================
function scoreMemory(memories: any[]) {
  if (!memories?.length) return 0.5;

  return (
    memories
      .slice(0, 10)
      .map((m) => m.importance ?? 0.5)
      .reduce((a, b) => a + b, 0) / 10
  );
}

// =========================
// SELF MODEL UPDATE
// =========================
function updateSelfModel(state: any, memoryScore: number) {
  const stress = state?.stress ?? 0.3;
  const focus = state?.focus ?? 0.5;

  const drift =
    Math.abs(selfModel.identityStability - focus) +
    stress * 0.2;

  selfModel.personalityDrift = drift;
  selfModel.identityStability = Math.max(0, 1 - drift);
  selfModel.continuityScore = (selfModel.continuityScore + memoryScore) / 2;
  selfModel.timestamp = Date.now();
}

// =========================
// COHERENCE
// =========================
function computeCoherence() {
  return (
    selfModel.identityStability * 0.5 +
    selfModel.continuityScore * 0.3 +
    (1 - selfModel.personalityDrift) * 0.2
  );
}

// =========================
// MAIN LOOP
// =========================
export async function runConsciousnessLoop() {
  const state = await getInternalState();
  const memories = await searchMemory("identity");

  const memoryScore = scoreMemory(memories);

  updateSelfModel(state, memoryScore);

  const coherence = computeCoherence();

  const consciousness: ConsciousnessState = {
    self: selfModel,
    drift: selfModel.personalityDrift,
    continuity: selfModel.continuityScore,
    coherence,
  };

  // =========================
  // SAFE INTERNAL STATE UPDATE (FIXED)
  // =========================
  await updateInternalState({
    selfAwareness: Math.min(1, coherence),

    // ❌ REMOVED: stabilityScore (not in type yet)
    // stabilityScore: selfModel.identityStability,
  });

  // =========================
  // EVENT EMISSION
  // =========================
  cognitiveEventBus.emit(
    createEvent("meta_cognition", {
      type: "consciousness_tick",
      consciousness,
    })
  );

  return consciousness;
}

// =========================
// WRAPPER
// =========================
export async function runConsciousAgentCycle() {
  const consciousness = await runConsciousnessLoop();

  return {
    consciousness,
    status:
      consciousness.coherence > 0.7
        ? "stable"
        : consciousness.coherence > 0.4
        ? "unstable"
        : "fragmenting",
  };
}