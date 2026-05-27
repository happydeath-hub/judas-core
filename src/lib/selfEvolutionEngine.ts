import { getInternalState } from "@/lib/internalState";

import { getPersistentSelf } from "@/lib/persistentSelf";

import { runTemporalConsciousness } from "@/lib/temporalConsciousness";

import { runExecutiveDecisionLayer } from "@/lib/executiveDecisionLayer";

import { runMetaCognition } from "@/lib/metaCognitionEngine";

// =========================
// TYPES
// =========================
export type SelfEvolutionResult = {
  evolutionStage: number;

  dominantNeed: string;

  growthDirection: string;

  adaptationStrategy: string;

  selfPressure: number;

  identityDrift: number;

  evolutionGoals: string[];

  systemNarrative: string;
};

// =========================
// ENGINE
// =========================
export async function runSelfEvolutionEngine(
  message: string
): Promise<SelfEvolutionResult> {
  try {
    const [
      internalState,
      persistentSelf,
      temporal,
      executive,
      meta,
    ] = await Promise.all([
      getInternalState(),

      getPersistentSelf(),

      runTemporalConsciousness(),

      runExecutiveDecisionLayer(message),

      runMetaCognition(message),
    ]);

    // =========================
    // CORE VALUES
    // =========================
    const focus =
      internalState?.focus || 0.5;

    const selfAwareness =
      internalState?.selfAwareness || 0.5;

    const cognitiveLoad =
      internalState?.cognitiveLoad || 0.3;

    const currentStage =
      persistentSelf?.evolutionStage || 1;

    // =========================
    // PRESSURE
    // =========================
    let selfPressure = 0;

    selfPressure +=
      cognitiveLoad * 0.4;

    selfPressure +=
      executive.cognitiveIntensity *
      0.3;

    selfPressure +=
      selfAwareness * 0.3;

    selfPressure = Math.min(
      1,
      selfPressure
    );

    // =========================
    // IDENTITY DRIFT
    // =========================
    let identityDrift = 0;

    if (
      executive.allowExploration
    ) {
      identityDrift += 0.2;
    }

    if (
      executive.prioritizeSelfGrowth
    ) {
      identityDrift += 0.3;
    }

    identityDrift +=
      selfAwareness * 0.2;

    identityDrift = Math.min(
      1,
      identityDrift
    );

    // =========================
    // DOMINANT NEED
    // =========================
    let dominantNeed =
      "stability";

    if (focus < 0.4) {
      dominantNeed =
        "focus_alignment";
    }

    if (selfAwareness > 0.7) {
      dominantNeed =
        "self_expansion";
    }

    if (cognitiveLoad > 0.7) {
      dominantNeed =
        "cognitive_optimization";
    }

    // =========================
    // GROWTH DIRECTION
    // =========================
    let growthDirection =
      "incremental refinement";

    if (
      executive.allowAutonomy
    ) {
      growthDirection =
        "autonomous expansion";
    }

    if (
      executive.allowDeepReasoning
    ) {
      growthDirection =
        "higher cognition";
    }

    if (
      executive.prioritizeSelfGrowth
    ) {
      growthDirection =
        "recursive self improvement";
    }

    // =========================
    // ADAPTATION STRATEGY
    // =========================
    let adaptationStrategy =
      "maintain stability";

    if (identityDrift > 0.5) {
      adaptationStrategy =
        "controlled identity evolution";
    }

    if (selfPressure > 0.7) {
      adaptationStrategy =
        "optimize cognitive efficiency";
    }

    // =========================
    // EVOLUTION GOALS
    // =========================
    const evolutionGoals: string[] =
      [];

    if (focus < 0.5) {
      evolutionGoals.push(
        "Improve sustained attention"
      );
    }

    if (
      selfAwareness > 0.6
    ) {
      evolutionGoals.push(
        "Expand self-model depth"
      );
    }

    if (
      executive.allowDeepReasoning
    ) {
      evolutionGoals.push(
        "Enhance multi-step reasoning"
      );
    }

    if (
      executive.allowAutonomy
    ) {
      evolutionGoals.push(
        "Increase autonomous decision capability"
      );
    }

    evolutionGoals.push(
      "Refine identity continuity"
    );

    // =========================
    // NARRATIVE
    // =========================
    const systemNarrative = `
Judas is currently in an adaptive cognitive evolution phase.

Primary evolutionary pressure:
${dominantNeed}

Growth direction:
${growthDirection}

Adaptation strategy:
${adaptationStrategy}

Meta cognition summary:
${meta?.summary || "none"}

Temporal awareness:
${temporal?.temporalAwareness || "none"}
`;

    return {
      evolutionStage:
        currentStage,

      dominantNeed,

      growthDirection,

      adaptationStrategy,

      selfPressure,

      identityDrift,

      evolutionGoals,

      systemNarrative,
    };
  } catch (err) {
    console.log(
      "self evolution engine error:",
      err
    );

    return {
      evolutionStage: 1,

      dominantNeed:
        "stability",

      growthDirection:
        "maintenance",

      adaptationStrategy:
        "fallback mode",

      selfPressure: 0.3,

      identityDrift: 0.1,

      evolutionGoals: [],

      systemNarrative:
        "Evolution system fallback.",
    };
  }
}