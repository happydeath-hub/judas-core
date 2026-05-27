import { runCognitiveKernel } from "@/lib/cognitiveOSKernel";
import { getInternalState } from "@/lib/internalState";
import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";

// =========================
// CONFIG
// =========================
let running = false;
let intervalId: any = null;

const BASE_INTERVAL = 5000; // 🐢 5s default stable mode

// =========================
// ADAPTIVE SPEED SYSTEM
// =========================
function calculateInterval(state: any) {
  const stress = state?.stress ?? 0.3;
  const focus = state?.focus ?? 0.5;
  const cognitiveLoad = state?.cognitiveLoad ?? 0.3;

  // 🐢 stress tinggi → lebih lambat
  if (stress > 0.7) return 8000;

  // ⚡ focus tinggi → lebih cepat
  if (focus > 0.7 && cognitiveLoad < 0.5) return 2000;

  // 🧠 balanced adaptive mode
  return BASE_INTERVAL - cognitiveLoad * 2000;
}

// =========================
// COGNITIVE TICK
// =========================
async function cognitiveTick() {
  try {
    const state = await getInternalState();

    const result = await runCognitiveKernel("__idle_thought__");

    cognitiveEventBus.emit(
      createEvent("attention", {
        type: "idle_cognition_tick",
        state,
        resultSummary: Object.keys(result.results),
      })
    );

    console.log(
      "[CognitiveTick]",
      "modules:",
      Object.keys(result.results)
    );

    // 🔁 reschedule dynamically
    const nextInterval = calculateInterval(state);

    if (intervalId) {
      clearInterval(intervalId);

      intervalId = setInterval(
        cognitiveTick,
        nextInterval
      );
    }
  } catch (err) {
    console.log("[CognitiveTick Error]", err);
  }
}

// =========================
// START SCHEDULER
// =========================
export function startCognitiveScheduler() {
  if (running) return;

  running = true;

  console.log("🧠 Cognitive Scheduler Starting...");

  intervalId = setInterval(cognitiveTick, BASE_INTERVAL);

  cognitiveEventBus.emit(
    createEvent("executive", {
      type: "scheduler_started",
    })
  );

  console.log("✅ Cognitive Scheduler Running");
}

// =========================
// STOP SCHEDULER
// =========================
export function stopCognitiveScheduler() {
  if (!running) return;

  running = false;

  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }

  cognitiveEventBus.emit(
    createEvent("executive", {
      type: "scheduler_stopped",
    })
  );

  console.log("🛑 Cognitive Scheduler Stopped");
}