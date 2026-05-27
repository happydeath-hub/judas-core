import { cognitiveEventBus } from "@/lib/cognitiveEventBus";
import { runIdentityCorrectionSystem } from "@/lib/identityPersistenceCore";
import { runSocietyMind } from "@/lib/societyMind";
import { runMetaCognition } from "@/lib/metaCognitionEngine";
import { runAttentionEngine } from "@/lib/attentionEngine";
import { getInternalState } from "@/lib/internalState";

// =========================
// TYPES
// =========================
export type CognitiveModule = {
  name: string;
  priority: number;
  enabled: boolean;
  run: (context: CognitiveContext) => Promise<any>;
};

export type CognitiveContext = {
  message: string;
  state: any;
  timestamp: number;
  signals: Record<string, any>;
};

// =========================
// MODULE REGISTRY
// =========================
const modules: CognitiveModule[] = [];

// =========================
// REGISTER MODULE
// =========================
export function registerModule(module: CognitiveModule) {
  modules.push(module);
  modules.sort((a, b) => b.priority - a.priority);
}

// =========================
// CORE MODULES
// =========================

// 🧠 Identity Stability
registerModule({
  name: "identity",
  priority: 100,
  enabled: true,
  run: async () => {
    return await runIdentityCorrectionSystem();
  },
});

// 🧠 Attention System
registerModule({
  name: "attention",
  priority: 90,
  enabled: true,
  run: async ({ message }) => {
    return await runAttentionEngine(message);
  },
});

// 🧠 Society Mind (multi-agent voting)
registerModule({
  name: "society",
  priority: 80,
  enabled: true,
  run: async ({ message }) => {
    return await runSocietyMind(message);
  },
});

// 🧠 Meta Cognition
registerModule({
  name: "meta",
  priority: 70,
  enabled: true,
  run: async ({ message }) => {
    return await runMetaCognition(message);
  },
});

// =========================
// KERNEL EXECUTION LOOP
// =========================
export async function runCognitiveKernel(message: string) {
  const state = await getInternalState();

  const context: CognitiveContext = {
    message,
    state,
    timestamp: Date.now(),
    signals: {},
  };

  const results: Record<string, any> = {};

  for (const module of modules) {
    if (!module.enabled) continue;

    try {
      const result = await module.run(context);

      results[module.name] = result;

      // 🧠 broadcast event
      cognitiveEventBus.emit({
        id: `${module.name}_${Date.now()}`,
        type: "executive",
        timestamp: Date.now(),
        source: "cognitiveOSKernel",
        payload: {
          module: module.name,
          result,
        },
      });
    } catch (err) {
      console.log(`[Kernel Error:${module.name}]`, err);
    }
  }

  return {
    context,
    results,
  };
}