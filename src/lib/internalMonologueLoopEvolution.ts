import { runAutonomousInternalMonologue } from "./autonomousInternalMonologue";
import { runMemoryGravitySystem } from "./memoryGravitySystem";
import { runCognitiveFieldDynamicsEngine } from "./cognitiveFieldDynamicsEngine";
import { runAutonomousObjectiveSynthesisEngine } from "./autonomousObjectiveSynthesisEngine";
import { getInternalState, updateInternalState } from "./internalState";

// =========================
// TYPES
// =========================
export type MonologueCycle = {
  cycleId: string;

  thought: string;

  nextSeed: string;

  stability: number;

  drift: number;

  intensity: number;
};

export type MonologueLoopResult = {
  cycles: MonologueCycle[];

  dominantFlow: string;

  loopStability: number;
};

// =========================
// HELPERS
// =========================
function id() {
  return `loop_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// MAIN LOOP ENGINE
// =========================
export async function runInternalMonologueLoopEvolution(
  seed: string,
  memories: any[],
  fieldInput: any,
  identity: any
): Promise<MonologueLoopResult> {

  const state = await getInternalState();

  const cycles: MonologueCycle[] = [];

  let currentSeed = seed;

  // kita buat 3-step internal cognition loop (prototype stabil)
  for (let i = 0; i < 3; i++) {

    // =========================
    // 1. MONOLOGUE GENERATION
    // =========================
    const monologue =
      await runAutonomousInternalMonologue(currentSeed);

    // =========================
    // 2. MEMORY GRAVITY INFLUENCE
    // =========================
    const memory = runMemoryGravitySystem(memories);

    // =========================
    // 3. FIELD DYNAMICS INFLUENCE
    // =========================
    const field =
      runCognitiveFieldDynamicsEngine(fieldInput);

    // =========================
    // 4. OBJECTIVE INFLUENCE
    // =========================
    const objective =
      runAutonomousObjectiveSynthesisEngine(
        memory,
        field,
        identity
      );

    // =========================
    // 5. LOOP STATE CALCULATION
    // =========================
    const stability =
      clamp(state.stability * (1 - field.driftVector.intensity * 0.3));

    const drift =
      clamp(field.driftVector.intensity);

    const intensity =
      clamp(monologue.cognitiveMomentum * objective.motivationPressure);

    // =========================
    // 6. NEXT SEED (CORE LOOP MECHANISM)
    // =========================
    currentSeed =
      `${monologue.dominantThought} -> ${objective.dominantObjective?.goal || "idle"}`;

    cycles.push({
      cycleId: id(),
      thought: monologue.dominantThought,
      nextSeed: currentSeed,
      stability,
      drift,
      intensity,
    });
  }

  // =========================
  // DOMINANT FLOW
  // =========================
  const dominantFlow =
    cycles[cycles.length - 1]?.nextSeed || seed;

  // =========================
  // LOOP STABILITY
  // =========================
  const loopStability =
    clamp(
      cycles.reduce((acc, c) => acc + c.stability, 0) /
        cycles.length
    );

  // =========================
  // FEEDBACK TO INTERNAL STATE
  // =========================
  await updateInternalState({
    focus: clamp(state.focus + loopStability * 0.02),

    cognitiveLoad: clamp(state.cognitiveLoad + 0.03),
  });

  return {
    cycles,
    dominantFlow,
    loopStability,
  };
}