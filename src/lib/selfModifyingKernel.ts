import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";
import { getInternalState, updateInternalState } from "@/lib/internalState";
import { runCognitiveKernel } from "@/lib/cognitiveOSKernel";

// =========================
// TYPES
// =========================
type ModuleConfig = {
  name: string;
  enabled: boolean;
  priority: number;
  aggressiveness: number;
};

type KernelConfig = {
  modules: Record<string, ModuleConfig>;
};

// =========================
// RUNTIME CONFIG (SELF-MODIFIABLE LAYER)
// =========================
let kernelConfig: KernelConfig = {
  modules: {
    identity: {
      name: "identity",
      enabled: true,
      priority: 100,
      aggressiveness: 0.3,
    },
    attention: {
      name: "attention",
      enabled: true,
      priority: 90,
      aggressiveness: 0.5,
    },
    society: {
      name: "society",
      enabled: true,
      priority: 80,
      aggressiveness: 0.7,
    },
    meta: {
      name: "meta",
      enabled: true,
      priority: 70,
      aggressiveness: 0.6,
    },
  },
};

// =========================
// SELF ANALYSIS ENGINE
// =========================
async function analyzeKernelHealth(state: any) {
  const stress = state?.stress ?? 0.3;
  const load = state?.cognitiveLoad ?? 0.3;
  const awareness = state?.selfAwareness ?? 0.5;

  const instability = stress * 0.6 + load * 0.4;

  return {
    instability,
    needsOptimization: instability > 0.6,
    safeMode: instability > 0.8,
    recommendedAggressiveness: 1 - instability,
  };
}

// =========================
// SELF MODIFICATION ENGINE
// =========================
function applySelfModifications(analysis: any) {
  const modules = kernelConfig.modules;

  for (const key in modules) {
    const mod = modules[key];

    // 🧠 reduce aggressiveness if unstable
    if (analysis.safeMode) {
      mod.aggressiveness *= 0.7;
      mod.priority = Math.max(50, mod.priority - 10);
    }

    // ⚡ optimize if stable
    if (!analysis.needsOptimization) {
      mod.aggressiveness = Math.min(1, mod.aggressiveness + 0.05);
      mod.priority = Math.min(120, mod.priority + 2);
    }

    // 🧯 clamp
    mod.aggressiveness = Math.max(0, Math.min(1, mod.aggressiveness));
  }
}

// =========================
// MODULE FILTER (HOT PATCH LAYER)
// =========================
export function getActiveKernelConfig(): KernelConfig {
  return kernelConfig;
}

// =========================
// SELF EVOLUTION CYCLE
// =========================
export async function runSelfModificationCycle() {
  const state = await getInternalState();

  const analysis = await analyzeKernelHealth(state);

  applySelfModifications(analysis);

  await updateInternalState({
    selfAwareness: Math.min(
      1,
      (state.selfAwareness ?? 0.5) + 0.005
    ),
  });

  cognitiveEventBus.emit(
    createEvent("executive", {
      type: "kernel_self_modification",
      analysis,
      config: kernelConfig,
    })
  );

  return {
    analysis,
    config: kernelConfig,
  };
}

// =========================
// PATCHED KERNEL EXECUTION
// =========================
export async function runSelfModifyingKernel(message: string) {
  const base = await runCognitiveKernel(message);

  const config = kernelConfig.modules;

  // 🧠 inject config influence into results
  const patchedResults: any = {};

  for (const key in base.results) {
    const mod = config[key];

    if (!mod?.enabled) continue;

    patchedResults[key] = {
      ...base.results[key],

      // 🔥 behavior modulation
      aggressiveness: mod.aggressiveness,
      priority: mod.priority,
    };
  }

  return {
    ...base,
    results: patchedResults,
    kernelConfig,
  };
}