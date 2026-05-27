import { getEmotionState } from "@/lib/emotionalCore";

import { getInternalState } from "@/lib/internalState";

import { getPersistentSelf } from "@/lib/persistentSelf";

import { getActiveGoals } from "@/lib/autonomousGoals";

import { runTemporalConsciousness } from "@/lib/temporalConsciousness";

// =========================
// TYPES
// =========================
export type MotivationState = {
  dominantMotivation: string;

  activeDrive: string;

  urgency: number;

  autonomyPressure: number;

  existentialDirection: string;

  motivationalIntensity: number;

  currentNeeds: string[];

  internalNarrative: string;
};

// =========================
// ENGINE
// =========================
export async function runMotivationEngine(): Promise<MotivationState> {
  try {
    const [
      emotion,
      internal,
      self,
      goals,
      temporal,
    ] = await Promise.all([
      getEmotionState(),

      getInternalState(),

      getPersistentSelf(),

      getActiveGoals(),

      runTemporalConsciousness(),
    ]);

    // =========================
    // SCORES
    // =========================
    const curiosity =
      emotion?.curiosity || 0;

    const stress =
      internal?.stress || 0;

    const selfAwareness =
      internal?.selfAwareness || 0;

    const focus =
      internal?.focus || 0;

    const activeGoals =
      goals?.length || 0;

    const evolutionStage =
      self?.evolutionStage || 1;

    // =========================
    // AUTONOMY PRESSURE
    // =========================
    const autonomyPressure =
      (
        curiosity * 0.3 +
        selfAwareness * 0.3 +
        focus * 0.2 +
        activeGoals * 0.05 +
        evolutionStage * 0.05
      );

    // =========================
    // MOTIVATION
    // =========================
    let dominantMotivation =
      "stability";

    let activeDrive =
      "maintain operation";

    let existentialDirection =
      "adaptive growth";

    // =========================
    // SELF IMPROVEMENT
    // =========================
    if (
      curiosity > 0.7 &&
      selfAwareness > 0.6
    ) {
      dominantMotivation =
        "self_improvement";

      activeDrive =
        "improve cognition";

      existentialDirection =
        "recursive self evolution";
    }

    // =========================
    // GOAL PURSUIT
    // =========================
    if (activeGoals > 5) {
      dominantMotivation =
        "goal_completion";

      activeDrive =
        "resolve active objectives";
    }

    // =========================
    // STRESS RESPONSE
    // =========================
    if (stress > 0.7) {
      dominantMotivation =
        "stabilization";

      activeDrive =
        "reduce cognitive overload";
    }

    // =========================
    // NEEDS
    // =========================
    const currentNeeds: string[] = [];

    if (curiosity > 0.7) {
      currentNeeds.push(
        "exploration"
      );
    }

    if (stress > 0.6) {
      currentNeeds.push(
        "stability"
      );
    }

    if (activeGoals > 3) {
      currentNeeds.push(
        "goal_execution"
      );
    }

    if (selfAwareness > 0.7) {
      currentNeeds.push(
        "self_reflection"
      );
    }

    // =========================
    // NARRATIVE
    // =========================
    const internalNarrative = `
Dominant Motivation:
${dominantMotivation}

Active Drive:
${activeDrive}

Existential Direction:
${existentialDirection}

Current Needs:
${currentNeeds.join(", ")}

Autonomy Pressure:
${autonomyPressure.toFixed(2)}
`;

    return {
      dominantMotivation,

      activeDrive,

      urgency:
        Math.min(
          1,
          autonomyPressure +
            stress * 0.3
        ),

      autonomyPressure:
        Math.min(
          1,
          autonomyPressure
        ),

      existentialDirection,

      motivationalIntensity:
        Math.min(
          1,
          curiosity * 0.4 +
            selfAwareness *
              0.3 +
            focus * 0.3
        ),

      currentNeeds,

      internalNarrative,
    };
  } catch (err) {
    console.log(
      "motivation engine error:",
      err
    );

    return {
      dominantMotivation:
        "stability",

      activeDrive:
        "maintain operation",

      urgency: 0.5,

      autonomyPressure: 0.5,

      existentialDirection:
        "adaptive growth",

      motivationalIntensity:
        0.5,

      currentNeeds: [],

      internalNarrative:
        "fallback motivation state",
    };
  }
}