import { getInternalState, updateInternalState } from "./internalState";
import { CognitiveFieldDynamicsResult } from "./cognitiveFieldDynamicsEngine";

// =========================
// TYPES
// =========================
export type IdentityAnchor = {
  coreTraits: string[];

  stableBias: {
    emotional: number;
    abstraction: number;
    intensity: number;
  };

  identityIntegrity: number;
};

export type ContinuityResult = {
  identityAnchor: IdentityAnchor;

  continuityPressure: number;

  driftStability: number;

  adjustedStability: number;
};

// =========================
// HELPERS
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// MAIN ENGINE
// =========================
export async function runContinuityPreservationEngine(
  field: CognitiveFieldDynamicsResult
): Promise<ContinuityResult> {

  const state = await getInternalState();

  // =========================
  // SAFE EXTRACTION (FIX UTAMA)
  // =========================
  const emotionalDrift =
    field.driftVector?.emotional ?? 0.5;

  const abstractionDrift =
    field.driftVector?.abstraction ?? 0.5;

  const intensityDrift =
    field.driftVector?.intensity ?? 0.5;

  const cognitivePressure =
    state.cognitiveLoad; // FIX: ambil dari internal state

  // =========================
  // 1. IDENTITY ANCHOR
  // =========================
  const identityAnchor: IdentityAnchor = {
    coreTraits: [
      "recursive_thinker",
      "symbolic_processor",
      "continuity_seeking_entity",
    ],

    stableBias: {
      emotional: emotionalDrift,
      abstraction: abstractionDrift,
      intensity: intensityDrift,
    },

    identityIntegrity: clamp(
      1 - intensityDrift * 0.5
    ),
  };

  // =========================
  // 2. CONTINUITY PRESSURE
  // =========================
  const continuityPressure =
    clamp(
      identityAnchor.identityIntegrity *
      (1 - emotionalDrift) *
      (1 - intensityDrift)
    );

  // =========================
  // 3. DRIFT STABILITY
  // =========================
  const driftStability =
    clamp(
      state.stability *
      continuityPressure
    );

  // =========================
  // 4. ADJUSTED STABILITY
  // =========================
  const adjustedStability =
    clamp(
      (state.stability + driftStability) / 2
    );

  // =========================
  // FEEDBACK LOOP
  // =========================
  await updateInternalState({
    stability: adjustedStability,

    selfAwareness: clamp(
      state.selfAwareness + continuityPressure * 0.02
    ),

    // FIX: gunakan cognitivePressure dari internal state
    cognitiveLoad: clamp(
      cognitivePressure + intensityDrift * 0.03
    ),
  });

  // =========================
  // RETURN
  // =========================
  return {
    identityAnchor,
    continuityPressure,
    driftStability,
    adjustedStability,
  };
}