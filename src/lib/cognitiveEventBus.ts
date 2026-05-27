// src/lib/cognitiveEventBus.ts

// =========================
// EXPANDED EVENT TYPES (FIXED)
// =========================
export type CognitiveEventType =
  | "memory"
  | "emotion"
  | "reasoning"
  | "planning"
  | "tool"
  | "action"
  | "meta_cognition"
  | "attention"
  | "executive"
  | "world_model"

  // =========================
  // 🧠 NEW EXPANSION LAYER
  // =========================
  | "meta"
  | "state_update"
  | "system_update"
  | "reflection"
  | "instinct"
  | "learning"
  | "goal_update"
  | "self_model"
  | "error"
  | "warning"
  | "feedback";

// =========================
// EVENT STRUCTURE
// =========================
export type CognitiveEvent = {
  id: string;
  type: CognitiveEventType;
  timestamp: number;
  payload: any;
  source: string;
};

// =========================
// LISTENER TYPE
// =========================
type Listener = (event: CognitiveEvent) => void;

// =========================
// EVENT BUS CORE
// =========================
class CognitiveEventBus {
  private listeners: Map<CognitiveEventType, Listener[]> = new Map();

  emit(event: CognitiveEvent) {
    const subs = this.listeners.get(event.type) || [];

    for (const fn of subs) {
      try {
        fn(event);
      } catch (err) {
        console.log("event handler error:", err);
      }
    }
  }

  on(type: CognitiveEventType, listener: Listener) {
    const existing = this.listeners.get(type) || [];
    existing.push(listener);
    this.listeners.set(type, existing);
  }

  off(type: CognitiveEventType, listener: Listener) {
    const existing = this.listeners.get(type) || [];
    this.listeners.set(
      type,
      existing.filter((l) => l !== listener)
    );
  }

  emitBatch(events: CognitiveEvent[]) {
    for (const e of events) {
      this.emit(e);
    }
  }
}

// =========================
// SINGLETON
// =========================
export const cognitiveEventBus = new CognitiveEventBus();

// =========================
// EVENT FACTORY (SAFE)
// =========================
export function createEvent(
  type: CognitiveEventType,
  payload: any,
  source = "system"
): CognitiveEvent {
  return {
    id: `${type}_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2)}`,

    type,

    payload,

    source,

    timestamp: Date.now(),
  };
}