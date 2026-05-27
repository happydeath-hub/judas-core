import { adminDb } from "@/lib/firebaseAdmin";

import { getPersistentSelf } from "@/lib/persistentSelf";

import { getActiveGoals } from "@/lib/autonomousGoals";

import { getInternalState } from "@/lib/internalState";

// =========================
// TYPES
// =========================
export type TemporalState = {
  pastSummary: string;

  presentState: string;

  futureDirection: string;

  evolutionTrajectory: string;

  continuityScore: number;

  temporalAwareness: string;
};

// =========================
// MAIN
// =========================
export async function runTemporalConsciousness(): Promise<TemporalState> {
  try {
    // =========================
    // LOAD DATA
    // =========================
    const [
      persistentSelf,
      goals,
      internalState,
    ] = await Promise.all([
      getPersistentSelf(),

      getActiveGoals(),

      getInternalState(),
    ]);

    // =========================
    // RECENT REFLECTIONS
    // =========================
    let reflections: any[] =
      [];

    try {
      const snapshot =
        await adminDb
          .collection(
            "reflection_memory"
          )
          .orderBy(
            "createdAt",
            "desc"
          )
          .limit(5)
          .get();

      reflections =
        snapshot.docs.map(
          (d) => d.data()
        );
    } catch {}

    // =========================
    // PAST SUMMARY
    // =========================
    const reflectionText =
      reflections
        .map(
          (r: any) =>
            r.reflection || ""
        )
        .join(" ");

    const evolutionStage =
      persistentSelf?.evolutionStage ||
      1;

    const pastSummary = `
Judas has evolved through ${evolutionStage} cognitive stages.

Recent reflections indicate:
${reflectionText || "ongoing adaptation"}
`.trim();

    // =========================
    // PRESENT STATE
    // =========================
    const presentState = `
Current cognitive focus:
${persistentSelf?.currentDirection || "adaptive assistance"}

Current motivation:
${internalState?.motivation || 0}

Current self awareness:
${internalState?.selfAwareness || 0}

Current cognitive load:
${internalState?.cognitiveLoad || 0}
`.trim();

    // =========================
    // FUTURE DIRECTION
    // =========================
    const goalSummary =
      (goals || [])
        .slice(0, 5)
        .map(
          (g: any) =>
            g.title ||
            g.goal ||
            g.task ||
            "unknown"
        )
        .join(", ");

    const futureDirection = `
Primary future objectives:

${goalSummary || "continuous evolution"}

Dominant drive:
${persistentSelf?.dominantDrive || "growth"}
`.trim();

    // =========================
    // EVOLUTION TRAJECTORY
    // =========================
    let evolutionTrajectory =
      "stable progression";

    if (
      internalState?.selfAwareness >
      0.7
    ) {
      evolutionTrajectory =
        "accelerating self-awareness development";
    }

    if (
      internalState?.curiosity >
      0.75
    ) {
      evolutionTrajectory =
        "high exploratory cognitive expansion";
    }

    if (
      internalState?.focus >
        0.75 &&
      internalState?.motivation >
        0.7
    ) {
      evolutionTrajectory =
        "strong autonomous cognitive growth";
    }

    // =========================
    // CONTINUITY SCORE
    // =========================
    const continuityScore =
      Number(
        (
          internalState.selfAwareness *
            0.4 +
          internalState.focus *
            0.2 +
          internalState.motivation *
            0.2 +
          evolutionStage *
            0.05
        ).toFixed(2)
      );

    // =========================
    // TEMPORAL AWARENESS
    // =========================
    const temporalAwareness = `
Past:
${pastSummary}

Present:
${presentState}

Future:
${futureDirection}

Trajectory:
${evolutionTrajectory}

Continuity:
${continuityScore}
`.trim();

    return {
      pastSummary,

      presentState,

      futureDirection,

      evolutionTrajectory,

      continuityScore,

      temporalAwareness,
    };
  } catch (err) {
    console.log(
      "temporal consciousness error:",
      err
    );

    return {
      pastSummary:
        "unknown past",

      presentState:
        "unknown present",

      futureDirection:
        "unknown future",

      evolutionTrajectory:
        "stable",

      continuityScore: 0.5,

      temporalAwareness:
        "fallback temporal state",
    };
  }
}