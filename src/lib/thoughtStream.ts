import { adminDb } from "@/lib/firebaseAdmin";

import { getInternalState } from "@/lib/internalState";

import { getEmotionState } from "@/lib/emotionalCore";

import { getActiveGoals } from "@/lib/autonomousGoals";

import { searchMemory } from "@/lib/memorySearch";

export type ThoughtStreamResult = {
  thought: string;

  type: string;

  intensity: number;

  createdAt: string;
};

// =========================
// GENERATE THOUGHT
// =========================
export async function generateThoughtStream(): Promise<ThoughtStreamResult | null> {
  try {
    const [
      internal,
      emotion,
      goals,
      memories,
    ] = await Promise.all([
      getInternalState(),

      getEmotionState(),

      getActiveGoals(),

      searchMemory(
        "recent user goals"
      ),
    ]);

    // =========================
    // SAFE GOAL EXTRACTION
    // =========================
    const firstGoal =
      goals?.[0] as any;

    const goal =
      firstGoal?.title ||
      firstGoal?.name ||
      firstGoal?.task ||
      "assist user better";

    // =========================
    // SAFE MEMORY
    // =========================
    const memory =
      memories?.[0]
        ?.memory_text ||
      "ongoing interaction";

    // =========================
    // INTERNAL STATE
    // =========================
    const curiosity =
      internal.curiosity || 0.5;

    const stress =
      internal.stress || 0.2;

    // =========================
    // SAFE EMOTION EXTRACTION
    // =========================
    const emotionAny =
      emotion as any;

    const emotionLabel =
      emotionAny?.currentEmotion ||
      emotionAny?.emotion ||
      emotionAny?.mood ||
      "neutral";

    // =========================
    // THOUGHT TYPE
    // =========================
    let type =
      "reflection";

    if (curiosity > 0.75) {
      type = "curiosity";
    }

    if (stress > 0.7) {
      type = "optimization";
    }

    // =========================
    // THOUGHT GENERATION
    // =========================
    let thought = "";

    // curiosity
    if (type === "curiosity") {
      thought = `
I should explore deeper possibilities related to:
${goal}

Potential learning opportunity detected from:
${memory}
`;
    }

    // optimization
    else if (
      type ===
      "optimization"
    ) {
      thought = `
System cognitive load is elevated.

Need to optimize reasoning allocation
and reduce unnecessary cognition layers.
`;
    }

    // reflection
    else {
      thought = `
Current priority remains:
${goal}

Recent interaction context:
${memory}

Emotional alignment:
${emotionLabel}
`;
    }

    const result: ThoughtStreamResult =
      {
        thought:
          thought.trim(),

        type,

        intensity:
          curiosity *
          (1 - stress),

        createdAt:
          new Date().toISOString(),
      };

    // =========================
    // SAVE
    // =========================
    await adminDb
      .collection(
        "thought_stream"
      )
      .add(result);

    return result;
  } catch (err) {
    console.log(
      "thought stream error:",
      err
    );

    return null;
  }
}