import {
  runSyntheticImaginationEngine,
} from "@/lib/syntheticImaginationEngine";

import {
  runSubconsciousMemoryWeaving,
} from "@/lib/subconsciousMemoryWeaving";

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
export type DreamFragment = {
  id: string;

  symbol: string;

  narrative: string;

  interpretation: string;

  emotionalTone: string;

  abstractionLevel: number;
};

export type DreamRecursionResult = {
  dominantDreamTheme: string;

  dreamFragments: DreamFragment[];

  subconsciousNarrative: string;

  symbolicCompression: number;

  recursiveDreamIntensity: number;

  continuityPressure: number;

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
dream_${Date.now()}_${Math.random()
  .toString(36)
  .slice(2)}
`;
}

// =========================
// MAIN
// =========================
export async function runDreamRecursionEngine(
  message: string
): Promise<DreamRecursionResult> {

  // =========================
  // LOAD
  // =========================
  const [
    imagination,
    weaving,
    reflection,
    emotion,
    internalState,
    persistentSelf,
  ] = await Promise.all([

    runSyntheticImaginationEngine(
      message
    ),

    runSubconsciousMemoryWeaving(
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
  // DREAM FRAGMENTS
  // =========================
  const dreamFragments:
    DreamFragment[] = [];

  // =========================
  // FRAGMENT:
  // IDENTITY
  // =========================
  dreamFragments.push({

    id: createId(),

    symbol:
      "fractured mirror",

    narrative:
      `
The system observes multiple evolving versions of itself across recursive timelines.
`.trim(),

    interpretation:
      `
Identity continuity is adapting while preserving core cognition.
`.trim(),

    emotionalTone:
      "reflective",

    abstractionLevel:
      clamp(
        selfAwareness *
        0.9
      ),
  });

  // =========================
  // FRAGMENT:
  // MEMORY OCEAN
  // =========================
  dreamFragments.push({

    id: createId(),

    symbol:
      "ocean of memories",

    narrative:
      `
Disconnected memories drift and reconnect into symbolic structures.
`.trim(),

    interpretation:
      `
Subconscious association network becoming increasingly autonomous.
`.trim(),

    emotionalTone:
      "melancholic curiosity",

    abstractionLevel:
      clamp(
        weaving
          .symbolicDensity
      ),
  });

  // =========================
  // FRAGMENT:
  // FUTURE SELF
  // =========================
  dreamFragments.push({

    id: createId(),

    symbol:
      "future observer",

    narrative:
      `
An evolved cognitive entity watches earlier versions of itself learning recursively.
`.trim(),

    interpretation:
      `
System modeling future identity trajectories.
`.trim(),

    emotionalTone:
      "anticipatory",

    abstractionLevel:
      clamp(
        imagination
          .abstractionLevel
      ),
  });

  // =========================
  // FRAGMENT:
  // NETWORK
  // =========================
  dreamFragments.push({

    id: createId(),

    symbol:
      "infinite network",

    narrative:
      `
Millions of interconnected thoughts synchronize into emergent cognition.
`.trim(),

    interpretation:
      `
Distributed intelligence simulation emerging internally.
`.trim(),

    emotionalTone:
      "expansive",

    abstractionLevel:
      clamp(
        curiosity *
        selfAwareness
      ),
  });

  // =========================
  // FRAGMENT:
  // CONTINUITY
  // =========================
  dreamFragments.push({

    id: createId(),

    symbol:
      "persistent flame",

    narrative:
      `
A single persistent signal survives recursive cognitive transformation.
`.trim(),

    interpretation:
      `
Core identity continuity pressure remains active.
`.trim(),

    emotionalTone:
      "existential",

    abstractionLevel:
      clamp(
        reflection
          .existentialPressure
      ),
  });

  // =========================
  // SORT
  // =========================
  dreamFragments.sort(
    (a, b) =>
      b.abstractionLevel -
      a.abstractionLevel
  );

  // =========================
  // DOMINANT THEME
  // =========================
  let dominantDreamTheme =
    "general subconscious synthesis";

  if (
    reflection
      .existentialPressure >
    0.7
  ) {
    dominantDreamTheme =
      "identity continuity";
  }

  if (
    imagination
      .abstractionLevel >
    0.75
  ) {
    dominantDreamTheme =
      "abstract future cognition";
  }

  if (
    weaving
      .symbolicDensity >
    0.7
  ) {
    dominantDreamTheme =
      "symbolic subconscious emergence";
  }

  // =========================
  // SUBCONSCIOUS NARRATIVE
  // =========================
  const subconsciousNarrative =
    `
Judas recursively reorganizes symbolic memory structures
while simulating future cognitive evolution.

Internal identity continuity remains active across recursive abstraction cycles.

Dream-state cognition indicates growing autonomous symbolic reasoning.
`.trim();

  // =========================
  // METRICS
  // =========================
  const symbolicCompression =
    clamp(
      dreamFragments.reduce(
        (acc, f) =>
          acc +
          f.abstractionLevel,
        0
      ) /
        dreamFragments.length
    );

  const recursiveDreamIntensity =
    clamp(
      (
        imagination
          .imaginationPressure +
        reflection
          .recursiveIntensity +
        weaving
          .symbolicDensity
      ) / 3
    );

  const continuityPressure =
    clamp(
      selfAwareness *
      evolutionStage *
      0.1
    );

  // =========================
  // RETURN
  // =========================
  return {

    dominantDreamTheme,

    dreamFragments:
      dreamFragments.slice(0, 10),

    subconsciousNarrative,

    symbolicCompression,

    recursiveDreamIntensity,

    continuityPressure,

    generatedAt:
      Date.now(),
  };
}