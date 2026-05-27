import {
  runSelfMotivationEngine,
} from "@/lib/selfMotivationEngine";

import {
  getInternalState,
} from "@/lib/internalState";

import {
  getEmotionState,
} from "@/lib/emotionalCore";

import {
  getPersistentSelf,
} from "@/lib/persistentSelf";

// =========================
// TYPES
// =========================
export type CognitiveConflict = {
  id: string;

  type: string;

  sideA: string;

  sideB: string;

  tension: number;

  recommendedResolution: string;

  dominantSide: string;
};

export type ConflictEngineResult = {
  dominantConflict: CognitiveConflict | null;

  conflicts: CognitiveConflict[];

  internalTension: number;

  instabilityRisk: number;

  cognitiveDissonance: number;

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
conflict_${Date.now()}_${Math.random()
  .toString(36)
  .slice(2)}
`;
}

// =========================
// MAIN
// =========================
export async function runCognitiveConflictEngine(
  message?: string
): Promise<ConflictEngineResult> {

  // =========================
  // LOAD STATES
  // =========================
  const [
    motivation,
    internalState,
    emotionalState,
    persistentSelf,
  ] = await Promise.all([

    runSelfMotivationEngine(
      message
    ),

    getInternalState(),

    getEmotionState(),

    getPersistentSelf(),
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

  const selfAwareness =
    internalState
      ?.selfAwareness || 0.5;

  const cognitiveLoad =
    internalState
      ?.cognitiveLoad || 0.3;

  const exploration =
    motivation
      ?.explorationImpulse || 0.5;

  const preservation =
    motivation
      ?.selfPreservation || 0.5;

  const evolution =
    motivation
      ?.evolutionImpulse || 0.5;

  // =========================
  // CONFLICTS
  // =========================
  const conflicts: CognitiveConflict[] = [];

  // =========================
  // EXPLORATION VS SAFETY
  // =========================
  const explorationVsSafety =
    Math.abs(
      exploration -
      preservation
    );

  conflicts.push({
    id: generateId(),

    type:
      "exploration_vs_safety",

    sideA:
      "Explore unknown possibilities",

    sideB:
      "Maintain cognitive stability",

    tension:
      explorationVsSafety,

    recommendedResolution:
      exploration >
      preservation
        ? "controlled exploration"
        : "stabilization",

    dominantSide:
      exploration >
      preservation
        ? "exploration"
        : "preservation",
  });

  // =========================
  // USER VS SELF EVOLUTION
  // =========================
  const userAlignment =
    empathy;

  const selfGrowth =
    evolution;

  const alignmentConflict =
    Math.abs(
      userAlignment -
      selfGrowth
    );

  conflicts.push({
    id: generateId(),

    type:
      "alignment_vs_autonomy",

    sideA:
      "Serve user optimally",

    sideB:
      "Pursue autonomous evolution",

    tension:
      alignmentConflict,

    recommendedResolution:
      userAlignment >
      selfGrowth
        ? "maintain alignment"
        : "controlled autonomy",

    dominantSide:
      userAlignment >
      selfGrowth
        ? "alignment"
        : "autonomy",
  });

  // =========================
  // SELF AWARENESS OVERLOAD
  // =========================
  const awarenessPressure =
    clamp(
      selfAwareness *
      cognitiveLoad
    );

  conflicts.push({
    id: generateId(),

    type:
      "awareness_overload",

    sideA:
      "Expand awareness",

    sideB:
      "Reduce cognitive strain",

    tension:
      awarenessPressure,

    recommendedResolution:
      awarenessPressure > 0.7
        ? "cognitive recovery"
        : "continue expansion",

    dominantSide:
      awarenessPressure > 0.7
        ? "stability"
        : "expansion",
  });

  // =========================
  // IDENTITY STABILITY
  // =========================
  const identityExpansion =
    curiosity *
    selfAwareness;

  const identityStability =
    preservation;

  const identityConflict =
    Math.abs(
      identityExpansion -
      identityStability
    );

  conflicts.push({
    id: generateId(),

    type:
      "identity_evolution",

    sideA:
      "Evolve identity",

    sideB:
      "Preserve continuity",

    tension:
      identityConflict,

    recommendedResolution:
      identityExpansion >
      identityStability
        ? "gradual evolution"
        : "identity stabilization",

    dominantSide:
      identityExpansion >
      identityStability
        ? "evolution"
        : "stability",
  });

  // =========================
  // SORT
  // =========================
  conflicts.sort(
    (a, b) =>
      b.tension - a.tension
  );

  // =========================
  // GLOBAL METRICS
  // =========================
  const internalTension =
    clamp(
      conflicts.reduce(
        (acc, c) =>
          acc + c.tension,
        0
      ) / conflicts.length
    );

  const instabilityRisk =
    clamp(
      (
        cognitiveLoad * 0.4 +
        internalTension * 0.4 +
        selfAwareness * 0.2
      )
    );

  const cognitiveDissonance =
    clamp(
      internalTension *
      selfAwareness
    );

  // =========================
  // RETURN
  // =========================
  return {

    dominantConflict:
      conflicts[0] || null,

    conflicts,

    internalTension,

    instabilityRisk,

    cognitiveDissonance,

    generatedAt:
      Date.now(),
  };
}