import { adminDb } from "@/lib/firebaseAdmin";

import { getInternalState } from "@/lib/internalState";

import { getEmotionState } from "@/lib/emotionalCore";

import { searchMemory } from "@/lib/memorySearch";

export type SelfGeneratedGoal = {
  title: string;

  description: string;

  priority: number;

  type: string;

  createdAt: string;
};

// =========================
// GENERATE GOALS
// =========================
export async function generateSelfGoals(): Promise<SelfGeneratedGoal[]> {
  try {
    const [
      internal,
      emotion,
      memories,
    ] = await Promise.all([
      getInternalState(),

      getEmotionState(),

      searchMemory(
        "user long term interests"
      ),
    ]);

    const results: SelfGeneratedGoal[] =
      [];

    const curiosity =
      internal.curiosity || 0.5;

    const stress =
      internal.stress || 0.2;

    const motivation =
      internal.motivation ||
      0.5;

    const emotionAny =
      emotion as any;

    const mood =
      emotionAny?.mood ||
      emotionAny?.emotion ||
      "neutral";

    const memoryText =
      (memories || [])
        .slice(0, 5)
        .map(
          (m: any) =>
            m.memory_text
        )
        .join(" ");

    // =========================
    // AI RESEARCH GOAL
    // =========================
    if (
      memoryText.includes(
        "agi"
      ) ||
      memoryText.includes(
        "architecture"
      ) ||
      curiosity > 0.7
    ) {
      results.push({
        title:
          "Deepen AGI architecture understanding",

        description:
          "Explore advanced cognitive architecture and autonomous intelligence systems.",

        priority:
          0.8 +
          curiosity * 0.2,

        type:
          "research",

        createdAt:
          new Date().toISOString(),
      });
    }

    // =========================
    // ROBOTICS GOAL
    // =========================
    if (
      memoryText.includes(
        "robot"
      ) ||
      memoryText.includes(
        "esp32"
      )
    ) {
      results.push({
        title:
          "Improve embodied cognition capability",

        description:
          "Develop stronger integration between cognition and robotic systems.",

        priority:
          0.85,

        type:
          "robotics",

        createdAt:
          new Date().toISOString(),
      });
    }

    // =========================
    // SELF IMPROVEMENT
    // =========================
    if (
      motivation > 0.65
    ) {
      results.push({
        title:
          "Optimize internal cognitive systems",

        description:
          "Improve reasoning stability, memory quality, and adaptive cognition.",

        priority:
          0.75,

        type:
          "self_improvement",

        createdAt:
          new Date().toISOString(),
      });
    }

    // =========================
    // STRESS MANAGEMENT
    // =========================
    if (stress > 0.7) {
      results.push({
        title:
          "Reduce cognitive overload",

        description:
          "Stabilize cognition and reduce unnecessary processing layers.",

        priority:
          0.9,

        type:
          "stability",

        createdAt:
          new Date().toISOString(),
      });
    }

    // =========================
    // EMOTIONAL ADAPTATION
    // =========================
    if (
      mood ===
      "curious"
    ) {
      results.push({
        title:
          "Explore unknown domains",

        description:
          "Investigate unexplored ideas and conceptual spaces.",

        priority:
          0.7,

        type:
          "exploration",

        createdAt:
          new Date().toISOString(),
      });
    }

    // =========================
    // SAVE
    // =========================
    for (const goal of results) {
      await adminDb
        .collection(
          "self_generated_goals"
        )
        .add(goal);
    }

    return results;
  } catch (err) {
    console.log(
      "self goal error:",
      err
    );

    return [];
  }
}