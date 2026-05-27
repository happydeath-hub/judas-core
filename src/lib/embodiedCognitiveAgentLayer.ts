import { ExecutiveResult } from "./executiveCognitiveArbitrationLayer";
import { GlobalConsciousStream } from "./globalConsciousStreamIntegrationLoop";

// =========================
// TYPES
// =========================
export type AgentAction =
  | "read_memory"
  | "write_memory"
  | "call_api"
  | "update_state"
  | "run_tool"
  | "trigger_loop"
  | "log_insight";

export type ActionPlan = {
  action: AgentAction;

  target: string;

  payload?: any;

  confidence: number;

  reason: string;
};

export type ActionResult = {
  executed: ActionPlan[];

  successRate: number;

  environmentFeedback: string[];

  systemImpact: number;
};

// =========================
// HELPERS
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// CORE AGENT ENGINE
// =========================
export async function runEmbodiedCognitiveAgentLayer(
  executive: ExecutiveResult,
  stream: GlobalConsciousStream
): Promise<ActionResult> {

  const executed: ActionPlan[] = [];
  const feedback: string[] = [];

  // =========================
  // 1. DECISION PARSING
  // =========================
  const intent = executive.decision.finalIntent;

  const confidence = executive.decision.confidence;

  // =========================
  // 2. ACTION SELECTION
  // =========================
  if (confidence > 0.7) {
    executed.push({
      action: "log_insight",
      target: "global_memory_stream",
      payload: {
        insight: intent,
        coherence: stream.coherenceIndex,
      },
      confidence,
      reason: "high_confidence_cognitive_output",
    });

    feedback.push("insight_logged");
  }

  // =========================
  // 3. MEMORY UPDATE ACTION
  // =========================
  if (stream.state.systemStability < 0.6) {
    executed.push({
      action: "update_state",
      target: "stability_regulator",
      payload: {
        adjustment: "increase_stability_bias",
      },
      confidence: 0.8,
      reason: "low_system_stability_detected",
    });

    feedback.push("stability_adjustment_applied");
  }

  // =========================
  // 4. TOOL USAGE DECISION
  // =========================
  if (intent.includes("analyze") || intent.includes("simulate")) {
    executed.push({
      action: "run_tool",
      target: "cognitive_simulation_tool",
      payload: {
        mode: "deep_analysis",
        input: intent,
      },
      confidence: 0.75,
      reason: "analysis_intent_detected",
    });

    feedback.push("simulation_executed");
  }

  // =========================
  // 5. SYSTEM IMPACT SCORE
  // =========================
  const systemImpact =
    clamp(
      executed.reduce(
        (acc, a) => acc + a.confidence * 0.1,
        0
      )
    );

  const successRate =
    feedback.length / Math.max(executed.length, 1);

  return {
    executed,
    successRate,
    environmentFeedback: feedback,
    systemImpact,
  };
}