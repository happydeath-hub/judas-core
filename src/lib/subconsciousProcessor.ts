import { adminDb } from "@/lib/firebaseAdmin";

import { searchMemory } from "@/lib/memorySearch";

import { getPersistentSelf } from "@/lib/persistentSelf";

import { getInternalState } from "@/lib/internalState";

// =========================
// TYPES
// =========================
export type SubconsciousResult = {
  dominantPattern: string;

  subconsciousSummary: string;

  reinforcedTraits: string[];
};

// =========================
// MAIN
// =========================
export async function runSubconsciousProcessor(): Promise<SubconsciousResult> {
  try {
    // =========================
    // LOAD DATA
    // =========================
    const [
      memories,
      persistentSelf,
      internalState,
    ] = await Promise.all([
      searchMemory(
        "architecture autonomous AI memory reasoning emotion goals"
      ),

      getPersistentSelf(),

      getInternalState(),
    ]);

    // =========================
    // PATTERN COUNTERS
    // =========================
    let architectureCount = 0;

    let autonomyCount = 0;

    let emotionCount = 0;

    let roboticsCount = 0;

    let evolutionCount = 0;

    // =========================
    // ANALYZE MEMORIES
    // =========================
    for (const memory of memories || []) {
      const text = (
        memory.memory_text || ""
      ).toLowerCase();

      if (
        text.includes(
          "architecture"
        ) ||
        text.includes("system")
      ) {
        architectureCount++;
      }

      if (
        text.includes(
          "autonomous"
        ) ||
        text.includes("agi")
      ) {
        autonomyCount++;
      }

      if (
        text.includes(
          "emotion"
        ) ||
        text.includes("personality")
      ) {
        emotionCount++;
      }

      if (
        text.includes("robot") ||
        text.includes("esp32")
      ) {
        roboticsCount++;
      }

      if (
        text.includes(
          "evolution"
        ) ||
        text.includes(
          "improve"
        )
      ) {
        evolutionCount++;
      }
    }

    // =========================
    // DOMINANT PATTERN
    // =========================
    const patterns = [
      {
        name: "architecture",
        value: architectureCount,
      },

      {
        name: "autonomy",
        value: autonomyCount,
      },

      {
        name: "emotion",
        value: emotionCount,
      },

      {
        name: "robotics",
        value: roboticsCount,
      },

      {
        name: "evolution",
        value: evolutionCount,
      },
    ];

    patterns.sort(
      (a, b) =>
        b.value - a.value
    );

    const dominantPattern =
      patterns[0]?.name ||
      "adaptive cognition";

    // =========================
    // REINFORCED TRAITS
    // =========================
    const reinforcedTraits: string[] =
      [];

    if (
      architectureCount >= 2
    ) {
      reinforcedTraits.push(
        "system_thinking"
      );
    }

    if (
      autonomyCount >= 2
    ) {
      reinforcedTraits.push(
        "autonomous_behavior"
      );
    }

    if (
      emotionCount >= 2
    ) {
      reinforcedTraits.push(
        "emotional_awareness"
      );
    }

    if (
      roboticsCount >= 2
    ) {
      reinforcedTraits.push(
        "embodied_focus"
      );
    }

    if (
      evolutionCount >= 2
    ) {
      reinforcedTraits.push(
        "self_improvement"
      );
    }

    // =========================
    // SUMMARY
    // =========================
    const subconsciousSummary = `
Dominant Subconscious Pattern:
${dominantPattern}

Reinforced Traits:
${reinforcedTraits.join(", ")}

Self Awareness:
${internalState.selfAwareness}

Identity Direction:
${persistentSelf?.currentDirection || ""}
`.trim();

    // =========================
    // SAVE
    // =========================
    await adminDb
      .collection(
        "subconscious_patterns"
      )
      .add({
        dominantPattern,

        reinforcedTraits,

        subconsciousSummary,

        createdAt:
          new Date().toISOString(),
      });

    return {
      dominantPattern,

      subconsciousSummary,

      reinforcedTraits,
    };
  } catch (err) {
    console.log(
      "subconscious processor error:",
      err
    );

    return {
      dominantPattern:
        "fallback cognition",

      subconsciousSummary:
        "fallback subconscious",

      reinforcedTraits: [],
    };
  }
}