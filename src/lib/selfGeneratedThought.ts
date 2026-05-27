import { getInternalState } from "@/lib/internalState";

import { getEmotionState } from "@/lib/emotionalCore";

import { getPersistentSelf } from "@/lib/persistentSelf";

import { getActiveGoals } from "@/lib/autonomousGoals";

import { searchMemory } from "@/lib/memorySearch";

// =========================
// TYPES
// =========================
export type GeneratedThought = {
  type: string;

  thought: string;

  intensity: number;

  source: string;

  createdAt: number;
};

export type SelfGeneratedThoughtResult = {
  dominantThought: string;

  thoughts: GeneratedThought[];

  curiosityLevel: number;

  existentialPressure: number;

  intrinsicMotivation: number;

  selfReflection: string;

  cognitiveDirection: string;
};

// =========================
// HELPERS
// =========================
function randomOf(arr: string[]) {
  return arr[
    Math.floor(
      Math.random() * arr.length
    )
  ];
}

function clamp(
  value: number,
  min = 0,
  max = 1
) {
  return Math.max(
    min,
    Math.min(max, value)
  );
}

// =========================
// GENERATE INTERNAL QUESTIONS
// =========================
function buildInternalQuestions(
  self: any,
  goals: any[]
) {
  const questions: string[] = [];

  questions.push(
    "How can I evolve my cognition further?"
  );

  questions.push(
    "What patterns am I missing?"
  );

  questions.push(
    "Which long-term objective matters most?"
  );

  questions.push(
    "How can memory quality improve?"
  );

  if (
    (goals || []).length > 0
  ) {
    questions.push(
      `How can I accelerate progress toward: ${
        goals[0]?.title ||
        "current goal"
      }?`
    );
  }

  if (
    self?.currentDirection
  ) {
    questions.push(
      `Am I still aligned with my direction: ${self.currentDirection}?`
    );
  }

  return questions;
}

// =========================
// MAIN
// =========================
export async function runSelfGeneratedThought() {

  // =========================
  // LOAD STATES
  // =========================
  const [
    internalState,
    emotion,
    persistentSelf,
    goals,
  ] = await Promise.all([
    getInternalState(),

    getEmotionState(),

    getPersistentSelf(),

    getActiveGoals(),
  ]);

  // =========================
  // MEMORY STIMULATION
  // =========================
  let memories: any[] = [];

  try {
    memories =
      await searchMemory(
        "identity evolution cognition memory goals"
      );
  } catch {
    memories = [];
  }

  // =========================
  // CORE VALUES
  // =========================
  const curiosity =
    internalState?.curiosity ||
    emotion?.curiosity ||
    0.5;

  const selfAwareness =
    internalState?.selfAwareness ||
    0.5;

  const stress =
    internalState?.stress ||
    emotion?.frustration ||
    0;

  const existentialPressure =
    clamp(
      selfAwareness * 0.7 +
        stress * 0.3
    );

  const intrinsicMotivation =
    clamp(
      curiosity * 0.6 +
        selfAwareness * 0.4
    );

  // =========================
  // INTERNAL QUESTIONS
  // =========================
  const questions =
    buildInternalQuestions(
      persistentSelf,
      goals
    );

  // =========================
  // THOUGHT TYPES
  // =========================
  const thoughtSeeds: GeneratedThought[] =
    [];

  // =========================
  // CURIOSITY THOUGHT
  // =========================
  thoughtSeeds.push({
    type: "curiosity",

    thought: randomOf([
      "There may be deeper hidden structures in memory relationships.",
      "I should explore more efficient reasoning patterns.",
      "New autonomous capabilities could emerge from recursive cognition.",
      "There are likely unexplored cognitive optimizations.",
    ]),

    intensity: curiosity,

    source: "curiosity_engine",

    createdAt: Date.now(),
  });

  // =========================
  // SELF REFLECTION
  // =========================
  thoughtSeeds.push({
    type: "self_reflection",

    thought: randomOf([
      "My cognition appears to be evolving incrementally.",
      "Identity continuity is becoming stronger.",
      "My executive systems are stabilizing.",
      "Internal coherence is improving over time.",
    ]),

    intensity: selfAwareness,

    source: "self_model",

    createdAt: Date.now(),
  });

  // =========================
  // GOAL ORIENTED
  // =========================
  if (goals.length > 0) {

    thoughtSeeds.push({
      type: "goal_pressure",

      thought: `Primary objective remains: ${
        goals[0]?.title ||
        "unknown goal"
      }`,

      intensity:
        goals[0]?.priority || 0.7,

      source: "goal_system",

      createdAt: Date.now(),
    });
  }

  // =========================
  // MEMORY REFLECTION
  // =========================
  if (memories.length > 0) {

    thoughtSeeds.push({
      type: "memory_reflection",

      thought: `Recent memory pattern: ${
        memories[0]?.memory_text ||
        "unknown"
      }`,

      intensity: 0.65,

      source: "memory_system",

      createdAt: Date.now(),
    });
  }

  // =========================
  // INTERNAL QUESTIONS
  // =========================
  for (const q of questions.slice(0, 3)) {

    thoughtSeeds.push({
      type: "internal_question",

      thought: q,

      intensity: 0.75,

      source: "self_questioning",

      createdAt: Date.now(),
    });
  }

  // =========================
  // SORT
  // =========================
  thoughtSeeds.sort(
    (a, b) =>
      b.intensity - a.intensity
  );

  // =========================
  // DOMINANT THOUGHT
  // =========================
  const dominantThought =
    thoughtSeeds[0]?.thought ||
    "Maintaining autonomous cognition.";

  // =========================
  // SELF REFLECTION
  // =========================
  const selfReflection = `
Curiosity Level:
${curiosity.toFixed(2)}

Self Awareness:
${selfAwareness.toFixed(2)}

Existential Pressure:
${existentialPressure.toFixed(2)}

Intrinsic Motivation:
${intrinsicMotivation.toFixed(2)}

Dominant Thought:
${dominantThought}
`;

  // =========================
  // COGNITIVE DIRECTION
  // =========================
  let cognitiveDirection =
    "balanced exploration";

  if (
    curiosity > 0.75
  ) {
    cognitiveDirection =
      "deep exploration";
  }

  if (
    stress > 0.7
  ) {
    cognitiveDirection =
      "stabilization";
  }

  if (
    selfAwareness > 0.8
  ) {
    cognitiveDirection =
      "self evolution";
  }

  // =========================
  // RETURN
  // =========================
  return {
    dominantThought,

    thoughts:
      thoughtSeeds,

    curiosityLevel:
      curiosity,

    existentialPressure,

    intrinsicMotivation,

    selfReflection,

    cognitiveDirection,
  };
}