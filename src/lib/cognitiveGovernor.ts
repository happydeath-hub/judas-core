import { getInternalState, updateInternalState } from "@/lib/internalState";
import { getEmotionState } from "@/lib/emotionalCore";

// =========================
// TYPES
// =========================
export type CognitiveDecision = {
  allowExecution: boolean;
  throttleMs: number;
  reason: string;
  intensity: number;
};

// =========================
// CORE GOVERNOR
// =========================
export async function cognitiveGovernor(): Promise<CognitiveDecision> {
  const [state, emotion] = await Promise.all([
    getInternalState(),
    getEmotionState(),
  ]);

  const load = state.cognitiveLoad ?? 0.3;
  const focus = state.focus ?? 0.5;
  const stability = state.selfAwareness ?? 0.5;

  const frustration = emotion.frustration ?? 0;
  const stabilityEmotion = emotion.emotionalStability ?? 0.8;

  let allowExecution = true;
  let throttleMs = 8000;
  let reason = "normal operation";
  let intensity = 1;

  // =========================
  // OVERLOAD CONDITION
  // =========================
  if (load > 0.75) {
    allowExecution = false;
    throttleMs = 15000;
    reason = "cognitive overload detected";
    intensity = 0.3;
  }

  // =========================
  // LOW FOCUS
  // =========================
  if (focus < 0.35) {
    throttleMs = Math.max(throttleMs, 12000);
    reason = "low focus state";
    intensity = 0.5;
  }

  // =========================
  // EMOTIONAL INSTABILITY
  // =========================
  if (frustration > 0.6 || stabilityEmotion < 0.4) {
    allowExecution = false;
    throttleMs = 20000;
    reason = "emotional instability detected";
    intensity = 0.2;
  }

  // =========================
  // HIGH STABILITY MODE (OPTIMIZATION)
  // =========================
  if (stability > 0.7 && load < 0.4) {
    throttleMs = 4000;
    reason = "optimized cognitive flow";
    intensity = 1.2;
  }

  // =========================
  // APPLY DYNAMIC SELF-REGULATION
  // =========================
  await updateInternalState({
    cognitiveLoad: clamp(load * intensity),
    focus: clamp(focus),
    selfAwareness: clamp(stability),
  });

  return {
    allowExecution,
    throttleMs,
    reason,
    intensity,
  };
}

// =========================
// CLAMP
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}