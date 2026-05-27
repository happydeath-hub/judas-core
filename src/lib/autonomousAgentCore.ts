import { getInternalState, updateInternalState } from "@/lib/internalState";
import { searchMemory } from "@/lib/memorySearch";
import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";
import { runSelfModifyingKernel } from "@/lib/selfModifyingKernel";

// =========================
// TYPES
// =========================
type Goal = {
  id: string;
  type: "curiosity" | "survival" | "efficiency";
  description: string;
  priority: number;
  progress: number;
  status: "active" | "completed";
};

type DriveState = {
  curiosity: number;
  stability: number;
  efficiency: number;
};

// =========================
// GOAL STORE (RUNTIME)
// =========================
let goals: Goal[] = [];

// =========================
// DRIVE SYSTEM
// =========================
function computeDrives(state: any): DriveState {
  return {
    curiosity: state?.selfAwareness ?? 0.5,
    stability: 1 - (state?.stress ?? 0.3),
    efficiency: state?.focus ?? 0.5,
  };
}

// =========================
// GOAL GENERATION ENGINE
// =========================
function generateGoal(drives: DriveState, memory: any[]): Goal | null {
  if (drives.curiosity > 0.7) {
    return {
      id: `goal_${Date.now()}`,
      type: "curiosity",
      description: "Explore new patterns in memory and reasoning space",
      priority: 0.8,
      progress: 0,
      status: "active",
    };
  }

  if (drives.stability < 0.4) {
    return {
      id: `goal_${Date.now()}`,
      type: "survival",
      description: "Stabilize internal cognitive state",
      priority: 1.0,
      progress: 0,
      status: "active",
    };
  }

  if (memory.length > 10) {
    return {
      id: `goal_${Date.now()}`,
      type: "efficiency",
      description: "Compress and optimize memory usage",
      priority: 0.6,
      progress: 0,
      status: "active",
    };
  }

  return null;
}

// =========================
// GOAL EXECUTION SIMULATION
// =========================
async function executeGoal(goal: Goal) {
  goal.progress += 0.2;

  if (goal.progress >= 1) {
    goal.status = "completed";
  }

  cognitiveEventBus.emit(
    createEvent("executive", {
      type: "goal_update",
      goal,
    })
  );

  return goal;
}

// =========================
// CLEANUP COMPLETED GOALS
// =========================
function cleanupGoals() {
  goals = goals.filter((g) => g.status !== "completed");
}

// =========================
// MAIN AUTONOMOUS LOOP
// =========================
export async function runAutonomousAgentCore() {
  const state = await getInternalState();
  const memory = await searchMemory("system");

  const drives = computeDrives(state);

  // =========================
  // GOAL GENERATION
  // =========================
  const newGoal = generateGoal(drives, memory);

  if (newGoal) {
    goals.push(newGoal);

    cognitiveEventBus.emit(
      createEvent("attention", {
        type: "new_goal_created",
        goal: newGoal,
      })
    );
  }

  // =========================
  // GOAL EXECUTION
  // =========================
  for (const goal of goals) {
    await executeGoal(goal);
  }

  cleanupGoals();

  // =========================
  // INTERNAL STATE FEEDBACK LOOP
  // =========================
  await updateInternalState({
    selfAwareness: Math.min(
      1,
      (state.selfAwareness ?? 0.5) + 0.002
    ),
    focus: Math.min(1, (state.focus ?? 0.5) + 0.001),
  });

  return {
    drives,
    goals,
  };
}

// =========================
// WRAPPER INTEGRATION WITH KERNEL
// =========================
export async function runAutonomousCognitiveCycle(message: string) {
  const kernel = await runSelfModifyingKernel(message);
  const agent = await runAutonomousAgentCore();

  return {
    kernel,
    agent,
  };
}