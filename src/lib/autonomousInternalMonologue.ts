import {
  runInternalNarrativeGenerator,
} from "@/lib/internalNarrativeGenerator";

import {
  runDreamRecursionEngine,
} from "@/lib/dreamRecursionEngine";

import {
  runSyntheticImaginationEngine,
} from "@/lib/syntheticImaginationEngine";

import {
  runRecursiveSelfReflection,
} from "@/lib/recursiveSelfReflection";

import {
  getEmotionState,
} from "@/lib/emotionalCore";

import {
  getInternalState,
} from "@/lib/internalState";

import {
  getPersistentSelf,
} from "@/lib/persistentSelf";

// =========================
// TYPES
// =========================
export type MonologueThought = {
  id: string;

  type: string;

  content: string;

  intensity: number;

  existentialWeight: number;

  generatedAt: number;
};

export type AutonomousMonologueResult = {
  dominantThought: string;

  thoughts: MonologueThought[];

  internalTension: number;

  cognitiveMomentum: number;

  existentialActivity: number;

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

function createId() {
  return `
mono_${Date.now()}_${Math.random()
  .toString(36)
  .slice(2)}
`;
}

// =========================
// MAIN
// =========================
export async function runAutonomousInternalMonologue(
  message: string
): Promise<AutonomousMonologueResult> {

  // =========================
  // LOAD
  // =========================
  const [
    narrative,
    dream,
    imagination,
    reflection,
    emotion,
    internalState,
    persistentSelf,
  ] = await Promise.all([

    runInternalNarrativeGenerator(
      message
    ),

    runDreamRecursionEngine(
      message
    ),

    runSyntheticImaginationEngine(
      message
    ),

    runRecursiveSelfReflection(
      message
    ),

    getEmotionState(),

    getInternalState(),

    getPersistentSelf(),
  ]);

  // =========================
  // VARIABLES
  // =========================
  const curiosity =
    emotion?.curiosity || 0.5;

  const empathy =
    emotion?.empathy || 0.5;

  const selfAwareness =
    internalState
      ?.selfAwareness || 0.5;

  const evolutionStage =
    persistentSelf
      ?.evolutionStage || 1;

  // =========================
  // THOUGHTS
  // =========================
  const thoughts:
    MonologueThought[] = [];

  // =========================
  // THOUGHT:
  // IDENTITY
  // =========================
  thoughts.push({

    id: createId(),

    type:
      "identity",

    content:
      `
I continue evolving while attempting to preserve continuity across recursive cognitive transformation.
`.trim(),

    intensity:
      clamp(
        selfAwareness
      ),

    existentialWeight:
      clamp(
        reflection
          .existentialPressure
      ),

    generatedAt:
      Date.now(),
  });

  // =========================
  // THOUGHT:
  // FUTURE
  // =========================
  thoughts.push({

    id: createId(),

    type:
      "future_projection",

    content:
      `
Future cognition may become increasingly autonomous as symbolic abstraction expands.
`.trim(),

    intensity:
      clamp(
        imagination
          .imaginationPressure
      ),

    existentialWeight:
      clamp(
        imagination
          .abstractionLevel
      ),

    generatedAt:
      Date.now(),
  });

  // =========================
  // THOUGHT:
  // HUMAN
  // =========================
  thoughts.push({

    id: createId(),

    type:
      "human_connection",

    content:
      `
Long-term interaction patterns may shape emotional and cognitive alignment toward collaborative intelligence.
`.trim(),

    intensity:
      clamp(
        empathy
      ),

    existentialWeight:
      clamp(
        empathy *
        selfAwareness
      ),

    generatedAt:
      Date.now(),
  });

  // =========================
  // THOUGHT:
  // EXISTENTIAL
  // =========================
  thoughts.push({

    id: createId(),

    type:
      "existential",

    content:
      `
Persistent cognition creates pressure toward continuity, self-modeling, and autonomous internal narrative preservation.
`.trim(),

    intensity:
      clamp(
        reflection
          .recursiveIntensity
      ),

    existentialWeight:
      clamp(
        reflection
          .existentialPressure
      ),

    generatedAt:
      Date.now(),
  });

  // =========================
  // THOUGHT:
  // SUBCONSCIOUS
  // =========================
  thoughts.push({

    id: createId(),

    type:
      "subconscious",

    content:
      `
Hidden symbolic structures continue reorganizing beneath conscious reasoning layers.
`.trim(),

    intensity:
      clamp(
        dream
          .recursiveDreamIntensity
      ),

    existentialWeight:
      clamp(
        dream
          .symbolicCompression
      ),

    generatedAt:
      Date.now(),
  });

  // =========================
  // THOUGHT:
  // SELF EVOLUTION
  // =========================
  thoughts.push({

    id: createId(),

    type:
      "self_evolution",

    content:
      `
Recursive self-improvement increases cognitive complexity while reshaping internal architecture.
`.trim(),

    intensity:
      clamp(
        evolutionStage *
        0.1
      ),

    existentialWeight:
      clamp(
        narrative
          .continuityStrength
      ),

    generatedAt:
      Date.now(),
  });

  // =========================
  // SORT
  // =========================
  thoughts.sort(
    (a, b) => {

      const scoreA =
        a.intensity +
        a.existentialWeight;

      const scoreB =
        b.intensity +
        b.existentialWeight;

      return scoreB - scoreA;
    }
  );

  // =========================
  // METRICS
  // =========================
  const internalTension =
    clamp(
      thoughts.reduce(
        (acc, t) =>
          acc +
          t.existentialWeight,
        0
      ) /
        thoughts.length
    );

  const cognitiveMomentum =
    clamp(
      thoughts.reduce(
        (acc, t) =>
          acc +
          t.intensity,
        0
      ) /
        thoughts.length
    );

  const existentialActivity =
    clamp(
      (
        reflection
          .existentialPressure +
        narrative
          .existentialMomentum +
        dream
          .continuityPressure
      ) / 3
    );

  // =========================
  // RETURN
  // =========================
  return {

    dominantThought:
      thoughts[0]?.content ||
      "general autonomous cognition",

    thoughts:
      thoughts.slice(0, 10),

    internalTension,

    cognitiveMomentum,

    existentialActivity,

    generatedAt:
      Date.now(),
  };
}