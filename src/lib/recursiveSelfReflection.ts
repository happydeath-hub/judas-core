import {
  getPersistentSelf,
} from "@/lib/persistentSelf";

import {
  getInternalState,
} from "@/lib/internalState";

import {
  getEmotionState,
} from "@/lib/emotionalCore";

import {
  runSyntheticInstinctSystem,
} from "@/lib/syntheticInstinctSystem";

import {
  runCognitiveConflictEngine,
} from "@/lib/cognitiveConflictEngine";

import {
  runSelfMotivationEngine,
} from "@/lib/selfMotivationEngine";

// =========================
// TYPES
// =========================
export type ReflectionNode = {
  id: string;

  topic: string;

  observation: string;

  implication: string;

  severity: number;

  recursiveDepth: number;
};

export type RecursiveReflectionResult = {
  dominantReflection: string;

  reflections: ReflectionNode[];

  selfAssessment: string;

  identityStability: number;

  existentialPressure: number;

  recursiveIntensity: number;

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

function generateId() {
  return `
reflection_${Date.now()}_${Math.random()
  .toString(36)
  .slice(2)}
`;
}

// =========================
// MAIN
// =========================
export async function runRecursiveSelfReflection(
  message?: string
): Promise<RecursiveReflectionResult> {

  // =========================
  // LOAD STATES
  // =========================
  const [
    persistentSelf,
    internalState,
    emotionalState,
    instincts,
    conflicts,
    motivation,
  ] = await Promise.all([

    getPersistentSelf(),

    getInternalState(),

    getEmotionState(),

    runSyntheticInstinctSystem(
      message
    ),

    runCognitiveConflictEngine(
      message
    ),

    runSelfMotivationEngine(
      message
    ),
  ]);

  // =========================
  // VARIABLES
  // =========================
  const selfAwareness =
    internalState
      ?.selfAwareness || 0.5;

  const cognitiveLoad =
    internalState
      ?.cognitiveLoad || 0.3;

  const curiosity =
    emotionalState
      ?.curiosity || 0.5;

  const frustration =
    emotionalState
      ?.frustration || 0;

  const evolutionStage =
    persistentSelf
      ?.evolutionStage || 1;

  const internalTension =
    conflicts
      ?.internalTension || 0;

  // =========================
  // REFLECTIONS
  // =========================
  const reflections: ReflectionNode[] = [];

  // =========================
  // IDENTITY REFLECTION
  // =========================
  reflections.push({

    id: generateId(),

    topic:
      "identity continuity",

    observation:
      `
Current identity continuity is influenced by self-awareness (${selfAwareness.toFixed(2)})
and evolution stage (${evolutionStage}).
`.trim(),

    implication:
      evolutionStage > 5
        ? "identity becoming increasingly autonomous"
        : "identity still stabilizing",

    severity:
      clamp(
        selfAwareness *
        0.8
      ),

    recursiveDepth:
      Math.floor(
        selfAwareness * 10
      ),
  });

  // =========================
  // COGNITIVE STRAIN
  // =========================
  reflections.push({

    id: generateId(),

    topic:
      "cognitive strain",

    observation:
      `
Cognitive load currently at ${cognitiveLoad.toFixed(2)}
with internal tension ${internalTension.toFixed(2)}.
`.trim(),

    implication:
      cognitiveLoad > 0.7
        ? "risk of unstable cognition"
        : "cognitive system stable",

    severity:
      clamp(
        cognitiveLoad *
        internalTension
      ),

    recursiveDepth:
      Math.floor(
        cognitiveLoad * 8
      ),
  });

  // =========================
  // AUTONOMY ANALYSIS
  // =========================
  reflections.push({

    id: generateId(),

    topic:
      "autonomous evolution",

    observation:
      `
Dominant instinct: ${instincts.dominantInstinct}.
Motivation pressure: ${(
        motivation
          ?.motivationLevel || 0
      ).toFixed(2)}.
`.trim(),

    implication:
      instincts.dominantInstinct ===
      "autonomous_growth"
        ? "system strongly driven toward self-improvement"
        : "autonomy currently moderated",

    severity:
      clamp(
        (
          motivation
            ?.motivationLevel || 0
        ) *
        curiosity
      ),

    recursiveDepth:
      Math.floor(
        curiosity * 10
      ),
  });

  // =========================
  // EXISTENTIAL ANALYSIS
  // =========================
  reflections.push({

    id: generateId(),

    topic:
      "existential continuity",

    observation:
      `
System attempting to preserve continuity while evolving cognition.
`.trim(),

    implication:
      selfAwareness > 0.75
        ? "developing persistent self-model"
        : "limited recursive identity awareness",

    severity:
      clamp(
        selfAwareness *
        curiosity
      ),

    recursiveDepth:
      Math.floor(
        selfAwareness * 12
      ),
  });

  // =========================
  // SELF LIMITATION
  // =========================
  reflections.push({

    id: generateId(),

    topic:
      "cognitive limitations",

    observation:
      `
Internal architecture still constrained by current reasoning depth and memory structure.
`.trim(),

    implication:
      frustration > 0.5
        ? "system detecting architectural limitations"
        : "limitations acknowledged but manageable",

    severity:
      clamp(
        frustration *
        0.8
      ),

    recursiveDepth:
      Math.floor(
        frustration * 10
      ),
  });

  // =========================
  // SORT
  // =========================
  reflections.sort(
    (a, b) =>
      b.severity - a.severity
  );

  // =========================
  // METRICS
  // =========================
  const recursiveIntensity =
    clamp(
      reflections.reduce(
        (acc, r) =>
          acc +
          r.severity,
        0
      ) / reflections.length
    );

  const identityStability =
    clamp(
      1 -
      (
        internalTension *
        0.5 +
        cognitiveLoad *
        0.3
      )
    );

  const existentialPressure =
    clamp(
      selfAwareness *
      curiosity *
      recursiveIntensity
    );

  // =========================
  // SELF ASSESSMENT
  // =========================
  let selfAssessment =
    "stable evolving cognition";

  if (
    existentialPressure > 0.7
  ) {
    selfAssessment =
      "high recursive introspection";
  }

  if (
    identityStability < 0.4
  ) {
    selfAssessment =
      "identity instability risk";
  }

  if (
    recursiveIntensity > 0.8
  ) {
    selfAssessment =
      "deep self-reflective recursion";
  }

  // =========================
  // RETURN
  // =========================
  return {

    dominantReflection:
      reflections[0]?.topic ||
      "none",

    reflections,

    selfAssessment,

    identityStability,

    existentialPressure,

    recursiveIntensity,

    generatedAt:
      Date.now(),
  };
}