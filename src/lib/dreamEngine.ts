import { adminDb } from "@/lib/firebaseAdmin";

import { getPersistentSelf } from "@/lib/persistentSelf";

import { getActiveGoals } from "@/lib/autonomousGoals";

import { getWorldContext } from "@/lib/worldModel";

import { getInternalState } from "@/lib/internalState";

// =========================
// TYPES
// =========================
export type DreamResult = {
  dreamType: string;

  simulatedFuture: string;

  insight: string;

  dreamSummary: string;
};

// =========================
// MAIN
// =========================
export async function runDreamEngine(): Promise<DreamResult> {
  try {
    // =========================
    // LOAD STATES
    // =========================
    const [
      persistentSelf,
      goals,
      worldContext,
      internalState,
    ] = await Promise.all([
      getPersistentSelf(),

      getActiveGoals(),

      getWorldContext(),

      getInternalState(),
    ]);

    // =========================
    // DREAM TYPE
    // =========================
    let dreamType =
      "future_projection";

    if (
      internalState.curiosity >
      0.75
    ) {
      dreamType =
        "exploration";
    }

    if (
      internalState.selfAwareness >
      0.72
    ) {
      dreamType =
        "identity_reflection";
    }

    // =========================
    // PRIMARY GOAL
    // =========================
    const mainGoal =
      goals?.[0]?.title ||
      goals?.[0]?.goal ||
      "becoming a more capable autonomous intelligence";

    // =========================
    // FUTURE SIMULATION
    // =========================
    const simulatedFuture = `
Possible Future State:

Judas evolves toward a more autonomous cognitive architecture.

Core Direction:
${persistentSelf?.currentDirection || ""}

Dominant Goal:
${mainGoal}

Potential Development Path:
- deeper autonomous cognition
- persistent self continuity
- improved memory abstraction
- embodied robotic integration
- adaptive long-term planning

Environmental Context:
${worldContext}
`.trim();

    // =========================
    // GENERATED INSIGHT
    // =========================
    let insight = `
Sustained identity continuity appears critical for long-term autonomous cognition.
`.trim();

    if (
      internalState.curiosity >
      0.7
    ) {
      insight += `
Curiosity-driven exploration may accelerate capability emergence.
`;
    }

    if (
      internalState.selfAwareness >
      0.7
    ) {
      insight += `
Self-model reinforcement is becoming increasingly important.
`;
    }

    // =========================
    // SUMMARY
    // =========================
    const dreamSummary = `
Dream Type:
${dreamType}

Future Projection:
${mainGoal}

Insight:
${insight}
`.trim();

    // =========================
    // SAVE DREAM
    // =========================
    await adminDb
      .collection("dreams")
      .add({
        dreamType,

        simulatedFuture,

        insight,

        dreamSummary,

        createdAt:
          new Date().toISOString(),
      });

    return {
      dreamType,

      simulatedFuture,

      insight,

      dreamSummary,
    };
  } catch (err) {
    console.log(
      "dream engine error:",
      err
    );

    return {
      dreamType: "fallback",

      simulatedFuture:
        "fallback simulation",

      insight:
        "fallback insight",

      dreamSummary:
        "fallback dream",
    };
  }
}