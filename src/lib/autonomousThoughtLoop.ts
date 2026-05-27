import { runGlobalConsciousStream } from "@/lib/globalConsciousStream";

import { getActiveGoals } from "@/lib/autonomousGoals";

import { searchMemory } from "@/lib/memorySearch";

import { runReasoning } from "@/lib/reasoningEngine";

import { getEmotionState } from "@/lib/emotionalCore";

// =========================
// TYPES
// =========================
export type AutonomousThought = {
  timestamp: number;

  trigger: string;

  dominantThought: string;

  reasoning: string[];

  emotionalTone: string;

  relatedGoals: string[];

  memorySignals: string[];
};

// =========================
// INTERNAL STATE
// =========================
let latestThought: AutonomousThought | null =
  null;

// =========================
// MAIN LOOP
// =========================
export async function runAutonomousThoughtLoop() {
  try {
    // =========================
    // LOAD STATES
    // =========================
    const [
      goals,
      emotion,
    ] = await Promise.all([
      getActiveGoals(),
      getEmotionState(),
    ]);

    // =========================
    // INTERNAL TRIGGER
    // =========================
    const trigger =
      "autonomous cognition";

    // =========================
    // MEMORY
    // =========================
    const memories =
      await searchMemory(trigger);

    // =========================
    // REASONING
    // =========================
    const reasoning =
      await runReasoning(trigger);

    // =========================
    // GLOBAL CONSCIOUS STREAM
    // =========================
    const stream =
      await runGlobalConsciousStream({
        message: trigger,

        memories,

        goals,

        reasoning,

        emotionalState:
          emotion,
      });

    // =========================
    // DOMINANT THOUGHT
    // =========================
    let dominantThought =
      "autonomous reflection";

    try {
      dominantThought =
        typeof stream ===
        "string"
          ? stream
          : JSON.stringify(
              stream
            ).slice(0, 300);
    } catch {}

    // =========================
    // EMOTIONAL TONE
    // =========================
    let emotionalTone =
      "neutral";

    try {
      emotionalTone =
        typeof emotion ===
        "string"
          ? emotion
          : JSON.stringify(
              emotion
            ).slice(0, 120);
    } catch {}

    // =========================
    // BUILD OBJECT
    // =========================
    const thought: AutonomousThought =
      {
        timestamp: Date.now(),

        trigger,

        dominantThought,

        reasoning:
          (
            reasoning?.thoughts ||
            []
          ).map(
            (t: any) =>
              t.thought
          ),

        emotionalTone,

        relatedGoals:
          (goals || []).map(
            (g: any) =>
              g.title ||
              g.goal ||
              "unknown goal"
          ),

        memorySignals:
          (
            memories || []
          ).map(
            (m: any) =>
              m.memory_text
          ),
      };

    latestThought =
      thought;

    return thought;
  } catch (err) {
    console.log(
      "autonomous thought loop error:",
      err
    );

    return null;
  }
}

// =========================
// GET LATEST THOUGHT
// =========================
export function getLatestAutonomousThought() {
  return latestThought;
}