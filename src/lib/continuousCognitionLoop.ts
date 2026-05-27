import { getInternalState, updateInternalState } from "@/lib/internalState";
import { getEmotionState } from "@/lib/emotionalCore";
import { searchMemory } from "@/lib/memorySearch";
import { runMetaCognition } from "@/lib/metaCognitionEngine";
import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";

// =========================
// CONFIG
// =========================
const TICK_INTERVAL_MS = 5000; // stable mode

// =========================
// STATE
// =========================
let running = false;
let tickCount = 0;

// =========================
// START LOOP
// =========================
export function startContinuousCognitionLoop() {
  if (running) return;

  running = true;
  console.log("🧠 Continuous Cognition Loop STARTED");

  loop();
}

// =========================
// STOP LOOP
// =========================
export function stopContinuousCognitionLoop() {
  running = false;
  console.log("🧠 Continuous Cognition Loop STOPPED");
}

// =========================
// MAIN LOOP
// =========================
async function loop() {
  if (!running) return;

  tickCount++;

  try {
    const [state, emotion, memory] = await Promise.all([
      getInternalState(),
      getEmotionState(),
      searchMemory("reflection"),
    ]);

    const meta = await runMetaCognition("background_cycle");

    // =========================
    // SAFE STATE UPDATE (NO NEW FIELDS)
    // =========================
    const currentFocus = state?.focus ?? 0.5;
    const currentStress = state?.stress ?? 0.3;
    const currentAwareness = state?.selfAwareness ?? 0.5;

    let focusDelta = 0;
    let stressDelta = 0;

    // slow drift
    if (tickCount % 3 === 0) {
      focusDelta = -0.01;
    }

    if ((memory?.length ?? 0) > 20) {
      stressDelta = 0.02;
    }

    await updateInternalState({
      focus: clamp(currentFocus + focusDelta),
      stress: clamp(currentStress + stressDelta),
      selfAwareness: clamp(currentAwareness + 0.002),
    });

    // =========================
    // EVENT: ATTENTION
    // =========================
    cognitiveEventBus.emit(
      createEvent("attention", {
        type: "background_tick",
        tick: tickCount,
        focus: currentFocus + focusDelta,
        stress: currentStress + stressDelta,
      })
    );

    // =========================
    // EVENT: META (RARE)
    // =========================
    if (tickCount % 5 === 0) {
      cognitiveEventBus.emit(
        createEvent("meta_cognition", {
          type: "background_meta_tick",
          summary: meta.summary,
        })
      );
    }
  } catch (err) {
    console.log("[ContinuousLoop Error]", err);
  }

  setTimeout(loop, TICK_INTERVAL_MS);
}

// =========================
// UTIL
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}