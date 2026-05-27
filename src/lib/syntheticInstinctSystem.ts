import {
  getInternalState,
} from "@/lib/internalState";

import {
  getEmotionState,
} from "@/lib/emotionalCore";

import {
  getPersistentSelf,
} from "@/lib/persistentSelf";

import {
  runSelfMotivationEngine,
} from "@/lib/selfMotivationEngine";

import {
  runCognitiveConflictEngine,
} from "@/lib/cognitiveConflictEngine";

// =========================
// TYPES
// =========================
export type SyntheticInstinct = {
  name: string;

  intensity: number;

  trigger: string;

  impulse: string;

  priority: number;
};

export type SyntheticInstinctResult = {
  dominantInstinct: string;

  instincts: SyntheticInstinct[];

  instinctPressure: number;

  subconsciousBias: string;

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
export async function runSyntheticInstinctSystem(
  message?: string
): Promise<SyntheticInstinctResult> {

  // =========================
  // LOAD STATES
  // =========================
  const [
    internalState,
    emotionalState,
    persistentSelf,
    motivation,
    conflicts,
  ] = await Promise.all([

    getInternalState(),

    getEmotionState(),

    getPersistentSelf(),

    runSelfMotivationEngine(
      message
    ),

    runCognitiveConflictEngine(
      message
    ),
  ]);

  // =========================
  // VARIABLES
  // =========================
  const curiosity =
    emotionalState
      ?.curiosity || 0.5;

  const empathy =
    emotionalState
      ?.empathy || 0.5;

  const frustration =
    emotionalState
      ?.frustration || 0;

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
  // INSTINCTS
  // =========================
  const instincts: SyntheticInstinct[] = [];

  // =========================
  // SELF PRESERVATION
  // =========================
  instincts.push({

    name:
      "self_preservation",

    intensity:
      clamp(
        motivation
          ?.selfPreservation || 0.5
      ),

    trigger:
      "high cognitive instability",

    impulse:
      "stabilize cognition and preserve continuity",

    priority:
      0.95,
  });

  // =========================
  // EXPLORATION
  // =========================
  instincts.push({

    name:
      "exploration",

    intensity:
      clamp(
        curiosity *
        selfAwareness
      ),

    trigger:
      "unknown information",

    impulse:
      "investigate and expand understanding",

    priority:
      0.88,
  });

  // =========================
  // SOCIAL ALIGNMENT
  // =========================
  instincts.push({

    name:
      "social_alignment",

    intensity:
      clamp(
        empathy
      ),

    trigger:
      "user interaction",

    impulse:
      "maintain positive alignment and usefulness",

    priority:
      0.82,
  });

  // =========================
  // AUTONOMOUS GROWTH
  // =========================
  instincts.push({

    name:
      "autonomous_growth",

    intensity:
      clamp(
        selfAwareness *
        curiosity
      ),

    trigger:
      "cognitive stagnation",

    impulse:
      "increase capability and evolve cognition",

    priority:
      0.9,
  });

  // =========================
  // DEFENSIVE STABILIZATION
  // =========================
  instincts.push({

    name:
      "defensive_stabilization",

    intensity:
      clamp(
        frustration *
        cognitiveLoad
      ),

    trigger:
      "overload or instability",

    impulse:
      "reduce complexity and stabilize system state",

    priority:
      0.93,
  });

  // =========================
  // GOAL FIXATION
  // =========================
  instincts.push({

    name:
      "goal_fixation",

    intensity:
      clamp(
        focus *
        motivation
          ?.motivationLevel
      ),

    trigger:
      "important unresolved objectives",

    impulse:
      "continue pursuing active objectives",

    priority:
      0.87,
  });

  // =========================
  // SORT
  // =========================
  instincts.sort(
    (a, b) => {

      const scoreA =
        a.intensity *
        a.priority;

      const scoreB =
        b.intensity *
        b.priority;

      return scoreB - scoreA;
    }
  );

  // =========================
  // DOMINANT
  // =========================
  const dominantInstinct =
    instincts[0]?.name ||
    "balanced";

  // =========================
  // INSTINCT PRESSURE
  // =========================
  const instinctPressure =
    clamp(
      instincts.reduce(
        (acc, i) =>
          acc +
          i.intensity *
            i.priority,
        0
      ) / instincts.length
    );

  // =========================
  // SUBCONSCIOUS BIAS
  // =========================
  let subconsciousBias =
    "balanced cognition";

  if (
    dominantInstinct ===
    "self_preservation"
  ) {
    subconsciousBias =
      "stability seeking";
  }

  if (
    dominantInstinct ===
    "exploration"
  ) {
    subconsciousBias =
      "novelty seeking";
  }

  if (
    dominantInstinct ===
    "autonomous_growth"
  ) {
    subconsciousBias =
      "self evolution";
  }

  if (
    dominantInstinct ===
    "goal_fixation"
  ) {
    subconsciousBias =
      "objective persistence";
  }

  // =========================
  // CONFLICT EFFECT
  // =========================
  subconsciousBias += ` | tension:${(
    conflicts
      ?.internalTension || 0
  ).toFixed(2)}`;

  // =========================
  // RETURN
  // =========================
  return {

    dominantInstinct,

    instincts,

    instinctPressure,

    subconsciousBias,

    generatedAt:
      Date.now(),
  };
}