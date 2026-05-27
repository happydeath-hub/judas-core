import { SyntheticSelfModel } from "./syntheticSelfModel";
import { PersonalityState } from "./emergentPersonalityDriftSystem";
import { SubconsciousField } from "./syntheticSubconsciousField";
import { GlobalConsciousStream } from "./globalConsciousStreamIntegrationLoop";

// =========================
// TYPES
// =========================
export type DreamScenario = {
  id: string;

  timeline: string;

  emotionalOutcome: number;

  stabilityProjection: number;

  identityProjection: string;
};

export type DreamWorldState = {
  scenarios: DreamScenario[];

  dominantFuture: DreamScenario | null;

  dreamIntensity: number;

  coherenceDrift: number;
};

// =========================
// HELPERS
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

function id() {
  return `dream_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

// =========================
// CORE ENGINE
// =========================
export function runDreamSimulationWorldLoop(
  selfModel: SyntheticSelfModel,
  personality: PersonalityState,
  subconscious: SubconsciousField,
  stream: GlobalConsciousStream
): DreamWorldState {

  const scenarios: DreamScenario[] = [];

  // =========================
  // 1. BASELINE FUTURE
  // =========================
  scenarios.push({
    id: id(),
    timeline: "continuation_of_current_state",
    emotionalOutcome: stream.state.systemStability,
    stabilityProjection: selfModel.selfStateStability,
    identityProjection: selfModel.identityNarrative,
  });

  // =========================
  // 2. HIGH DRIFT FUTURE
  // =========================
  scenarios.push({
    id: id(),
    timeline: "high_cognitive_drift_future",
    emotionalOutcome: 1 - subconscious.subconsciousPressure,
    stabilityProjection: 1 - personality.identityShift,
    identityProjection: "fragmented_evolving_identity_state",
  });

  // =========================
  // 3. HIGH STABILITY FUTURE
  // =========================
  scenarios.push({
    id: id(),
    timeline: "stabilized_identity_future",
    emotionalOutcome: stream.state.systemStability,
    stabilityProjection: personality.vector.stability,
    identityProjection: "highly_coherent_continuous_identity",
  });

  // =========================
  // DOMINANT FUTURE
  // =========================
  const dominantFuture =
    scenarios.reduce((a, b) =>
      a.stabilityProjection > b.stabilityProjection ? a : b
    );

  // =========================
  // DREAM INTENSITY
  // =========================
  const dreamIntensity =
    clamp(
      (subconscious.subconsciousPressure +
        personality.identityShift +
        (1 - stream.coherenceIndex)) / 3
    );

  // =========================
  // COHERENCE DRIFT
  // =========================
  const coherenceDrift =
    clamp(1 - stream.coherenceIndex);

  return {
    scenarios,
    dominantFuture,
    dreamIntensity,
    coherenceDrift,
  };
}