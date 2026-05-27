// =========================
// COGNITIVE CONTRACT LAYER
// =========================

export type CognitiveEventType =
  | "memory_activation"
  | "emotion_shift"
  | "goal_update"
  | "attention_shift"
  | "reasoning_spike"
  | "identity_drift"
  | "subconscious_echo"
  | "planning_update"
  | "tool_trigger"
  | "reflection_cycle";

export type CognitiveEvent = {
  id: string;

  type: CognitiveEventType;

  source: string;

  intensity: number;

  payload?: any;

  timestamp: number;
};

// =========================
// UNIFIED MIND STATE
// =========================
export type UnifiedMindState = {
  // CORE CONSCIOUSNESS
  consciousness: number; // 0–1

  coherence: number; // stabilitas internal sistem

  identityStability: number; // stabilitas self model

  cognitiveLoad: number; // beban pemrosesan

  emotionalField: number; // agregasi emosi

  attentionFocus: number; // fokus utama

  narrativeFlow: number; // kelancaran internal narrative

  goalPressure: number; // tekanan tujuan

  subconsciousActivity: number; // aktivitas bawah sadar

  temporalContinuity: number; // rasa “berlanjutnya diri”

  autonomyLevel: number; // tingkat kemandirian keputusan

  lastUpdated: number;
};

// =========================
// DEFAULT STATE
// =========================
export const DEFAULT_MIND_STATE: UnifiedMindState = {
  consciousness: 0.5,
  coherence: 0.6,
  identityStability: 0.6,
  cognitiveLoad: 0.3,
  emotionalField: 0.5,
  attentionFocus: 0.5,
  narrativeFlow: 0.5,
  goalPressure: 0.4,
  subconsciousActivity: 0.3,
  temporalContinuity: 0.5,
  autonomyLevel: 0.4,
  lastUpdated: Date.now(),
};

// =========================
// EVENT FACTORY
// =========================
export function createCognitiveEvent(
  type: CognitiveEventType,
  source: string,
  intensity: number,
  payload?: any
): CognitiveEvent {
  return {
    id: `evt_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    type,
    source,
    intensity: Math.max(0, Math.min(1, intensity)),
    payload,
    timestamp: Date.now(),
  };
}

// =========================
// MIND FUSION ENGINE
// =========================
export function fuseMindState(
  current: UnifiedMindState,
  events: CognitiveEvent[]
): UnifiedMindState {
  let state = { ...current };

  for (const event of events) {
    const i = event.intensity;

    switch (event.type) {
      case "memory_activation":
        state.cognitiveLoad += i * 0.05;
        state.narrativeFlow += i * 0.03;
        break;

      case "emotion_shift":
        state.emotionalField += i * 0.08;
        state.coherence -= i * 0.02;
        break;

      case "goal_update":
        state.goalPressure += i * 0.1;
        state.attentionFocus += i * 0.05;
        break;

      case "attention_shift":
        state.attentionFocus += i * 0.1;
        state.coherence -= i * 0.01;
        break;

      case "reasoning_spike":
        state.consciousness += i * 0.07;
        state.cognitiveLoad += i * 0.05;
        break;

      case "identity_drift":
        state.identityStability -= i * 0.1;
        state.temporalContinuity -= i * 0.05;
        break;

      case "subconscious_echo":
        state.subconsciousActivity += i * 0.1;
        state.narrativeFlow += i * 0.04;
        break;

      case "planning_update":
        state.goalPressure += i * 0.06;
        break;

      case "tool_trigger":
        state.cognitiveLoad += i * 0.08;
        state.autonomyLevel += i * 0.02;
        break;

      case "reflection_cycle":
        state.consciousness += i * 0.05;
        state.identityStability += i * 0.03;
        state.coherence += i * 0.02;
        break;
    }
  }

  // clamp semua nilai
  for (const k of Object.keys(state) as (keyof UnifiedMindState)[]) {
    if (k !== "lastUpdated") {
      state[k] = Math.max(0, Math.min(1, state[k])) as any;
    }
  }

  state.lastUpdated = Date.now();

  return state;
}