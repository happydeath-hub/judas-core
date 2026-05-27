import { cognitiveEventBus, CognitiveEventType } from "@/lib/cognitiveEventBus";

/**
 * Simple guard supaya tidak double-init di Next.js (hot reload / route reload)
 */
let initialized = false;

/**
 * Normalisasi event name supaya fleksibel
 * (ini penting karena sistem kamu masih berkembang)
 */
function normalizeEventType(type: string): CognitiveEventType | null {
  switch (type) {
    case "memory":
    case "emotion":
    case "reasoning":
    case "planning":
    case "tool":
    case "action":
    case "attention":
    case "executive":
    case "world_model":
    case "meta_cognition":
      return type as CognitiveEventType;

    // alias compatibility (biar tidak crash saat masih evolve)
    case "meta":
      return "meta_cognition";

    case "world":
      return "world_model";

    default:
      return null;
  }
}

export function initCognitiveSystem() {
  if (initialized) return;

  initialized = true;

  console.log("🧠 Cognitive System Booting...");

  // =========================
  // CORE EVENT LISTENERS
  // =========================

  const safeOn = (type: string, label?: string) => {
    const normalized = normalizeEventType(type);
    if (!normalized) return;

    cognitiveEventBus.on(normalized, (e) => {
      console.log(`[EVENT:${label ?? normalized}]`, e.payload);
    });
  };

  // Core system events
  safeOn("memory", "memory");
  safeOn("emotion", "emotion");
  safeOn("reasoning", "reasoning");
  safeOn("planning", "planning");
  safeOn("tool", "tool");
  safeOn("action", "action");
  safeOn("attention", "attention");
  safeOn("executive", "executive");
  safeOn("meta_cognition", "meta_cognition");

  // alias support (biar tidak error dari expansion system lama)
  safeOn("meta", "meta_alias");
  safeOn("world", "world_alias");

  console.log("✅ Cognitive System Ready");
}