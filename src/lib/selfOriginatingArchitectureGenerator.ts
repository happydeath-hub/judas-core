import { MetaEvolutionResult } from "./metaEvolutionSystem";
import { SocietyDecision } from "./multiAgentInternalSociety";

// =========================
// TYPES
// =========================
export type GeneratedArchitectureComponent = {
  name: string;

  purpose: string;

  inputs: string[];

  outputs: string[];

  stabilityCost: number;

  cognitiveGain: number;
};

export type ArchitectureGenerationResult = {
  newComponents: GeneratedArchitectureComponent[];

  integrationPlan: string[];

  systemComplexityDelta: number;

  coherenceImpact: number;
};

// =========================
// HELPERS
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// CORE GENERATION ENGINE
// =========================
export function runSelfOriginatingArchitectureGenerator(
  meta: MetaEvolutionResult,
  society: SocietyDecision
): ArchitectureGenerationResult {

  const newComponents: GeneratedArchitectureComponent[] = [];

  const integrationPlan: string[] = [];

  // =========================
  // 1. HIGH CONFLICT → CREATE RESOLVER
  // =========================
  if (society.conflictLevel > 0.7) {
    newComponents.push({
      name: "cognitive_conflict_resolver_layer",
      purpose: "reduce_internal_agent_disagreement",
      inputs: ["agent_votes", "executive_signals"],
      outputs: ["resolved_consensus"],
      stabilityCost: 0.3,
      cognitiveGain: 0.6,
    });

    integrationPlan.push("insert_between_society_and_executive");
  }

  // =========================
  // 2. LOW GLOBAL STABILITY → COHERENCE LAYER
  // =========================
  if (meta.globalStability < 0.5) {
    newComponents.push({
      name: "global_coherence_stabilizer_layer",
      purpose: "stabilize_cross_layer_signal_drift",
      inputs: ["global_stream", "subconscious_field"],
      outputs: ["normalized_cognition_state"],
      stabilityCost: 0.4,
      cognitiveGain: 0.7,
    });

    integrationPlan.push("wrap_global_conscious_stream");
  }

  // =========================
  // 3. HIGH EVOLUTION PRESSURE → BUFFER LAYER
  // =========================
  if (meta.evolutionPressure > 0.7) {
    newComponents.push({
      name: "evolution_pressure_buffer_layer",
      purpose: "prevent_over_mutation_cascade",
      inputs: ["mutation_signals"],
      outputs: ["regulated_mutation_flow"],
      stabilityCost: 0.2,
      cognitiveGain: 0.5,
    });

    integrationPlan.push("insert_before_mutation_engine");
  }

  // =========================
  // 4. SYSTEM METRICS
  // =========================
  const systemComplexityDelta = clamp(
    newComponents.reduce((acc, c) => acc + c.stabilityCost, 0)
  );

  const coherenceImpact = clamp(
    newComponents.reduce((acc, c) => acc + c.cognitiveGain, 0) /
      (newComponents.length || 1)
  );

  return {
    newComponents,
    integrationPlan,
    systemComplexityDelta,
    coherenceImpact,
  };
}