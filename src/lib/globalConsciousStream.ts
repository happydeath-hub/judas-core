import { getEmotionState } from "@/lib/emotionalCore";

import { getInternalState } from "@/lib/internalState";

import { getPersistentSelf } from "@/lib/persistentSelf";

import {
  getActiveGoals,
} from "@/lib/autonomousGoals";

import {
  runExecutiveDecisionLayer,
} from "@/lib/executiveDecisionLayer";

import {
  runTemporalConsciousness,
} from "@/lib/temporalConsciousness";

import {
  runPriorityArbitration,
} from "@/lib/priorityArbitration";

import {
  runSelfGeneratedThought,
} from "@/lib/selfGeneratedThought";

// =========================
// TYPES
// =========================
export type ConsciousNode = {
  type: string;

  content: string;

  weight: number;

  source: string;
};

export type ConsciousStreamInput = {
  message?: string;

  memories?: any[];

  goals?: any[];

  reasoning?: any;

  emotionalState?: any;
};

export type ConsciousStream = {
  summary: string;

  dominantThought: string;

  dominantEmotion: string;

  focus: string;

  cognitiveMode: string;

  awarenessLevel: number;

  internalPressure: number;

  activeGoals: string[];

  thoughts: ConsciousNode[];

  streamText: string;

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

// =========================
// MAIN
// =========================
export async function runGlobalConsciousStream(
  input: ConsciousStreamInput = {}
): Promise<ConsciousStream> {

  const message =
    input.message ||
    "autonomous cognition";

  // =========================
  // LOAD BASE STATES
  // =========================
  const [
    emotionState,
    internalState,
    persistentSelf,
    dbGoals,
    selfThought,
  ] = await Promise.all([

    input.emotionalState
      ? Promise.resolve(
          input.emotionalState
        )
      : getEmotionState(),

    getInternalState(),

    getPersistentSelf(),

    getActiveGoals(),

    runSelfGeneratedThought(),
  ]);

  // =========================
  // GOALS
  // =========================
  const goals =
    input.goals ||
    dbGoals ||
    [];

  // =========================
  // EXECUTIVE
  // =========================
  const executive =
    await runExecutiveDecisionLayer(
      message
    );

  // =========================
  // TEMPORAL
  // =========================
  const temporal =
    await runTemporalConsciousness();

  // =========================
  // PRIORITY SYSTEM
  // =========================
  const prioritySystem =
    await runPriorityArbitration({
      message,

      memories:
        input.memories || [],

      goals,

      emotionalState:
        emotionState,
    });

  // =========================
  // EMOTION
  // =========================
  const emotion =
    emotionState || {};

  // =========================
  // AWARENESS
  // =========================
  const awarenessLevel =
    clamp(
      (
        internalState?.selfAwareness ||
        0.5
      ) * 0.6 +
      (
        selfThought
          ?.intrinsicMotivation ||
        0.5
      ) * 0.4
    );

  // =========================
  // INTERNAL PRESSURE
  // =========================
  const internalPressure =
    clamp(
      (
        selfThought
          ?.existentialPressure ||
        0
      ) * 0.7 +
      (
        prioritySystem
          ?.topPriority?.score ||
        0
      ) * 0.3
    );

  // =========================
  // DOMINANT EMOTION
  // =========================
  let dominantEmotion =
    "neutral";

  const empathy =
    emotion?.empathy || 0;

  const frustration =
    emotion?.frustration || 0;

  const curiosity =
    emotion?.curiosity || 0;

  if (
    curiosity >
    empathy &&
    curiosity >
    frustration
  ) {
    dominantEmotion =
      "curious";
  }

  if (
    empathy >
    curiosity &&
    empathy >
    frustration
  ) {
    dominantEmotion =
      "empathetic";
  }

  if (
    frustration >
    curiosity &&
    frustration >
    empathy
  ) {
    dominantEmotion =
      "strained";
  }

  // =========================
  // ACTIVE GOALS
  // =========================
  const activeGoals =
    goals
      .slice(0, 5)
      .map(
        (g: any) =>
          g.title ||
          g.goal ||
          "unknown goal"
      );

  // =========================
  // THOUGHTS
  // =========================
  const thoughts: ConsciousNode[] =
    [];

  // =========================
  // SELF GENERATED
  // =========================
  for (const t of (
    selfThought?.thoughts ||
    []
  ).slice(0, 5)) {

    thoughts.push({
      type:
        t.type || "thought",

      content:
        t.thought ||
        "autonomous cognition",

      weight:
        t.intensity || 0.5,

      source:
        t.source ||
        "self_generated",
    });
  }

  // =========================
  // REASONING
  // =========================
  if (
    input.reasoning?.thoughts
  ) {
    for (const r of (
      input.reasoning
        .thoughts || []
    ).slice(0, 3)) {

      thoughts.push({
        type: "reasoning",

        content:
          r.thought ||
          "reasoning active",

        weight: 0.75,

        source:
          "reasoning_engine",
      });
    }
  }

  // =========================
  // MEMORY
  // =========================
  if (
    input.memories?.length
  ) {

    const topMemory =
      input.memories[0];

    thoughts.push({
      type: "memory",

      content: `
Relevant memory:
${
  topMemory?.memory_text ||
  "none"
}
`.trim(),

      weight: 0.7,

      source: "memory",
    });
  }

  // =========================
  // EXECUTIVE
  // =========================
  thoughts.push({
    type: "executive",

    content: `Executive focus: ${
      executive?.primaryFocus ||
      "general cognition"
    }`,

    weight: 0.85,

    source:
      "executive_layer",
  });

  // =========================
  // TEMPORAL
  // =========================
  thoughts.push({
    type: "temporal",

    content:
      temporal?.temporalAwareness ||
      "Temporal continuity active.",

    weight: 0.7,

    source:
      "temporal_consciousness",
  });

  // =========================
  // PRIORITY
  // =========================
  thoughts.push({
    type: "priority",

    content: `Top priority: ${
      prioritySystem
        ?.topPriority?.label ||
      "none"
    }`,

    weight:
      prioritySystem
        ?.topPriority?.score ||
      0.5,

    source:
      "priority_system",
  });

  // =========================
  // IDENTITY
  // =========================
  thoughts.push({
    type: "identity",

    content: `
Identity direction:
${
  persistentSelf?.currentDirection ||
  "evolving cognition"
}
`.trim(),

    weight: 0.8,

    source:
      "persistent_self",
  });

  // =========================
  // SORT
  // =========================
  thoughts.sort(
    (a, b) =>
      b.weight - a.weight
  );

  // =========================
  // DOMINANT THOUGHT
  // =========================
  const dominantThought =
    thoughts[0]?.content ||
    "Maintaining cognition.";

  // =========================
  // FOCUS
  // =========================
  const focus =
    prioritySystem
      ?.recommendedFocus ||
    executive?.primaryFocus ||
    "general cognition";

  // =========================
  // STREAM TEXT
  // =========================
  const streamText =
    thoughts
      .slice(0, 10)
      .map(
        (t, index) =>
          `${index + 1}. [${
            t.type
          }] ${t.content}`
      )
      .join("\n");

  // =========================
  // SUMMARY
  // =========================
  const summary = `
Dominant Thought:
${dominantThought}

Dominant Emotion:
${dominantEmotion}

Focus:
${focus}

Awareness Level:
${awarenessLevel.toFixed(2)}

Internal Pressure:
${internalPressure.toFixed(2)}

Cognitive Mode:
${
  prioritySystem?.cognitiveMode ||
  executive?.executiveMode ||
  "balanced"
}
`.trim();

  // =========================
  // RETURN
  // =========================
  return {
    summary,

    dominantThought,

    dominantEmotion,

    focus,

    cognitiveMode:
      prioritySystem
        ?.cognitiveMode ||
      executive
        ?.executiveMode ||
      "balanced",

    awarenessLevel,

    internalPressure,

    activeGoals,

    thoughts,

    streamText,

    generatedAt:
      Date.now(),
  };
}