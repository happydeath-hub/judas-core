import { GlobalConsciousStream } from "./globalConsciousStreamIntegrationLoop";
import { ExecutiveResult } from "./executiveCognitiveArbitrationLayer";

// =========================
// TYPES
// =========================
export type AgentVote = {
  agent: string;

  score: number;

  reasoning: string;
};

export type SocietyDecision = {
  finalDecision: string;

  consensusScore: number;

  conflictLevel: number;

  breakdown: AgentVote[];
};

// =========================
// HELPERS
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// CORE SOCIETY ENGINE
// =========================
export function runMultiAgentInternalSociety(
  executive: ExecutiveResult,
  stream: GlobalConsciousStream
): SocietyDecision {

  const intent = executive.decision.finalIntent;

  // =========================
  // 1. LOGIC AGENT
  // =========================
  const logicVote: AgentVote = {
    agent: "logic",
    score: clamp(executive.decision.confidence + 0.1),
    reasoning: "maximize_consistency_and_stability",
  };

  // =========================
  // 2. EXPLORATION AGENT
  // =========================
  const explorationVote: AgentVote = {
    agent: "exploration",
    score: clamp(1 - stream.state.systemStability),
    reasoning: "prefer_novelty_and_drift_when_system_allows",
  };

  // =========================
  // 3. MEMORY AGENT
  // =========================
  const memoryVote: AgentVote = {
    agent: "memory",
    score: clamp(stream.state.identityCoherence),
    reasoning: "preserve_continuity_and_past_alignment",
  };

  // =========================
  // 4. EMOTION AGENT
  // =========================
  const emotionVote: AgentVote = {
    agent: "emotion",
    score: clamp(stream.state.systemStability * 0.8),
    reasoning: "minimize_internal_tension",
  };

  // =========================
  // 5. CONFLICT LEVEL
  // =========================
  const scores = [
    logicVote.score,
    explorationVote.score,
    memoryVote.score,
    emotionVote.score,
  ];

  const max = Math.max(...scores);
  const min = Math.min(...scores);

  const conflictLevel = clamp(max - min);

  // =========================
  // 6. CONSENSUS
  // =========================
  const consensusScore =
    clamp(
      (logicVote.score +
        memoryVote.score +
        emotionVote.score +
        explorationVote.score) / 4
    );

  // =========================
  // 7. FINAL EXECUTIVE RESOLUTION
  // =========================
  const finalDecision =
    conflictLevel > 0.6
      ? "request_stabilization_before_action"
      : intent;

  return {
    finalDecision,
    consensusScore,
    conflictLevel,
    breakdown: [
      logicVote,
      explorationVote,
      memoryVote,
      emotionVote,
    ],
  };
}