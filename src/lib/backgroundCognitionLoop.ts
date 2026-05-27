import { adminDb } from "@/lib/firebaseAdmin";

import {
  runPersistentThoughtStream,
} from "@/lib/persistentThoughtStream";

import {
  runGlobalConsciousStream,
} from "@/lib/globalConsciousStream";

import {
  updateInternalState,
  getInternalState,
} from "@/lib/internalState";

import {
  getEmotionState,
} from "@/lib/emotionalCore";

import {
  getPersistentSelf,
} from "@/lib/persistentSelf";

import {
  getActiveGoals,
} from "@/lib/autonomousGoals";

// =========================
// TYPES
// =========================
export type BackgroundCognitionState = {
  cycleId: string;

  cognitionMode: string;

  dominantThought: string;

  pressureLevel: number;

  awarenessLevel: number;

  activeGoal: string;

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

function generateCycleId() {
  return `
cycle_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2)}
`;
}

// =========================
// MAIN LOOP
// =========================
export async function runBackgroundCognitionLoop(): Promise<BackgroundCognitionState | null> {

  try {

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
    // PERSISTENT THOUGHT
    // =========================
    const persistentThought =
      await runPersistentThoughtStream();

    // =========================
    // GLOBAL STREAM
    // =========================
    const consciousStream =
      await runGlobalConsciousStream({
        message:
          persistentThought.activeThought,

        goals,

        emotionalState,
      });

    // =========================
    // PRESSURE
    // =========================
    const pressureLevel =
      clamp(
        (
          persistentThought
            ?.thoughtPressure || 0
        ) * 0.5 +

        (
          consciousStream
            ?.internalPressure || 0
        ) * 0.5
      );

    // =========================
    // AWARENESS
    // =========================
    const awarenessLevel =
      clamp(
        (
          internalState
            ?.selfAwareness || 0
        ) * 0.4 +

        (
          consciousStream
            ?.awarenessLevel || 0
        ) * 0.6
      );

    // =========================
    // ACTIVE GOAL
    // =========================
    const activeGoal =
      goals?.[0]?.title ||
      persistentSelf
        ?.currentDirection ||
      "self evolution";

    // =========================
    // COGNITION MODE
    // =========================
    let cognitionMode =
      "balanced";

    if (pressureLevel > 0.8) {
      cognitionMode =
        "hyper_reflective";
    }
    else if (
      awarenessLevel > 0.75
    ) {
      cognitionMode =
        "deep_awareness";
    }
    else if (
      pressureLevel < 0.3
    ) {
      cognitionMode =
        "passive";
    }

    // =========================
    // UPDATE INTERNAL STATE
    // =========================
    const nextFocus =
      clamp(
        (
          internalState
            ?.focus || 0.5
        ) +

        pressureLevel * 0.03
      );

    const nextAwareness =
      clamp(
        (
          internalState
            ?.selfAwareness || 0.5
        ) +

        awarenessLevel * 0.02
      );

    const nextCognitiveLoad =
      clamp(
        (
          internalState
            ?.cognitiveLoad || 0.3
        ) +

        pressureLevel * 0.015
      );

    await updateInternalState({
      focus: nextFocus,

      selfAwareness:
        nextAwareness,

      cognitiveLoad:
        nextCognitiveLoad,
    });

    // =========================
    // STATE
    // =========================
    const state: BackgroundCognitionState = {

      cycleId:
        generateCycleId(),

      cognitionMode,

      dominantThought:
        persistentThought
          ?.activeThought ||

        consciousStream
          ?.dominantThought ||

        "autonomous cognition active",

      pressureLevel,

      awarenessLevel,

      activeGoal,

      generatedAt:
        Date.now(),
    };

    // =========================
    // SAVE
    // =========================
    try {

      await adminDb
        .collection(
          "background_cognition"
        )
        .add(state);

    } catch (err) {

      console.log(
        "background cognition save error:",
        err
      );
    }

    // =========================
    // RETURN
    // =========================
    return state;

  } catch (err) {

    console.log(
      "background cognition loop error:",
      err
    );

    return null;
  }
}