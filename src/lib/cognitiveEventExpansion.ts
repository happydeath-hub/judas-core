import {
  cognitiveEventBus,
  createEvent,
  CognitiveEvent,
} from "@/lib/cognitiveEventBus";

// =========================
// EXPANSION ENGINE STATE
// =========================
let expansionEnabled = true;

// =========================
// START SYSTEM
// =========================
export function startEventExpansionSystem() {
  console.log("🧠 Event Expansion System ACTIVE");

  cognitiveEventBus.on("attention", handleAttentionExpansion);
  cognitiveEventBus.on("emotion", handleEmotionExpansion);
  cognitiveEventBus.on("memory", handleMemoryExpansion);
  cognitiveEventBus.on("meta_cognition", handleMetaExpansion);
}

// =========================
// ATTENTION EXPANSION
// =========================
function handleAttentionExpansion(event: CognitiveEvent) {
  const payload = event.payload ?? {};

  if (payload.stress > 0.7) {
    cognitiveEventBus.emit(
      createEvent("meta_cognition", {
        type: "stress_escalation",
        reason: "high_attention_stress",
      })
    );
  }

  if (payload.focus < 0.3) {
    cognitiveEventBus.emit(
      createEvent("attention", {
        type: "focus_correction",
        action: "refocus_system",
      })
    );
  }
}

// =========================
// EMOTION EXPANSION
// =========================
function handleEmotionExpansion(event: CognitiveEvent) {
  const payload = event.payload ?? {};

  if (payload.frustration > 0.6) {
    cognitiveEventBus.emit(
      createEvent("reasoning", {
        type: "emotional_reframing",
        trigger: "frustration_detected",
      })
    );
  }

  if (payload.emotionalStability < 0.4) {
    cognitiveEventBus.emit(
      createEvent("meta_cognition", {
        type: "emotional_rebalance",
      })
    );
  }
}

// =========================
// MEMORY EXPANSION
// =========================
function handleMemoryExpansion(event: CognitiveEvent) {
  const payload = event.payload ?? {};

  if (payload.count > 10) {
    cognitiveEventBus.emit(
      createEvent("planning", {
        type: "memory_overload_restructure",
      })
    );
  }
}

// =========================
// META EXPANSION
// =========================
function handleMetaExpansion(event: CognitiveEvent) {
  const payload = event.payload ?? {};

  if (payload.type === "background_meta_tick") {
    cognitiveEventBus.emit(
      createEvent("attention", {
        type: "meta_attention_shift",
      })
    );
  }
}

// =========================
// STOP SYSTEM
// =========================
export function stopEventExpansionSystem() {
  expansionEnabled = false;
  console.log("🧠 Event Expansion System STOPPED");
}