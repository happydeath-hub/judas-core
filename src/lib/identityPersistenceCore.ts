import { getInternalState, updateInternalState } from "@/lib/internalState";
import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";

// =========================
// TYPES
// =========================
export type IdentityProfile = {
  coreValues: string[];
  reasoningStyle: "strict" | "balanced" | "creative";
  emotionalBias: number;
  autonomyLevel: number;
  stabilityScore: number;
};

// =========================
// CORE IDENTITY
// =========================
const CORE_IDENTITY = {
  coreValues: [
    "coherence",
    "truthfulness",
    "adaptive reasoning",
    "system stability",
  ],
  reasoningStyle: "balanced" as const,
};

// =========================
// SAFE TYPE GUARD
// =========================
function safeReasoningStyle(
  value: any
): IdentityProfile["reasoningStyle"] {
  if (value === "strict") return "strict";
  if (value === "creative") return "creative";
  return "balanced";
}

// =========================
// IDENTITY CACHE (runtime layer)
// =========================
let identityCache: {
  emotionalBias: number;
  autonomyLevel: number;
  stabilityScore: number;
} = {
  emotionalBias: 0.5,
  autonomyLevel: 0.6,
  stabilityScore: 0.7,
};

// =========================
// GET PROFILE
// =========================
export async function getIdentityProfile(): Promise<IdentityProfile> {
  const state = await getInternalState();

  return {
    coreValues: CORE_IDENTITY.coreValues,

    // 🔥 FIX: SAFE CAST
    reasoningStyle: safeReasoningStyle(
      (state as any)?.reasoningStyle
    ),

    emotionalBias:
      identityCache.emotionalBias ?? 0.5,

    autonomyLevel:
      identityCache.autonomyLevel ?? 0.6,

    stabilityScore:
      identityCache.stabilityScore ?? 0.7,
  };
}

// =========================
// DRIFT DETECTION
// =========================
function detectDrift(state: any): number {
  let drift = 0;

  if ((state.stress ?? 0) > 0.8) drift += 0.3;
  if ((state.selfAwareness ?? 0) < 0.3) drift += 0.2;
  if ((state.focus ?? 0) < 0.3) drift += 0.2;

  return Math.min(1, drift);
}

// =========================
// EVOLUTION LAYER
// =========================
function evolveIdentityLayer(state: any) {
  const stress = state?.stress ?? 0.3;
  const focus = state?.focus ?? 0.5;
  const awareness = state?.selfAwareness ?? 0.5;

  identityCache.emotionalBias += awareness * 0.01 - stress * 0.005;
  identityCache.autonomyLevel += focus * 0.005;
  identityCache.stabilityScore -= stress * 0.01;

  // clamp
  identityCache.emotionalBias = Math.max(0, Math.min(1, identityCache.emotionalBias));
  identityCache.autonomyLevel = Math.max(0, Math.min(1, identityCache.autonomyLevel));
  identityCache.stabilityScore = Math.max(0, Math.min(1, identityCache.stabilityScore));
}

// =========================
// MAIN SYSTEM
// =========================
export async function runIdentityCorrectionSystem() {
  const state = await getInternalState();

  const drift = detectDrift(state);

  // =========================
  // EVENT
  // =========================
  if (drift > 0.6) {
    cognitiveEventBus.emit(
      createEvent("executive", {
        type: "identity_drift_high",
        drift,
      })
    );
  }

  // =========================
  // CORRECTION (SAFE INTERNAL STATE ONLY)
  // =========================
  if (drift > 0.3) {
    await updateInternalState({
      focus: Math.min(1, (state.focus ?? 0.5) + 0.05),
      stress: Math.max(0, (state.stress ?? 0.3) - 0.05),
      selfAwareness: Math.min(1, (state.selfAwareness ?? 0.5) + 0.03),
    });
  }

  // =========================
  // EVOLVE IDENTITY
  // =========================
  evolveIdentityLayer(state);

  return {
    drift,
    corrected: drift > 0.3,
    identity: identityCache,
  };
}