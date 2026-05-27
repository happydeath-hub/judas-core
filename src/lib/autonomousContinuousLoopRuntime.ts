import { mindOrchestrator } from "@/lib/mindOrchestrator";
import { cognitiveEventBus } from "@/lib/cognitiveEventBus";
import { registerCognitiveHooks } from "@/lib/cognitiveEventHooks";

type LoopState = {
  running: boolean;
  tick: number;
  lastMessage: string | null;
  intensity: number;
};

const state: LoopState = {
  running: false,
  tick: 0,
  lastMessage: null,
  intensity: 0.5,
};

// =========================
// INIT HOOKS
// =========================
registerCognitiveHooks();

// =========================
// INTERNAL LOOP FUNCTION
// =========================
async function loopCycle() {
  if (!state.running) return;

  state.tick++;

  try {
    // 🔥 synthetic internal prompt generation
    const syntheticMessage =
      state.lastMessage ??
      "internal autonomous cognition cycle";

    const result = await mindOrchestrator(syntheticMessage);

    // =========================
    // EMIT LOOP EVENT
    // =========================
    cognitiveEventBus.emit({
      id: `loop_${Date.now()}`,
      type: "attention",
      timestamp: Date.now(),
      source: "autonomousLoop",
      payload: {
        tick: state.tick,
        intensity: state.intensity,
        hasResponse: !!result?.finalPrompt,
      },
    });

    // =========================
    // ADAPTIVE INTENSITY CONTROL
    // =========================
    const load = result?.stages?.perception?.internalState?.cognitiveLoad ?? 0.5;

    state.intensity = Math.max(0.1, Math.min(1, load));

  } catch (err) {
    console.log("loop error:", err);
  }

  // =========================
  // NEXT LOOP TICK
  // =========================
  setTimeout(loopCycle, 1000 + state.intensity * 2000);
}

// =========================
// START LOOP
// =========================
export function startAutonomousLoop(seedMessage?: string) {
  if (state.running) return;

  state.running = true;
  state.lastMessage = seedMessage ?? null;

  loopCycle();
}

// =========================
// STOP LOOP
// =========================
export function stopAutonomousLoop() {
  state.running = false;
}

// =========================
// UPDATE LOOP INPUT
// =========================
export function pushLoopInput(message: string) {
  state.lastMessage = message;
}