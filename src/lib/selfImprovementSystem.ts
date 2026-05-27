import { getInternalState, updateInternalState } from "@/lib/internalState";
import { getEmotionState } from "@/lib/emotionalCore";
import { runSocietyMind } from "@/lib/societyMind";

// =========================
// TYPES
// =========================
export type SelfImprovementReport = {
  adjustments: Record<string, number>;
  reasoning: string;
  stabilityScore: number;
};

// =========================
// SAFE CLAMP
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// MAIN SYSTEM
// =========================
export async function runSelfImprovementSystem(
  message: string
): Promise<SelfImprovementReport> {
  const [state, emotion, society] = await Promise.all([
    getInternalState(),
    getEmotionState(),
    runSocietyMind(message),
  ]);

  const adjustments: Record<string, number> = {};

  let reasoningLog: string[] = [];

  // =========================
  // 1. STABILITY CHECK
  // =========================
  const stress = state?.stress ?? 0.3;
  const focus = state?.focus ?? 0.5;
  const stability = emotion?.emotionalStability ?? 0.5;

  let stabilityScore = (focus + stability + (1 - stress)) / 3;

  // =========================
  // 2. RULE-BASED SELF TUNING
  // =========================

  // ⚡ If stress too high → reduce cognitive load
  if (stress > 0.7) {
    adjustments.focus = -0.05;
    adjustments.selfAwareness = +0.01;
    reasoningLog.push("High stress → reduce focus intensity");
  }

  // 🧠 If stability high → increase reasoning depth
  if (stability > 0.7) {
    adjustments.selfAwareness = +0.02;
    reasoningLog.push("High emotional stability → increase awareness");
  }

  // 🔥 If society mind prefers instinct → reduce planning bias
  if (society.dominantMind === "instinct") {
    adjustments.stress = -0.03;
    reasoningLog.push("Instinct dominance → stabilize stress response");
  }

  // 🎯 If planning dominates → increase structure bias
  if (society.dominantMind === "planner") {
    adjustments.focus = +0.03;
    reasoningLog.push("Planner dominance → reinforce structured cognition");
  }

  // ❤️ If emotion dominates → increase empathy weighting indirectly
  if (society.dominantMind === "emotion") {
    adjustments.selfAwareness = +0.01;
    reasoningLog.push("Emotion dominance → increase self-awareness");
  }

  // =========================
  // 3. APPLY ADJUSTMENTS SAFELY
  // =========================
  await updateInternalState({
    focus: clamp((state.focus ?? 0.5) + (adjustments.focus ?? 0)),
    stress: clamp((state.stress ?? 0.3) + (adjustments.stress ?? 0)),
    selfAwareness: clamp(
      (state.selfAwareness ?? 0.5) + (adjustments.selfAwareness ?? 0)
    ),
  });

  // =========================
  // 4. FINAL REPORT
  // =========================
  return {
    adjustments,
    reasoning: reasoningLog.join("\n"),
    stabilityScore: clamp(stabilityScore),
  };
}