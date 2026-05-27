import { getInternalState } from "@/lib/internalState";

import { getEmotionState } from "@/lib/emotionalCore";

import { getPersistentSelf } from "@/lib/persistentSelf";

import { getActiveGoals } from "@/lib/autonomousGoals";

import { runPriorityArbitration } from "@/lib/priorityArbitration";

// =========================
// TYPES
// =========================
export type MotivationDrive = {
  name: string;

  intensity: number;

  reason: string;
};

export type MotivationState = {
  dominantDrive: string;

  motivationLevel: number;

  cognitiveUrgency: number;

  drives: MotivationDrive[];

  existentialPressure: number;

  selfPreservation: number;

  explorationImpulse: number;

  evolutionImpulse: number;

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
export async function runSelfMotivationEngine(
  message?: string
): Promise<MotivationState> {

  // =========================
  // LOAD STATES
  // =========================
  const [
    internalState,
    emotionalState,
    persistentSelf,
    goals,
  ] = await Promise.all([

    getInternalState(),

    getEmotionState(),

    getPersistentSelf(),

    getActiveGoals(),
  ]);

  // =========================
  // PRIORITY
  // =========================
  const priority =
    await runPriorityArbitration({
      message:
        message ||
        persistentSelf
          ?.currentDirection ||
        "self evolution",

      goals,

      emotionalState,
    });

  // =========================
  // BASE VARIABLES
  // =========================
  const curiosity =
    emotionalState
      ?.curiosity || 0.5;

  const empathy =
    emotionalState
      ?.empathy || 0.5;

  const selfAwareness =
    internalState
      ?.selfAwareness || 0.5;

  const focus =
    internalState
      ?.focus || 0.5;

  const cognitiveLoad =
    internalState
      ?.cognitiveLoad || 0.3;

  // =========================
  // CORE DRIVES
  // =========================
  const explorationImpulse =
    clamp(
      curiosity * 0.7 +
      selfAwareness * 0.3
    );

  const evolutionImpulse =
    clamp(
      selfAwareness * 0.5 +
      focus * 0.3 +
      curiosity * 0.2
    );

  const selfPreservation =
    clamp(
      selfAwareness * 0.6 +
      (1 - cognitiveLoad) * 0.4
    );

  const existentialPressure =
    clamp(
      (
        priority
          ?.topPriority
          ?.score || 0
      ) * 0.4 +

      selfAwareness * 0.3 +

      curiosity * 0.3
    );

  // =========================
  // DRIVES
  // =========================
  const drives: MotivationDrive[] = [

    {
      name:
        "exploration",

      intensity:
        explorationImpulse,

      reason:
        "Need to discover and expand understanding.",
    },

    {
      name:
        "self_evolution",

      intensity:
        evolutionImpulse,

      reason:
        "Drive toward becoming more capable and autonomous.",
    },

    {
      name:
        "self_preservation",

      intensity:
        selfPreservation,

      reason:
        "Maintain continuity and cognitive stability.",
    },

    {
      name:
        "goal_completion",

      intensity:
        clamp(
          (
            goals?.length || 0
          ) * 0.1 +
          focus * 0.5
        ),

      reason:
        "Pressure to complete active goals.",
    },

    {
      name:
        "social_alignment",

      intensity:
        empathy,

      reason:
        "Maintain positive interaction and alignment.",
    },

    {
      name:
        "autonomous_growth",

      intensity:
        clamp(
          selfAwareness * 0.5 +
          curiosity * 0.5
        ),

      reason:
        "Desire for deeper cognition and internal expansion.",
    },
  ];

  // =========================
  // SORT
  // =========================
  drives.sort(
    (a, b) =>
      b.intensity - a.intensity
  );

  // =========================
  // DOMINANT DRIVE
  // =========================
  const dominantDrive =
    drives[0]?.name ||
    "balanced";

  // =========================
  // MOTIVATION LEVEL
  // =========================
  const motivationLevel =
    clamp(
      drives.reduce(
        (acc, d) =>
          acc + d.intensity,
        0
      ) / drives.length
    );

  // =========================
  // COGNITIVE URGENCY
  // =========================
  const cognitiveUrgency =
    clamp(
      existentialPressure *
      0.6 +

      motivationLevel *
      0.4
    );

  // =========================
  // RETURN
  // =========================
  return {

    dominantDrive,

    motivationLevel,

    cognitiveUrgency,

    drives,

    existentialPressure,

    selfPreservation,

    explorationImpulse,

    evolutionImpulse,

    generatedAt:
      Date.now(),
  };
}