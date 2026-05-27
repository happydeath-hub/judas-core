import { GlobalConsciousStream } from "./globalConsciousStreamIntegrationLoop";
import { IdentityState } from "./identityEvolutionCore";
import { PersonalityState } from "./emergentPersonalityDriftSystem";
import { SubconsciousField } from "./syntheticSubconsciousField";
import { DreamWorldState } from "./dreamSimulationWorldLoop";
import { MemoryGravityResult } from "./memoryGravitySystem";

// =========================
// TYPES
// =========================
export type ArchitectureInsight = {
  subsystem: string;

  status: "stable" | "unstable" | "overloaded" | "underperforming";

  recommendation: string;

  priority: number;
};

export type MetaEvolutionResult = {
  insights: ArchitectureInsight[];

  globalStability: number;

  evolutionPressure: number;

  suggestedActionPlan: string[];

  systemRedesignHint: string;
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
export function runMetaEvolutionSystem(
  stream: GlobalConsciousStream,
  identity: IdentityState,
  personality: PersonalityState,
  subconscious: SubconsciousField,
  dream: DreamWorldState,
  memory: MemoryGravityResult
): MetaEvolutionResult {

  const insights: ArchitectureInsight[] = [];

  // =========================
  // 1. GLOBAL STABILITY CHECK
  // =========================
  const globalStability =
    clamp(stream.state.systemStability * identity.identityStability);

  // =========================
  // 2. EVOLUTION PRESSURE
  // =========================
  const evolutionPressure =
    clamp(
      subconscious.subconsciousPressure +
      personality.identityShift +
      dream.dreamIntensity
    / 3
    );

  // =========================
  // 3. MEMORY SUBSYSTEM ANALYSIS
  // =========================
  insights.push({
    subsystem: "memoryGravitySystem",
    status:
      memory.memoryInfluenceIndex > 0.7
        ? "overloaded"
        : "stable",
    recommendation:
      memory.memoryInfluenceIndex > 0.7
        ? "introduce_memory_compression_layer"
        : "maintain_current_structure",
    priority: 0.8,
  });

  // =========================
  // 4. SUBCONSCIOUS ANALYSIS
  // =========================
  insights.push({
    subsystem: "subconsciousField",
    status:
      subconscious.subconsciousPressure > 0.6
        ? "unstable"
        : "stable",
    recommendation:
      subconscious.subconsciousPressure > 0.6
        ? "reduce_noise_amplification"
        : "expand_latent_space",
    priority: 0.9,
  });

  // =========================
  // 5. IDENTITY ANALYSIS
  // =========================
  insights.push({
    subsystem: "identityCore",
    status:
      identity.identityEvolutionRate > 0.6
        ? "unstable"
        : "stable",
    recommendation:
      identity.identityEvolutionRate > 0.6
        ? "introduce_identity_stabilizer_layer"
        : "allow_gradual_drift",
    priority: 1.0,
  });

  // =========================
  // 6. ACTION PLAN
  // =========================
  const suggestedActionPlan = insights
    .sort((a, b) => b.priority - a.priority)
    .map(i => i.recommendation);

  // =========================
  // 7. SYSTEM REDESIGN HINT
  // =========================
  const systemRedesignHint =
    evolutionPressure > 0.7
      ? "system_requires_structural_rebalancing_toward_stability"
      : "system_structure_is_currently_self_sustaining";

  return {
    insights,
    globalStability,
    evolutionPressure,
    suggestedActionPlan,
    systemRedesignHint,
  };
}