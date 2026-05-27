import { MemoryGravityResult } from "./memoryGravitySystem";
import { IdentityAnchor } from "./continuityPreservationEngine";
import { CognitiveFieldDynamicsResult } from "./cognitiveFieldDynamicsEngine";

// =========================
// TYPES
// =========================
export type SyntheticObjective = {
  id: string;

  goal: string;

  priority: number;

  origin: string[];

  stabilityRequirement: number;

  createdAt: number;
};

export type ObjectiveSynthesisResult = {
  objectives: SyntheticObjective[];

  dominantObjective: SyntheticObjective | null;

  motivationPressure: number;
};

// =========================
// HELPERS
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

function id() {
  return `obj_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

// =========================
// MAIN ENGINE
// =========================
export function runAutonomousObjectiveSynthesisEngine(
  memory: MemoryGravityResult,
  field: CognitiveFieldDynamicsResult,
  identity: IdentityAnchor
): ObjectiveSynthesisResult {

  const objectives: SyntheticObjective[] = [];

  // =========================
  // 1. MEMORY-DRIVEN OBJECTIVE
  // =========================
  if (memory.dominantMemory) {
    objectives.push({
      id: id(),
      goal: `resolve_memory: ${memory.dominantMemory.content}`,
      priority: memory.dominantMemory.gravity,
      origin: ["memory_gravity"],
      stabilityRequirement: 0.6,
      createdAt: Date.now(),
    });
  }

  // =========================
  // 2. IDENTITY STABILIZATION OBJECTIVE
  // =========================
  const identityDrift =
    1 - identity.identityIntegrity;

  if (identityDrift > 0.3) {
    objectives.push({
      id: id(),
      goal: "stabilize_identity_continuity",
      priority: identityDrift,
      origin: ["identity_anchor"],
      stabilityRequirement: 0.8,
      createdAt: Date.now(),
    });
  }

  // =========================
  // 3. FIELD DRIVEN OBJECTIVE
  // =========================
  if (field.dominantAttractor) {
    objectives.push({
      id: id(),
      goal: `follow_cognitive_attractor: ${field.dominantAttractor.primary}`,
      priority: field.dominantAttractor.intensity,
      origin: ["field_dynamics"],
      stabilityRequirement: 0.5,
      createdAt: Date.now(),
    });
  }

  // =========================
  // 4. DRIFT CORRECTION OBJECTIVE
  // =========================
  const driftPressure =
    field.driftVector.intensity;

  if (driftPressure > 0.6) {
    objectives.push({
      id: id(),
      goal: "reduce_cognitive_instability",
      priority: driftPressure,
      origin: ["drift_control"],
      stabilityRequirement: 0.7,
      createdAt: Date.now(),
    });
  }

  // =========================
  // DOMINANT OBJECTIVE
  // =========================
  const dominantObjective =
    objectives.reduce((a, b) =>
      a.priority > b.priority ? a : b,
      objectives[0] || null
    );

  // =========================
  // MOTIVATION PRESSURE
  // =========================
  const motivationPressure =
    clamp(
      objectives.reduce(
        (acc, o) => acc + o.priority,
        0
      ) / (objectives.length || 1)
    );

  return {
    objectives,
    dominantObjective,
    motivationPressure,
  };
}