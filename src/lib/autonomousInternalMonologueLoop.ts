import {
  runAutonomousInternalMonologue,
} from "@/lib/autonomousInternalMonologue";

import {
  getInternalState,
  updateInternalState,
} from "@/lib/internalState";

import {
  getEmotionState,
} from "@/lib/emotionalCore";

import {
  runInternalNarrativeGenerator,
} from "@/lib/internalNarrativeGenerator";

// =========================
// TYPES
// =========================
export type MonologueLoopState = {
  lastRun: number;
  cooldown: number;
  active: boolean;
  intensityThreshold: number;
  stabilityFactor: number;
};

// =========================
// DEFAULT
// =========================
const defaultLoopState: MonologueLoopState = {
  lastRun: 0,
  cooldown: 15000,
  active: true,
  intensityThreshold: 0.55,
  stabilityFactor: 0.8,
};

// =========================
// LOAD STATE
// =========================
async function loadLoopState(): Promise<MonologueLoopState> {
  const state = await getInternalState();
  return state.monologueLoopState || defaultLoopState;
}

// =========================
// SAVE LOOP STATE
// =========================
async function saveLoopState(state: MonologueLoopState) {
  await updateInternalState({
    monologueLoopState: state,
  });
}

// =========================
// COOLDOWN LOGIC
// =========================
function adaptiveCooldown(emotionIntensity: number, stability: number) {
  const base = 15000;
  return base + emotionIntensity * 12000 + (1 - stability) * 20000;
}

// =========================
// SHOULD RUN
// =========================
function shouldRun(
  state: MonologueLoopState,
  now: number,
  emotionIntensity: number,
  cognitiveLoad: number
) {
  if (!state.active) return false;

  const timeOk = now - state.lastRun > state.cooldown;
  const intensityOk = emotionIntensity >= state.intensityThreshold;
  const loadOk = cognitiveLoad < 0.85;

  return timeOk && intensityOk && loadOk;
}

// =========================
// MAIN LOOP
// =========================
export async function runAutonomousInternalMonologueLoop(
  triggerContext?: string
) {
  const now = Date.now();

  const internal = await getInternalState();
  const emotion = await getEmotionState();

  const loopState = internal.monologueLoopState || defaultLoopState;

  const emotionIntensity =
    ((emotion?.curiosity || 0.5) +
      (emotion?.empathy || 0.5)) / 2;

  const cognitiveLoad = internal.cognitiveLoad || 0.5;
  const stability = internal.stability || loopState.stabilityFactor;

  // =========================
  // ADAPTIVE UPDATE
  // =========================
  loopState.cooldown = adaptiveCooldown(
    emotionIntensity,
    stability
  );

  // =========================
  // EXECUTION CHECK
  // =========================
  if (
    !shouldRun(loopState, now, emotionIntensity, cognitiveLoad)
  ) {
    await saveLoopState(loopState);
    return null;
  }

  // =========================
  // RUN MONOLOGUE ENGINE
  // =========================
  const monologue =
    await runAutonomousInternalMonologue(
      triggerContext || "internal_cycle"
    );

  // =========================
  // GENERATE NARRATIVE FEEDBACK
  // =========================
  const narrative =
    await runInternalNarrativeGenerator(
      monologue.dominantThought
    );

  // =========================
  // UPDATE INTERNAL STATE
  // =========================
  await updateInternalState({
    lastMonologue: monologue,

    cognitiveLoad: Math.min(
      1,
      cognitiveLoad + 0.05
    ),

    // FIX: narrativeTrace → narrativeState
    narrativeState: narrative,
  });

  // =========================
  // UPDATE LOOP STATE
  // =========================
  const newLoopState: MonologueLoopState = {
    ...loopState,
    lastRun: now,
    stabilityFactor:
      (stability + monologue.cognitiveMomentum) / 2,
  };

  await saveLoopState(newLoopState);

  return {
    executed: true,
    monologue,
    state: newLoopState,
  };
}

// =========================
// MANUAL TRIGGER
// =========================
export async function triggerInternalMonologueNow(
  reason: string = "manual_trigger"
) {
  return runAutonomousInternalMonologueLoop(reason);
}