import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";
import { getEmotionState } from "@/lib/emotionalCore";
import { getInternalState, updateInternalState } from "@/lib/internalState";
import { searchMemory } from "@/lib/memorySearch";

// =========================
// STATE
// =========================
let running = false;

let autonomyPressure = 0.4;
let lastGoal: string | null = null;

// =========================
// START AGENT
// =========================
export function startAutonomousAgentLayer() {
  if (running) return;

  running = true;

  console.log("🤖 Autonomous Agent Layer ONLINE");

  // trigger loop
  agentTick();
}

// =========================
// CORE AGENT LOOP
// =========================
async function agentTick() {
  if (!running) return;

  try {
    const [emotion, memory, internal] = await Promise.all([
      getEmotionState(),
      searchMemory("self"),
      getInternalState(),
    ]);

    const emotionalDrive = calculateDrive(emotion);
    autonomyPressure += emotionalDrive * 0.2;

    // =========================
    // STEP 1: GOAL GENERATION
    // =========================
    const goal = generateInternalGoal({
      emotion,
      memory,
      internal,
    });

    // =========================
    // STEP 2: GOAL CHANGE DETECTION
    // =========================
    const goalChanged = goal !== lastGoal;

    if (goalChanged) {
      lastGoal = goal;

      cognitiveEventBus.emit(
        createEvent("goal_update", {
          goal,
          autonomyPressure,
        })
      );
    }

    // =========================
    // STEP 3: SELF ACTION DECISION
    // =========================
    const action = decideAutonomousAction({
      goal,
      emotion,
      autonomyPressure,
    });

    // =========================
    // EMIT SELF-ACTION
    // =========================
    cognitiveEventBus.emit(
      createEvent("action", {
        autonomous: true,
        action,
        goal,
      })
    );

    // =========================
    // UPDATE INTERNAL STATE
    // =========================
    await updateInternalState({
      focus: Math.min(1, (internal?.focus ?? 0.5) + autonomyPressure * 0.01),
      selfAwareness: Math.min(1, (internal?.selfAwareness ?? 0.5) + 0.003),
    });

    // =========================
    // DECAY + STABILITY
    // =========================
    autonomyPressure *= 0.9;

  } catch (err) {
    console.log("[Agent Error]", err);
    autonomyPressure += 0.1;
  }

  // =========================
  // NEXT TICK (ADAPTIVE)
  // =========================
  const delay = calculateAgentDelay(autonomyPressure);

  setTimeout(agentTick, delay);
}

// =========================
// INTERNAL GOAL GENERATOR
// =========================
function generateInternalGoal({
  emotion,
  memory,
  internal,
}: any): string {
  const mood = emotion?.dominant ?? "neutral";

  if (mood === "stress") {
    return "stabilize_internal_state";
  }

  if ((memory?.length ?? 0) > 10) {
    return "compress_memory";
  }

  if ((internal?.focus ?? 0.5) < 0.4) {
    return "improve_focus";
  }

  return "maintain_coherence";
}

// =========================
// ACTION DECISION ENGINE
// =========================
function decideAutonomousAction({
  goal,
  emotion,
  autonomyPressure,
}: any): string {
  if (autonomyPressure > 0.8) {
    return "force_stabilization_cycle";
  }

  if (goal === "compress_memory") {
    return "run_memory_consolidation";
  }

  if (goal === "improve_focus") {
    return "run_attention_refocus";
  }

  if ((emotion?.stress ?? 0) > 0.7) {
    return "run_emotional_regulation";
  }

  return "idle_reflect";
}

// =========================
// DRIVE CALCULATION
// =========================
function calculateDrive(emotion: any): number {
  if (!emotion) return 0.3;

  const stress = emotion.stress ?? 0;
  const anger = emotion.anger ?? 0;
  const sadness = emotion.sadness ?? 0;

  return (stress + anger + sadness) / 3;
}

// =========================
// DELAY CONTROL
// =========================
function calculateAgentDelay(pressure: number): number {
  if (pressure < 0.3) return 6000;
  if (pressure < 0.7) return 3000;
  return 1200;
}

// =========================
// STOP
// =========================
export function stopAutonomousAgentLayer() {
  running = false;
  console.log("🤖 Autonomous Agent Layer OFFLINE");
}