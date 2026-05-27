import { getInternalState, updateInternalState } from "@/lib/internalState";
import { getEmotionState } from "@/lib/emotionalCore";
import { searchMemory } from "@/lib/memorySearch";
import { runReasoning } from "@/lib/reasoningEngine";
import { generatePlan } from "@/lib/planningEngine";
import { runActionLoop } from "@/lib/actionLoop";
import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";

// =========================
// STATE
// =========================
let running = false;
let cycle = 0;

// =========================
// START AGENT
// =========================
export function startAutonomousAgentRuntime() {
  if (running) return;

  running = true;
  console.log("🤖 Autonomous Agent Runtime STARTED");

  loop();
}

// =========================
// STOP AGENT
// =========================
export function stopAutonomousAgentRuntime() {
  running = false;
  console.log("🤖 Autonomous Agent Runtime STOPPED");
}

// =========================
// MAIN LOOP
// =========================
async function loop() {
  if (!running) return;

  cycle++;

  try {
    // =========================
    // 1. SITUATION SCAN
    // =========================
    const [state, emotion, memory] = await Promise.all([
      getInternalState(),
      getEmotionState(),
      searchMemory("agent_scan"),
    ]);

    const stress = state?.stress ?? 0.3;
    const focus = state?.focus ?? 0.5;

    // =========================
    // 2. INTENT GENERATION
    // =========================
    let intent = "observe";

    if (stress > 0.7) intent = "stabilize";
    else if (focus < 0.4) intent = "refocus";
    else if (memory?.length > 15) intent = "organize_memory";
    else if (cycle % 5 === 0) intent = "explore";

    // =========================
    // EVENT: INTENT
    // =========================
    cognitiveEventBus.emit(
      createEvent("executive", {
        type: "autonomous_intent",
        intent,
        cycle,
      })
    );

    // =========================
    // 3. DECISION ENGINE
    // =========================
    let actionResult: any = null;

    switch (intent) {
      case "stabilize":
        await updateInternalState({
          stress: clamp(stress - 0.05),
        });
        break;

      case "refocus":
        await updateInternalState({
          focus: clamp(focus + 0.05),
        });
        break;

      case "organize_memory":
        actionResult = await runReasoning("organize internal memory patterns");
        break;

      case "explore":
        actionResult = await generatePlan("autonomous exploration");
        break;

      default:
        break;
    }

    // =========================
    // 4. ACTION EXECUTION (OPTIONAL)
    // =========================
    if (intent === "explore" || intent === "organize_memory") {
      await runActionLoop(["memory_optimizer"], "autonomous_action");
    }

    // =========================
    // 5. SELF REFLECTION
    // =========================
    await updateInternalState({
      selfAwareness: clamp((state?.selfAwareness ?? 0.5) + 0.002),
    });

    // =========================
    // EVENT: ACTION DONE
    // =========================
    cognitiveEventBus.emit(
      createEvent("action", {
        type: "autonomous_cycle",
        intent,
        success: true,
        result: actionResult ?? null,
      })
    );
  } catch (err) {
    console.log("[AutonomousAgent Error]", err);
  }

  setTimeout(loop, 2000); // ⚡ lebih agresif dari cognition loop
}

// =========================
// UTIL
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}