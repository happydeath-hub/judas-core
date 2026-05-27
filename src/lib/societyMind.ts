import { getInternalState } from "@/lib/internalState";
import { getEmotionState } from "@/lib/emotionalCore";
import { searchMemory } from "@/lib/memorySearch";

// =========================
// TYPES
// =========================
export type SocietyMindResult = {
  decision: string;
  confidence: number;
  internalDialogue: string;
  votes: Record<string, any>;
  dominantMind: string;
};

// =========================
// UTIL
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// 🧠 REASONING MIND
// =========================
function reasoningMind(state: any, memory: any[]) {
  const score = clamp(0.5 + (state.focus ?? 0.5) * 0.5);

  return {
    vote: "reason",
    confidence: score,
    reasoning: "Logical structure evaluation of input context",
  };
}

// =========================
// ❤️ EMOTION MIND
// =========================
function emotionalMind(emotion: any) {
  const stability = emotion?.emotionalStability ?? 0.5;
  const score = clamp(stability);

  return {
    vote: "empathize",
    confidence: score,
    reasoning: "Emotional resonance and affective alignment",
  };
}

// =========================
// ⚡ INSTINCT MIND
// =========================
function instinctMind(state: any) {
  const stress = state?.stress ?? 0.3;

  const score = clamp(1 - stress);

  return {
    vote: "act_fast",
    confidence: score,
    reasoning: "Fast heuristic survival-based response",
  };
}

// =========================
// 🎯 PLANNER MIND
// =========================
function plannerMind(memory: any[]) {
  const memoryPressure = Math.min((memory?.length ?? 0) / 20, 1);
  const score = clamp(memoryPressure);

  return {
    vote: "plan",
    confidence: score,
    reasoning: "Long-term optimization and strategy formation",
  };
}

// =========================
// MAIN SOCIETY MIND
// =========================
export async function runSocietyMind(
  message: string
): Promise<SocietyMindResult> {
  const [state, emotion, memory] = await Promise.all([
    getInternalState(),
    getEmotionState(),
    searchMemory(message),
  ]);

  // =========================
  // COLLECT MIND OUTPUTS
  // =========================
  const minds = {
    reasoning: reasoningMind(state, memory),
    emotion: emotionalMind(emotion),
    instinct: instinctMind(state),
    planner: plannerMind(memory),
  };

  // =========================
  // VOTING SYSTEM
  // =========================
  const entries = Object.entries(minds) as [
    string,
    { vote: string; confidence: number; reasoning: string }
  ][];

  const sorted = entries.sort(
    (a, b) => b[1].confidence - a[1].confidence
  );

  const winner = sorted[0];

  const dominantMind = winner[0];
  const decision = winner[1].vote;
  const confidence = winner[1].confidence;

  // =========================
  // INTERNAL DIALOGUE
  // =========================
  const internalDialogue = `
🧠 REASONING: ${minds.reasoning.reasoning}
❤️ EMOTION: ${minds.emotion.reasoning}
⚡ INSTINCT: ${minds.instinct.reasoning}
🎯 PLANNER: ${minds.planner.reasoning}

➡ FINAL DECISION: ${decision}
➡ DOMINANT MIND: ${dominantMind}
`.trim();

  return {
    decision,
    confidence,
    votes: minds,
    internalDialogue,
    dominantMind,
  };
}