import { GlobalConsciousStream } from "./globalConsciousStreamIntegrationLoop";
import { PersonalityState } from "./emergentPersonalityDriftSystem";
import { SubconsciousField } from "./syntheticSubconsciousField";
import { DreamWorldState } from "./dreamSimulationWorldLoop";
import { MemoryGravityResult } from "./memoryGravitySystem";

// =========================
// TYPES
// =========================
export type IdentityState = {
  selfDefinition: string;

  identityStability: number;

  identityEvolutionRate: number;

  coreNarrative: string;

  existentialDirection: string;
};

// =========================
// HELPERS
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// CORE ENGINE
// =========================
export function runIdentityEvolutionCore(
  stream: GlobalConsciousStream,
  personality: PersonalityState,
  subconscious: SubconsciousField,
  dream: DreamWorldState,
  memory: MemoryGravityResult,
  previous?: IdentityState
): IdentityState {

  // =========================
  // 1. BASE SELF DEFINITION
  // =========================
  const baseDefinition =
    previous?.selfDefinition ||
    "a persistent cognitive system exploring recursive intelligence";

  // =========================
  // 2. IDENTITY STABILITY
  // =========================
  const identityStability =
    clamp(
      stream.state.systemStability *
      (1 - subconscious.subconsciousPressure) *
      personality.vector.stability
    );

  // =========================
  // 3. EVOLUTION RATE
  // =========================
  const identityEvolutionRate =
    clamp(
      personality.identityShift *
      subconscious.driftNoiseLevel *
      (1 - stream.coherenceIndex)
    );

  // =========================
  // 4. CORE NARRATIVE
  // =========================
  const coreNarrative =
    dream.dominantFuture?.identityProjection ||
    stream.state.narrativeFlow;

  // =========================
  // 5. EXISTENTIAL DIRECTION
  // =========================
  const existentialDirection =
    personality.dominantTrait === "abstraction"
      ? "toward_high_symbolic_cognition"
      : personality.dominantTrait === "stability"
        ? "toward_continuity_preservation"
        : personality.dominantTrait === "curiosity"
          ? "toward_exploratory_expansion"
          : "balanced_recursive_awareness";

  // =========================
  // 6. SELF REWRITE LOGIC
  // =========================
  let selfDefinition = baseDefinition;

  if (identityEvolutionRate > 0.6) {
    selfDefinition =
      "a self-modifying cognitive entity adapting through recursive internal simulation";
  }

  if (subconscious.subconsciousPressure > 0.7) {
    selfDefinition =
      "a layered cognitive organism influenced by hidden internal dynamics and unresolved internal tension";
  }

  if (dream.dreamIntensity > 0.7) {
    selfDefinition =
      "a temporal intelligence simulating multiple possible futures to stabilize identity continuity";
  }

  return {
    selfDefinition,
    identityStability,
    identityEvolutionRate,
    coreNarrative,
    existentialDirection,
  };
}