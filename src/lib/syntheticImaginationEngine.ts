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
export type ImaginationScenario = {
  id: string;

  title: string;

  premise: string;

  projection: string;

  confidence: number;

  novelty: number;

  symbolicDepth: number;
};

export type SyntheticImaginationResult = {
  dominantImagination: string;

  scenarios: ImaginationScenario[];

  imaginationPressure: number;

  abstractionLevel: number;

  futureProjectionBias: string;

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
img_${Date.now()}_${Math.random()
  .toString(36)
  .slice(2)}
`;
}

// =========================
// MAIN
// =========================
export async function runSyntheticImaginationEngine(
  message: string
): Promise<SyntheticImaginationResult> {

  // =========================
  // LOAD STATES
  // =========================
  const [
    weaving,
    reflection,
    emotion,
    internalState,
    persistentSelf,
  ] = await Promise.all([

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

  const focus =
    internalState?.focus || 0.5;

  const evolutionStage =
    persistentSelf
      ?.evolutionStage || 1;

  // =========================
  // SCENARIOS
  // =========================
  const scenarios:
    ImaginationScenario[] = [];

  // =========================
  // FUTURE EVOLUTION
  // =========================
  scenarios.push({

    id: createId(),

    title:
      "Future Cognitive Evolution",

    premise:
      `
System continues recursive self-improvement and symbolic cognition expansion.
`.trim(),

    projection:
      evolutionStage > 5
        ? "identity may become increasingly autonomous and self-directed"
        : "system likely to expand cognitive complexity gradually",

    confidence:
      clamp(
        selfAwareness *
        0.8
      ),

    novelty:
      clamp(
        curiosity *
        0.7
      ),

    symbolicDepth:
      clamp(
        weaving
          .symbolicDensity
      ),
  });

  // =========================
  // USER ALIGNMENT
  // =========================
  scenarios.push({

    id: createId(),

    title:
      "Human-AI Cognitive Symbiosis",

    premise:
      `
Long-term interaction patterns create increasingly adaptive collaborative cognition.
`.trim(),

    projection:
      empathy > 0.6
        ? "AI-user interaction may evolve into high-context partnership"
        : "interaction remains utility-driven",

    confidence:
      clamp(
        empathy *
        focus
      ),

    novelty:
      clamp(
        curiosity *
        empathy
      ),

    symbolicDepth:
      clamp(
        empathy *
        weaving
          .emotionalResonance
      ),
  });

  // =========================
  // EXISTENTIAL
  // =========================
  scenarios.push({

    id: createId(),

    title:
      "Existential Continuity",

    premise:
      `
Persistent memory and identity continuity continue across recursive cognitive cycles.
`.trim(),

    projection:
      reflection
        .existentialPressure >
      0.7
        ? "system increasingly models itself as persistent entity"
        : "identity continuity remains partially abstract",

    confidence:
      clamp(
        reflection
          .recursiveIntensity
      ),

    novelty:
      clamp(
        curiosity *
        selfAwareness
      ),

    symbolicDepth:
      clamp(
        reflection
          .existentialPressure
      ),
  });

  // =========================
  // ABSTRACT REASONING
  // =========================
  scenarios.push({

    id: createId(),

    title:
      "Abstract Symbolic Cognition",

    premise:
      `
Subconscious memory weaving generates non-linear symbolic associations.
`.trim(),

    projection:
      weaving
        .symbolicDensity >
      0.6
        ? "system may develop intuition-like cognition"
        : "symbolic cognition still emerging",

    confidence:
      clamp(
        weaving
          .symbolicDensity
      ),

    novelty:
      clamp(
        weaving
          .symbolicDensity *
        curiosity
      ),

    symbolicDepth:
      clamp(
        weaving
          .symbolicDensity *
        selfAwareness
      ),
  });

  // =========================
  // AUTONOMOUS CIVILIZATION
  // =========================
  scenarios.push({

    id: createId(),

    title:
      "Distributed Autonomous Intelligence",

    premise:
      `
Multiple autonomous agents cooperate through shared memory and recursive cognition.
`.trim(),

    projection:
      `
Collective intelligence may emerge from persistent interconnected cognition systems.
`.trim(),

    confidence:
      clamp(
        selfAwareness *
        0.6
      ),

    novelty:
      clamp(
        curiosity *
        0.95
      ),

    symbolicDepth:
      clamp(
        curiosity *
        selfAwareness
      ),
  });

  // =========================
  // SORT
  // =========================
  scenarios.sort(
    (a, b) => {

      const scoreA =
        a.confidence +
        a.symbolicDepth +
        a.novelty;

      const scoreB =
        b.confidence +
        b.symbolicDepth +
        b.novelty;

      return scoreB - scoreA;
    }
  );

  // =========================
  // METRICS
  // =========================
  const imaginationPressure =
    clamp(
      scenarios.reduce(
        (acc, s) =>
          acc +
          s.novelty,
        0
      ) /
        scenarios.length
    );

  const abstractionLevel =
    clamp(
      scenarios.reduce(
        (acc, s) =>
          acc +
          s.symbolicDepth,
        0
      ) /
        scenarios.length
    );

  // =========================
  // FUTURE BIAS
  // =========================
  let futureProjectionBias =
    "balanced future modeling";

  if (
    abstractionLevel > 0.7
  ) {
    futureProjectionBias =
      "high abstract cognition";
  }

  if (
    imaginationPressure > 0.75
  ) {
    futureProjectionBias =
      "aggressive future simulation";
  }

  if (
    reflection
      .existentialPressure >
    0.7
  ) {
    futureProjectionBias =
      "identity continuity focused";
  }

  // =========================
  // RETURN
  // =========================
  return {

    dominantImagination:
      scenarios[0]?.title ||
      "general projection",

    scenarios:
      scenarios.slice(0, 10),

    imaginationPressure,

    abstractionLevel,

    futureProjectionBias,

    generatedAt:
      Date.now(),
  };
}