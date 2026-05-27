import { getInternalState, updateInternalState } from "./internalState";

import { runAutonomousInternalMonologue } from "./autonomousInternalMonologue";
import { runDreamRecursionEngine } from "./dreamRecursionEngine";
import { runSyntheticImaginationEngine } from "./syntheticImaginationEngine";
import { runInternalNarrativeGenerator } from "./internalNarrativeGenerator";

import { getEmotionState } from "./emotionalCore";

import {
  normalizeMonologue,
  normalizeDream,
  normalizeImagination,
  normalizeNarrative,
} from "./cognitiveSignalAdapter";

// =========================
// TYPES
// =========================
export type UnifiedCognitiveField = {
  timestamp: number;
  dominantSignal: string;
  emotionalBias: number;
  cognitivePressure: number;
  stabilityIndex: number;
};

// =========================
// HELPERS
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

function avg(values: number[]) {
  return values.reduce((a, b) => a + b, 0) / values.length;
}

// =========================
// ENGINE
// =========================
export async function runCognitiveStateSyncEngine(
  trigger: string = "system_tick"
) {
  const internal = await getInternalState();
  const emotion = await getEmotionState();

  const [monologue, dream, imagination, narrative] =
    await Promise.all([
      runAutonomousInternalMonologue(trigger),
      runDreamRecursionEngine(trigger),
      runSyntheticImaginationEngine(trigger),
      runInternalNarrativeGenerator(trigger),
    ]);

  // =========================
  // NORMALIZATION
  // =========================
  const signals = [
    normalizeMonologue(monologue),
    normalizeDream(dream),
    normalizeImagination(imagination),
    normalizeNarrative(narrative),
  ];

  // =========================
  // DOMINANT SIGNAL
  // =========================
  const dominant =
    signals.reduce((a, b) =>
      a.intensity > b.intensity ? a : b
    );

  const emotionalBias = avg([
    emotion?.curiosity || 0.5,
    emotion?.empathy || 0.5,
  ]);

  const cognitivePressure =
    internal.cognitiveLoad;

  const stabilityIndex =
    internal.stability;

  const field: UnifiedCognitiveField = {
    timestamp: Date.now(),
    dominantSignal: dominant.primary,
    emotionalBias,
    cognitivePressure,
    stabilityIndex,
  };

  await updateInternalState({
    focus: clamp(internal.focus + dominant.intensity * 0.05),
  });

  return {
    field,
    signals,
  };
}