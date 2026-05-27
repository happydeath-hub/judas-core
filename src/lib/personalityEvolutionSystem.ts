import { searchMemory } from "@/lib/memorySearch";
import { getInternalState, updateInternalState } from "@/lib/internalState";
import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";

// =========================
// PERSONALITY VECTOR
// =========================
type PersonalityVector = {
  logic: number;        // rasionalitas
  empathy: number;      // empati
  curiosity: number;    // eksplorasi
  stability: number;    // konsistensi
  creativity: number;   // divergensi ide
};

// =========================
// INITIAL STATE
// =========================
let personality: PersonalityVector = {
  logic: 0.6,
  empathy: 0.5,
  curiosity: 0.6,
  stability: 0.7,
  creativity: 0.5,
};

// =========================
// CLAMP
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// MEMORY IMPACT SCORING
// =========================
function computeMemoryImpact(memories: any[]) {
  if (!memories?.length) return 0.5;

  const avgImportance =
    memories
      .slice(0, 10)
      .map((m) => m.importance ?? 0.5)
      .reduce((a, b) => a + b, 0) /
    Math.min(memories.length, 10);

  return avgImportance;
}

// =========================
// EMOTION IMPACT
// =========================
function getEmotionImpact(state: any) {
  return {
    stress: state?.stress ?? 0.3,
    focus: state?.focus ?? 0.5,
    awareness: state?.selfAwareness ?? 0.5,
  };
}

// =========================
// EVOLUTION ENGINE
// =========================
function evolvePersonality(memoryImpact: number, emotion: any) {
  const stress = emotion.stress;
  const focus = emotion.focus;

  // 🧠 stress → lebih stabil tapi kurang kreatif
  personality.stability += stress * 0.02;
  personality.creativity -= stress * 0.015;

  // 🔥 focus → lebih logic
  personality.logic += focus * 0.02;

  // 🧠 memory impact → curiosity boost
  personality.curiosity += memoryImpact * 0.03;

  // ❤️ awareness → empathy naik
  personality.empathy += emotion.awareness * 0.015;

  // normalize
  personality.logic = clamp(personality.logic);
  personality.empathy = clamp(personality.empathy);
  personality.curiosity = clamp(personality.curiosity);
  personality.stability = clamp(personality.stability);
  personality.creativity = clamp(personality.creativity);
}

// =========================
// BEHAVIOR OUTPUT STYLE
// =========================
function deriveBehaviorProfile() {
  if (personality.stability > 0.75) return "calm_structured";
  if (personality.creativity > 0.7) return "explorative_creative";
  if (personality.logic > 0.75) return "strict_reasoning";
  if (personality.empathy > 0.7) return "empathetic_supportive";

  return "balanced";
}

// =========================
// MAIN SYSTEM
// =========================
export async function runPersonalityEvolutionSystem(message: string) {
  const [memories, state] = await Promise.all([
    searchMemory(message),
    getInternalState(),
  ]);

  const memoryImpact = computeMemoryImpact(memories);
  const emotion = getEmotionImpact(state);

  evolvePersonality(memoryImpact, emotion);

  const behaviorProfile = deriveBehaviorProfile();

  // =========================
  // FEEDBACK TO SYSTEM STATE
  // =========================
  await updateInternalState({
    focus: Math.min(1, (state.focus ?? 0.5) + personality.logic * 0.01),
    selfAwareness: Math.min(
      1,
      (state.selfAwareness ?? 0.5) + personality.empathy * 0.005
    ),
  });

  // =========================
  // EVENT
  // =========================
  cognitiveEventBus.emit(
    createEvent("meta_cognition", {
      type: "personality_evolution",
      personality,
      behaviorProfile,
    })
  );

  return {
    personality,
    behaviorProfile,
  };
}

// =========================
// EXPORT SNAPSHOT
// =========================
export function getPersonalitySnapshot() {
  return personality;
}