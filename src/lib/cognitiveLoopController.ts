import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";
import { getInternalState, updateInternalState } from "@/lib/internalState";
import { runAttentionEngine } from "@/lib/attentionEngine";
import { runExecutiveDecisionLayer } from "@/lib/executiveDecisionLayer";
import { getEmotionState } from "@/lib/emotionalCore";
import { searchMemory } from "@/lib/memorySearch";

// =========================
// STATE
// =========================
let running = false;
let cognitivePressure = 0;

// =========================
// START CONTROLLER
// =========================
export function startCognitiveLoopController() {
  if (running) return;

  running = true;

  console.log("🧠 Cognitive Loop v2 ONLINE (event-driven)");

  // =========================
  // EVENT: EMOTION SPIKE → PRESSURE UP
  // =========================
  cognitiveEventBus.on("emotion", (event) => {
    const intensity = event.payload?.intensity ?? 0.5;

    cognitivePressure += intensity * 0.4;
    clampPressure();

    maybeTriggerLoop("emotion_spike");
  });

  // =========================
  // EVENT: MEMORY LOAD → PRESSURE UP
  // =========================
  cognitiveEventBus.on("memory", (event) => {
    const count = event.payload?.count ?? 0;

    if (count > 3) {
      cognitivePressure += 0.2;
    }

    clampPressure();
    maybeTriggerLoop("memory_load");
  });

  // =========================
  // EVENT: ATTENTION OVERLOAD
  // =========================
  cognitiveEventBus.on("attention", (event) => {
    const load = event.payload?.cognitiveLoad ?? 0;

    cognitivePressure += load * 0.5;

    clampPressure();
    maybeTriggerLoop("attention_shift");
  });
}

// =========================
// CORE LOOP EXECUTION
// =========================
async function cognitiveTick(reason: string) {
  try {
    const [emotion, internalState] = await Promise.all([
      getEmotionState(),
      getInternalState(),
    ]);

    const attention = await runAttentionEngine("loop_v2");
    const executive = await runExecutiveDecisionLayer("loop_v2");

    const memory = await searchMemory("system");

    // =========================
    // EMIT REACTIVE STATE
    // =========================
    cognitiveEventBus.emit(
      createEvent("attention", {
        cognitiveLoad: cognitivePressure,
        reason,
        activeSystems: attention?.activeSystems ?? [],
      })
    );

    cognitiveEventBus.emit(
      createEvent("executive", {
        mode: executive?.executiveMode,
        pressure: cognitivePressure,
      })
    );

    cognitiveEventBus.emit(
      createEvent("memory", {
        count: memory?.length ?? 0,
      })
    );

    // =========================
    // UPDATE INTERNAL STATE
    // =========================
    await updateInternalState({
      focus: Math.min(1, (internalState?.focus ?? 0.5) + cognitivePressure * 0.01),
      cognitiveLoad: cognitivePressure,
      selfAwareness: Math.min(1, (internalState?.selfAwareness ?? 0.5) + 0.002),
    });

    // decay pressure after thinking
    cognitivePressure *= 0.6;
  } catch (err) {
    console.log("[Loop v2 error]", err);
  }
}

// =========================
// TRIGGER ENGINE
// =========================
function maybeTriggerLoop(reason: string) {
  // threshold logic
  if (cognitivePressure < 0.4) return;

  // overload mode → instant loop
  if (cognitivePressure > 0.8) {
    cognitiveTick(reason);
    return;
  }

  // reactive delay
  setTimeout(() => {
    cognitiveTick(reason);
  }, 800);
}

// =========================
// UTIL
// =========================
function clampPressure() {
  cognitivePressure = Math.max(0, Math.min(1, cognitivePressure));
}

// =========================
// STOP
// =========================
export function stopCognitiveLoopController() {
  running = false;
  console.log("🧠 Cognitive Loop v2 STOPPED");
}