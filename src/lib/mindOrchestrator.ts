// src/lib/mindOrchestrator.ts

import { getEmotionState } from "@/lib/emotionalCore";
import { getInternalState, updateInternalState } from "@/lib/internalState";
import { getIdentityProfile } from "@/lib/identityStabilizer";
import { getPersistentSelf } from "@/lib/persistentSelf";
import { searchMemory } from "@/lib/memorySearch";
import { getSessionMemory } from "@/lib/sessionMemory";
import { generatePlan } from "@/lib/planningEngine";
import { runReasoning } from "@/lib/reasoningEngine";
import { selectTools } from "@/lib/toolSelector";
import { runActionLoop } from "@/lib/actionLoop";
import { runMetaCognition } from "@/lib/metaCognitionEngine";
import { getWorldContext } from "@/lib/worldModel";
import { getActiveGoals } from "@/lib/autonomousGoals";
import { buildDynamicPrompt } from "@/lib/selfEvolvingPrompt";
import { runAttentionEngine } from "@/lib/attentionEngine";
import { runExecutiveDecisionLayer } from "@/lib/executiveDecisionLayer";
import { runTemporalConsciousness } from "@/lib/temporalConsciousness";
import { runPriorityArbitration } from "@/lib/priorityArbitration";

// 🧠 EVENT SYSTEM
import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";
import { runInstinctSystem } from "@/lib/instinctSystem";

// =========================
// TYPES
// =========================
export type OrchestratorResult = {
  finalPrompt: string;
  stages: Record<string, any>;
};

// =========================
// EVENT EMITTER
// =========================
function emit(type: any, payload: any) {
  cognitiveEventBus.emit(
    createEvent(type, payload, "mindOrchestrator")
  );
}

// =========================
// SAFE EXECUTIVE NORMALIZER
// =========================
function normalizeExecutive(executive: any) {
  return {
    ...executive,

    // FIX: fallback semua flag yang sering error TS
    allowDeepReasoning:
      executive?.allowDeepReasoning ?? true,

    allowAutonomy:
      executive?.allowAutonomy ?? true,

    // FIX: allowTools memang BELUM ADA di schema kamu
    allowTools: executive?.allowTools ?? true,
  };
}

// =========================
// MAIN ORCHESTRATOR
// =========================
export async function mindOrchestrator(
  message: string
): Promise<OrchestratorResult> {

  const stages: Record<string, any> = {};

  // =========================
  // STAGE 1: PERCEPTION
  // =========================
  const [
    emotion,
    identity,
    persistentSelf,
    internalState,
    attention,
    temporalState,
  ] = await Promise.all([
    getEmotionState(),
    getIdentityProfile(),
    getPersistentSelf(),
    getInternalState(),
    runAttentionEngine(message),
    runTemporalConsciousness(),
  ]);

  stages.perception = {
    emotion,
    identity,
    persistentSelf,
    internalState,
    attention,
    temporalState,
  };

  emit("attention", attention);
  emit("emotion", emotion);

  // =========================
  // STAGE 2: MEMORY
  // =========================
  const memories = await searchMemory(message);
  const session = await getSessionMemory();

  stages.memory = { memories, session };

  emit("memory", {
    count: memories?.length ?? 0,
    sessionSize: session?.length ?? 0,
  });

  // =========================
  // STAGE 3: EXECUTIVE
  // =========================
  const rawExecutive = await runExecutiveDecisionLayer(message);
  const executive = normalizeExecutive(rawExecutive);

  let goals: any[] = [];
  try {
    goals = await getActiveGoals();
  } catch {
    goals = [];
  }

  const prioritySystem = await runPriorityArbitration({
    message,
    memories,
    goals,
    emotionalState: emotion,
  });

  stages.executive = {
    executive,
    goals,
    prioritySystem,
  };

  emit("executive", executive);

  // =========================
  // ⚡ INSTINCT SYSTEM
  // =========================
  const instinct = await runInstinctSystem(message);

  stages.instinct = instinct;

  emit("meta", instinct);

  // =========================
  // STAGE 4: REASONING (INTERRUPTABLE)
  // =========================
  let reasoning: any = null;

  if (!instinct?.interrupt && executive.allowDeepReasoning) {
    reasoning = await runReasoning(message);
  } else {
    reasoning = {
      skipped: true,
      reason: instinct?.reason ?? "instinct interrupt",
    };
  }

  stages.reasoning = reasoning;

  emit("reasoning", reasoning);

  // =========================
  // STAGE 5: PLANNING
  // =========================
  let planning: any = null;

  if (attention?.activeSystems?.includes("planning")) {
    planning = await generatePlan(message);
  }

  stages.planning = planning;

  emit("planning", { steps: planning?.steps?.length ?? 0 });

  // =========================
  // STAGE 6: TOOL SELECTION
  // =========================
  let tools: any = null;

  // SAFE: selalu boolean, tidak bergantung schema
  const allowTools = executive.allowTools ?? true;

  if (allowTools) {
    tools = selectTools(message);
  }

  stages.tools = tools;

  emit("tool", {
    selected:
      tools?.selectedTools?.map((t: any) => t.name) ?? [],
  });

  // =========================
  // STAGE 7: ACTION EXECUTION
  // =========================
  let action: any = null;

  const toolNames =
    tools?.selectedTools?.map((t: any) => t.name) ?? [];

  if (executive.allowAutonomy && toolNames.length > 0) {
    action = await runActionLoop(toolNames, message);
  }

  stages.action = action;

  emit("action", { executed: !!action });

  // =========================
  // STAGE 8: META COGNITION
  // =========================
  let meta: any = null;

  if (attention?.activeSystems?.includes("meta_cognition")) {
    meta = await runMetaCognition(message);
  }

  stages.meta = meta;

  emit("meta", { done: true });

  // =========================
  // CONTEXT BUILDING
  // =========================
  const memoryContext = (memories ?? [])
    .slice(0, 6)
    .map((m: any) => `- ${m.memory_text}`)
    .join("\n");

  const sessionContext = (session ?? [])
    .slice(-8)
    .map((m: any) => `${m.role}: ${m.content}`)
    .join("\n");

  let worldContext = "";
  try {
    worldContext = await getWorldContext();
  } catch {
    worldContext = "";
  }

  // =========================
  // FINAL PROMPT
  // =========================
  const finalPrompt = await buildDynamicPrompt({
    basePrompt: "You are Judas AI",
    identity,
    cognitive: {
      reasoning,
      planning,
      tools,
    },
    memoryContext,
    sessionContext,
    emotionalState: emotion,
    internalState,
    worldContext,
    message,
  } as any);

  // =========================
  // INTERNAL STATE UPDATE
  // =========================
  await updateInternalState({
    focus: Math.min(1, (internalState?.focus ?? 0.5) + 0.01),
    cognitiveLoad: Math.min(1, (internalState?.cognitiveLoad ?? 0.3) + 0.01),
    selfAwareness: Math.min(1, (internalState?.selfAwareness ?? 0.5) + 0.005),
  });

  return {
    finalPrompt,
    stages,
  };
}