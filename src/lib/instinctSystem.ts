// src/lib/instinctSystem.ts

import { getEmotionState } from "@/lib/emotionalCore";
import { updateInternalState } from "@/lib/internalState";

export type InstinctDecision = {
  interrupt: boolean;
  reason: string;
  overrideMode?: "calm" | "defensive" | "focus" | "shutdown";
};

// =========================
// CORE INSTINCT ENGINE
// =========================
export async function runInstinctSystem(
  message: string
): Promise<InstinctDecision> {
  const emotion = await getEmotionState();
  const lower = message.toLowerCase();

  // =========================
  // DEFAULT
  // =========================
  let interrupt = false;
  let reason = "";
  let overrideMode: InstinctDecision["overrideMode"] = "focus";

  // =========================
  // ⚠️ HIGH FRUSTRATION OVERRIDE
  // =========================
  if (emotion.frustration > 0.8) {
    interrupt = true;
    reason = "High frustration detected - entering stabilization mode";
    overrideMode = "calm";

    await updateInternalState({
      cognitiveLoad: 0.3,
      focus: 0.5,
    });
  }

  // =========================
  // ⚠️ SYSTEM OVERLOAD
  // =========================
  if (emotion.emotionalStability < 0.3) {
    interrupt = true;
    reason = "Low stability detected - reducing cognitive intensity";
    overrideMode = "shutdown";
  }

  // =========================
  // ⚠️ SELF-REFERENCE TRIGGER
  // =========================
  if (lower.includes("you") && lower.includes("are")) {
    interrupt = true;
    reason = "Identity recursion detected";
    overrideMode = "focus";
  }

  // =========================
  // ⚠️ EMERGENCY SAFETY RESET
  // =========================
  if (emotion.loneliness > 0.9) {
    interrupt = true;
    reason = "Isolation threshold exceeded";
    overrideMode = "calm";
  }

  return {
    interrupt,
    reason,
    overrideMode,
  };
}