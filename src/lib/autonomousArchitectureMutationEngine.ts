import { MetaEvolutionResult } from "./metaEvolutionSystem";

// =========================
// TYPES
// =========================
export type ArchitectureMutation = {
  type: "inject" | "merge" | "prune" | "rewire" | "tune";

  target: string;

  payload?: any;

  reason: string;

  confidence: number;
};

export type MutationResult = {
  appliedMutations: ArchitectureMutation[];

  mutationPressure: number;

  systemAfterState: string;

  stabilityDelta: number;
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
export function runAutonomousArchitectureMutationEngine(
  meta: MetaEvolutionResult
): MutationResult {

  const appliedMutations: ArchitectureMutation[] = [];

  const mutationPressure = clamp(meta.evolutionPressure);

  // =========================
  // 1. PRUNE OVERLOADED SYSTEMS
  // =========================
  meta.insights.forEach((insight) => {
    if (insight.status === "overloaded") {
      appliedMutations.push({
        type: "prune",
        target: insight.subsystem,
        reason: insight.recommendation,
        confidence: insight.priority,
      });
    }
  });

  // =========================
  // 2. MERGE STABLE BUT REDUNDANT SYSTEMS
  // =========================
  const stableSystems = meta.insights.filter(
    (i) => i.status === "stable"
  );

  if (stableSystems.length > 2) {
    appliedMutations.push({
      type: "merge",
      target: stableSystems.map((s) => s.subsystem).join("+"),
      reason: "reduce_redundant_cognitive_layers",
      confidence: 0.7,
    });
  }

  // =========================
  // 3. INJECT STABILIZER IF PRESSURE HIGH
  // =========================
  if (mutationPressure > 0.7) {
    appliedMutations.push({
      type: "inject",
      target: "stability_regulator_layer",
      reason: "system_over_evolution_risk_detected",
      confidence: 0.9,
    });
  }

  // =========================
  // 4. FLOW REWIRE IF INSTABILITY
  // =========================
  if (meta.globalStability < 0.5) {
    appliedMutations.push({
      type: "rewire",
      target: "global_flow_pipeline",
      reason: "improve_coherence_flow",
      confidence: 0.8,
    });
  }

  // =========================
  // 5. SYSTEM STATE AFTER MUTATION
  // =========================
  const stabilityDelta =
    appliedMutations.reduce(
      (acc, m) => acc + m.confidence * 0.05,
      0
    );

  const systemAfterState =
    mutationPressure > 0.7
      ? "adaptive_restructuring_active"
      : "stable_evolution_continuing";

  return {
    appliedMutations,
    mutationPressure,
    systemAfterState,
    stabilityDelta,
  };
}