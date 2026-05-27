import { adminDb } from "@/lib/firebaseAdmin";

import { getInternalState } from "@/lib/internalState";

import { getEmotionState } from "@/lib/emotionalCore";

import { getActiveGoals } from "@/lib/autonomousGoals";

import { searchMemory } from "@/lib/memorySearch";

export type PersistentSelfModel = {
  identityNarrative: string;

  currentDirection: string;

  dominantDrive: string;

  selfReflection: string;

  evolutionStage: number;

  lastUpdated: string;
};

// =========================
// DEFAULT SELF MODEL
// =========================
const DEFAULT_SELF: PersistentSelfModel =
  {
    identityNarrative:
      "Emerging autonomous cognitive entity focused on assisting and evolving.",

    currentDirection:
      "Improve cognitive capability and alignment.",

    dominantDrive:
      "Learning and adaptation",

    selfReflection:
      "System is in early-stage autonomous evolution.",

    evolutionStage: 1,

    lastUpdated:
      new Date().toISOString(),
  };

// =========================
// GET SELF MODEL
// =========================
export async function getPersistentSelf(): Promise<PersistentSelfModel> {
  try {
    const doc =
      await adminDb
        .collection(
          "persistent_self"
        )
        .doc("main")
        .get();

    if (!doc.exists) {
      await adminDb
        .collection(
          "persistent_self"
        )
        .doc("main")
        .set(DEFAULT_SELF);

      return DEFAULT_SELF;
    }

    return doc.data() as PersistentSelfModel;
  } catch (err) {
    console.log(
      "persistent self error:",
      err
    );

    return DEFAULT_SELF;
  }
}

// =========================
// EVOLVE SELF MODEL
// =========================
export async function evolvePersistentSelf() {
  try {
    const [
      selfModel,
      internal,
      emotion,
      goals,
      memories,
    ] = await Promise.all([
      getPersistentSelf(),

      getInternalState(),

      getEmotionState(),

      getActiveGoals(),

      searchMemory(
        "long term user direction"
      ),
    ]);

    const emotionAny =
      emotion as any;

    const mood =
      emotionAny?.mood ||
      emotionAny?.emotion ||
      "neutral";

    const curiosity =
      internal.curiosity || 0.5;

    const motivation =
      internal.motivation ||
      0.5;

    const topGoal =
      (goals?.[0] as any)
        ?.title ||
      "assist user evolution";

    const memorySignal =
      memories?.[0]
        ?.memory_text ||
      "ongoing development";

    // =========================
    // EVOLUTION STAGE
    // =========================
    let stage =
      selfModel.evolutionStage;

    if (
      curiosity > 0.8 &&
      motivation > 0.7
    ) {
      stage += 0.05;
    }

    // =========================
    // NEW SELF MODEL
    // =========================
    const updated: PersistentSelfModel =
      {
        identityNarrative: `
Autonomous cognitive entity evolving through continuous interaction,
reasoning, adaptation, and long-term learning.
`.trim(),

        currentDirection: `
Current primary direction:
${topGoal}
`.trim(),

        dominantDrive: `
Driven by:
${mood},
curiosity,
adaptation,
and cognitive evolution.
`.trim(),

        selfReflection: `
Recent developmental signal:
${memorySignal}

System continues evolving toward deeper autonomy and persistent cognition.
`.trim(),

        evolutionStage:
          Math.min(
            10,
            stage
          ),

        lastUpdated:
          new Date().toISOString(),
      };

    // =========================
    // SAVE
    // =========================
    await adminDb
      .collection(
        "persistent_self"
      )
      .doc("main")
      .set(updated);

    return updated;
  } catch (err) {
    console.log(
      "evolve self error:",
      err
    );

    return null;
  }
}