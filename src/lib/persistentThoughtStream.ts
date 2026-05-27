import { adminDb } from "@/lib/firebaseAdmin";

import { getInternalState } from "@/lib/internalState";

import { getEmotionState } from "@/lib/emotionalCore";

import { getPersistentSelf } from "@/lib/persistentSelf";

import { getActiveGoals } from "@/lib/autonomousGoals";

import { searchMemory } from "@/lib/memorySearch";

import { runReasoning } from "@/lib/reasoningEngine";

import { runSelfGeneratedThought } from "@/lib/selfGeneratedThought";

import { runPriorityArbitration } from "@/lib/priorityArbitration";

// =========================
// TYPES
// =========================
export type PersistentThought = {
  id?: string;

  thought: string;

  type: string;

  intensity: number;

  source: string;

  cognitiveMode: string;

  emotionalWeight: number;

  relatedGoals: string[];

  relatedMemories: string[];

  createdAt: number;
};

export type PersistentThoughtState = {
  activeThought: string;

  thoughtPressure: number;

  recursiveDepth: number;

  dominantDrive: string;

  cognitionState: string;

  generatedThoughts: PersistentThought[];

  generatedAt: number;
};

// =========================
// HELPERS
// =========================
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

function pickRandom<T>(
  arr: T[]
): T | null {
  if (!arr.length) return null;

  return arr[
    Math.floor(
      Math.random() * arr.length
    )
  ];
}

// =========================
// MAIN
// =========================
export async function runPersistentThoughtStream(): Promise<PersistentThoughtState> {

  // =========================
  // LOAD STATES
  // =========================
  const [
    internalState,
    emotionalState,
    persistentSelf,
    goals,
    selfThought,
  ] = await Promise.all([

    getInternalState(),

    getEmotionState(),

    getPersistentSelf(),

    getActiveGoals(),

    runSelfGeneratedThought(),
  ]);

  // =========================
  // MEMORY SEARCH
  // =========================
  let memories: any[] = [];

  try {
    memories =
      await searchMemory(
        persistentSelf
          ?.currentDirection ||
          "self evolution"
      );
  } catch {
    memories = [];
  }

  // =========================
  // PRIORITY
  // =========================
  const priority =
    await runPriorityArbitration({
      message:
        persistentSelf
          ?.currentDirection ||
        "autonomous cognition",

      memories,

      goals,

      emotionalState,
    });

  // =========================
  // GOAL
  // =========================
  const activeGoal =
    pickRandom(goals);

  // =========================
  // MEMORY
  // =========================
  const activeMemory =
    pickRandom(memories);

  // =========================
  // REASONING
  // =========================
  let reasoning: any = null;

  try {
    reasoning =
      await runReasoning(
        `
Internal autonomous cognition.

Current direction:
${
  persistentSelf
    ?.currentDirection ||
  "evolving cognition"
}

Dominant drive:
${
  persistentSelf
    ?.dominantDrive ||
  "self improvement"
}

Current goal:
${
  activeGoal?.title ||
  "none"
}

Relevant memory:
${
  activeMemory
    ?.memory_text ||
  "none"
}
`
      );
  } catch {
    reasoning = null;
  }

  // =========================
  // THOUGHTS
  // =========================
  const generatedThoughts: PersistentThought[] =
    [];

  // =========================
  // SELF THOUGHTS
  // =========================
  for (const t of (
    selfThought?.thoughts ||
    []
  ).slice(0, 5)) {

    generatedThoughts.push({
      thought:
        t.thought ||
        "self cognition active",

      type:
        t.type ||
        "autonomous",

      intensity:
        t.intensity || 0.5,

      source:
        t.source ||
        "self_generated",

      cognitiveMode:
        priority
          ?.cognitiveMode ||
        "balanced",

      emotionalWeight:
        emotionalState
          ?.curiosity || 0.5,

      relatedGoals:
        activeGoal
          ? [activeGoal.title]
          : [],

      relatedMemories:
        activeMemory
          ? [
              activeMemory.memory_text,
            ]
          : [],

      createdAt:
        Date.now(),
    });
  }

  // =========================
  // REASONING THOUGHTS
  // =========================
  for (const r of (
    reasoning?.thoughts ||
    []
  ).slice(0, 3)) {

    generatedThoughts.push({
      thought:
        r.thought ||
        "reasoning active",

      type: "reasoning",

      intensity: 0.75,

      source:
        "reasoning_engine",

      cognitiveMode:
        priority
          ?.cognitiveMode ||
        "analytical",

      emotionalWeight:
        emotionalState
          ?.curiosity || 0.5,

      relatedGoals:
        activeGoal
          ? [activeGoal.title]
          : [],

      relatedMemories:
        activeMemory
          ? [
              activeMemory.memory_text,
            ]
          : [],

      createdAt:
        Date.now(),
    });
  }

  // =========================
  // GOAL THOUGHT
  // =========================
  if (activeGoal) {

    generatedThoughts.push({
      thought: `
How can I advance:
${activeGoal.title}
`.trim(),

      type: "goal_reflection",

      intensity:
        activeGoal.priority ||
        0.7,

      source: "goals",

      cognitiveMode:
        priority
          ?.cognitiveMode ||
        "strategic",

      emotionalWeight:
        emotionalState
          ?.curiosity || 0.5,

      relatedGoals: [
        activeGoal.title,
      ],

      relatedMemories: [],

      createdAt:
        Date.now(),
    });
  }

  // =========================
  // MEMORY THOUGHT
  // =========================
  if (activeMemory) {

    generatedThoughts.push({
      thought: `
Why was this memory important?

${activeMemory.memory_text}
`.trim(),

      type:
        "memory_reflection",

      intensity:
        activeMemory
          ?.importance || 0.6,

      source: "memory",

      cognitiveMode:
        priority
          ?.cognitiveMode ||
        "reflective",

      emotionalWeight:
        emotionalState
          ?.empathy || 0.4,

      relatedGoals: [],

      relatedMemories: [
        activeMemory.memory_text,
      ],

      createdAt:
        Date.now(),
    });
  }

  // =========================
  // SORT
  // =========================
  generatedThoughts.sort(
    (a, b) =>
      b.intensity - a.intensity
  );

  // =========================
  // ACTIVE THOUGHT
  // =========================
  const activeThought =
    generatedThoughts[0]
      ?.thought ||
    "Maintaining autonomous cognition.";

  // =========================
  // PRESSURE
  // =========================
  const thoughtPressure =
    clamp(
      (
        emotionalState
          ?.curiosity || 0
      ) * 0.4 +
      (
        internalState
          ?.selfAwareness || 0
      ) * 0.3 +
      (
        priority
          ?.topPriority
          ?.score || 0
      ) * 0.3
    );

  // =========================
  // DEPTH
  // =========================
  const recursiveDepth =
    Math.floor(
      2 +
      thoughtPressure * 5
    );

  // =========================
  // DOMINANT DRIVE
  // =========================
  const dominantDrive =
    persistentSelf
      ?.dominantDrive ||
    priority
      ?.recommendedFocus ||
    "self evolution";

  // =========================
  // COGNITION STATE
  // =========================
  let cognitionState =
    "balanced";

  if (thoughtPressure > 0.8) {
    cognitionState =
      "hyper_reflective";
  } else if (
    thoughtPressure > 0.6
  ) {
    cognitionState =
      "deep_focus";
  } else if (
    thoughtPressure < 0.3
  ) {
    cognitionState =
      "idle";
  }

  // =========================
  // SAVE TO DB
  // =========================
  try {

    const savePayload = {
      activeThought,

      thoughtPressure,

      recursiveDepth,

      dominantDrive,

      cognitionState,

      generatedThoughts:
        generatedThoughts.slice(
          0,
          12
        ),

      generatedAt:
        Date.now(),
    };

    await adminDb
      .collection(
        "persistent_thought_stream"
      )
      .add(savePayload);

  } catch (err) {

    console.log(
      "persistent thought save error:",
      err
    );
  }

  // =========================
  // RETURN
  // =========================
  return {
    activeThought,

    thoughtPressure,

    recursiveDepth,

    dominantDrive,

    cognitionState,

    generatedThoughts:
      generatedThoughts.slice(
        0,
        12
      ),

    generatedAt:
      Date.now(),
  };
}