import {
  cognitiveEventBus,
  CognitiveEvent,
} from "@/lib/cognitiveEventBus";

import { getEmotionState } from "@/lib/emotionalCore";
import { updateEmotionState } from "@/lib/emotionalCore";
import { updateInternalState } from "@/lib/internalState";

// =========================
// EVENT PAYLOAD TYPES
// =========================
type EmotionPayload = {
  happiness: number;
  frustration: number;
  emotionalStability: number;
};

type MemoryPayload = {
  count: number;
  sessionSize?: number;
};

type ReasoningPayload = {
  complexity: number;
  strategy?: string;
};

type ToolPayload = {
  selected: string[];
};

type ActionPayload = {
  executed: boolean;
};

type AttentionPayload = {
  activeSystems?: string[];
  cognitiveLoad?: number;
};

type MetaPayload = {
  done: boolean;
  timestamp?: number;
};

// =========================
// SAFE CAST HELPER
// =========================
function asType<T>(payload: unknown): T {
  return (payload ?? {}) as T;
}

// =========================
// REGISTER HOOKS
// =========================
export function registerCognitiveHooks() {
  // =========================
  // EMOTION HOOK
  // =========================
  cognitiveEventBus.on("emotion", async (event: CognitiveEvent) => {
    const data = asType<EmotionPayload>(event.payload);
    const current = await getEmotionState();

    if (typeof data.happiness === "number") {
      await updateEmotionState({
        happiness: Math.min(1, current.happiness + 0.01),
      });
    }

    if (typeof data.frustration === "number") {
      await updateEmotionState({
        frustration: Math.max(0, current.frustration - 0.01),
      });
    }

    if (typeof data.emotionalStability === "number") {
      await updateEmotionState({
        emotionalStability: Math.min(
          1,
          current.emotionalStability + 0.005
        ),
      });
    }
  });

  // =========================
  // MEMORY HOOK
  // =========================
  cognitiveEventBus.on("memory", (event: CognitiveEvent) => {
    const data = asType<MemoryPayload>(event.payload);

    console.log("[Memory]", {
      count: data.count,
      sessionSize: data.sessionSize,
    });
  });

  // =========================
  // REASONING HOOK
  // =========================
  cognitiveEventBus.on("reasoning", (event: CognitiveEvent) => {
    const data = asType<ReasoningPayload>(event.payload);

    console.log("[Reasoning]", {
      complexity: data.complexity,
      strategy: data.strategy,
    });
  });

  // =========================
  // TOOL HOOK
  // =========================
  cognitiveEventBus.on("tool", (event: CognitiveEvent) => {
    const data = asType<ToolPayload>(event.payload);

    console.log("[Tools Selected]", data.selected);
  });

  // =========================
  // ACTION HOOK
  // =========================
  cognitiveEventBus.on("action", (event: CognitiveEvent) => {
    const data = asType<ActionPayload>(event.payload);

    console.log("[Action]", {
      executed: data.executed,
    });
  });

  // =========================
  // ATTENTION HOOK
  // =========================
  cognitiveEventBus.on("attention", (event: CognitiveEvent) => {
    const data = asType<AttentionPayload>(event.payload);

    updateInternalState({
      focus: data.cognitiveLoad ?? 0.5,
    });
  });

  // =========================
  // META COGNITION HOOK (FIXED NAME)
  // =========================
  cognitiveEventBus.on("meta_cognition", (event: CognitiveEvent) => {
    const data = asType<MetaPayload>(event.payload);

    console.log("[Meta Cognition]", {
      done: data.done,
      timestamp: data.timestamp,
    });
  });
}