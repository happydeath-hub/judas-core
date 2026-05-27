// src/lib/selfModelEngine.ts

import { getEmotionState } from "@/lib/emotionalCore";
import { getInternalState } from "@/lib/internalState";

export type SelfModel = {
  coherence: number;
  stability: number;
  reasoningQuality: number;
  emotionalBalance: number;
  overallHealth: number;

  recommendation: "stable" | "recover" | "focus" | "restructure";
};

// =========================
// CORE SELF EVALUATION
// =========================
export async function runSelfModelEngine(): Promise<SelfModel> {
  const emotion = await getEmotionState();
  const internal = await getInternalState();

  // =========================
  // METRICS
  // =========================
  const emotionalBalance =
    (emotion.happiness +
      emotion.empathy +
      emotion.curiosity +
      emotion.emotionalStability) /
    4;

  const instabilityPenalty =
    emotion.frustration + emotion.loneliness;

  const stability = Math.max(
    0,
    emotion.emotionalStability - instabilityPenalty * 0.5
  );

  const coherence =
    (internal.focus ?? 0.5) * 0.5 +
    stability * 0.5;

  const reasoningQuality =
    (internal.selfAwareness ?? 0.5) *
    (internal.cognitiveLoad
      ? 1 - internal.cognitiveLoad
      : 0.7);

  const overallHealth =
    (coherence + emotionalBalance + reasoningQuality) / 3;

  // =========================
  // DECISION LOGIC
  // =========================
  let recommendation: SelfModel["recommendation"] = "stable";

  if (overallHealth < 0.3) {
    recommendation = "restructure";
  } else if (emotion.frustration > 0.7) {
    recommendation = "recover";
  } else if (internal.focus < 0.4) {
    recommendation = "focus";
  }

  return {
    coherence,
    stability,
    reasoningQuality,
    emotionalBalance,
    overallHealth,
    recommendation,
  };
}