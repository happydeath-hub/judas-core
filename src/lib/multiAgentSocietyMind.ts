import { getInternalState } from "@/lib/internalState";
import { searchMemory } from "@/lib/memorySearch";
import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";

// =========================
// TYPES
// =========================
type AgentVote = {
  name: string;
  decision: string;
  confidence: number;
  reasoning: string;
};

type SocietyResult = {
  finalDecision: string;
  winner: AgentVote;
  votes: AgentVote[];
  internalDialogue: string;
};

// =========================
// CLAMP
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// AGENT: REASONER
// =========================
function reasonerAgent(state: any): AgentVote {
  const confidence = clamp((state.focus ?? 0.5) + 0.2);

  return {
    name: "reasoner",
    decision: "analyze_logically",
    confidence,
    reasoning: "Prioritizing structured logical evaluation",
  };
}

// =========================
// AGENT: EMOTION
// =========================
function emotionAgent(state: any): AgentVote {
  const empathy = state.selfAwareness ?? 0.5;

  return {
    name: "emotion",
    decision: "respond_empathically",
    confidence: clamp(empathy),
    reasoning: "Emotional alignment with user intent",
  };
}

// =========================
// AGENT: INSTINCT
// =========================
function instinctAgent(state: any): AgentVote {
  const stress = state.stress ?? 0.3;

  return {
    name: "instinct",
    decision: "act_fast",
    confidence: clamp(1 - stress),
    reasoning: "Fast heuristic response for survival efficiency",
  };
}

// =========================
// AGENT: PLANNER
// =========================
function plannerAgent(memory: any[]): AgentVote {
  return {
    name: "planner",
    decision: "long_term_plan",
    confidence: clamp(memory.length / 20),
    reasoning: "Uses memory depth for strategic planning",
  };
}

// =========================
// VOTING SYSTEM
// =========================
function selectWinner(votes: AgentVote[]): AgentVote {
  return votes.sort((a, b) => b.confidence - a.confidence)[0];
}

// =========================
// MAIN SOCIETY MIND
// =========================
export async function runMultiAgentSocietyMind(message: string): Promise<SocietyResult> {
  const [state, memory] = await Promise.all([
    getInternalState(),
    searchMemory(message),
  ]);

  const votes: AgentVote[] = [
    reasonerAgent(state),
    emotionAgent(state),
    instinctAgent(state),
    plannerAgent(memory),
  ];

  const winner = selectWinner(votes);

  const internalDialogue = votes
    .map(
      (v) =>
        `[${v.name.toUpperCase()}] => ${v.decision} (${v.confidence.toFixed(
          2
        )}) : ${v.reasoning}`
    )
    .join("\n");

  const result: SocietyResult = {
    finalDecision: winner.decision,
    winner,
    votes,
    internalDialogue,
  };

  // =========================
  // FEEDBACK LOOP
  // =========================
  await getInternalState().then((state) =>
    cognitiveEventBus.emit(
      createEvent("meta_cognition", {
        type: "society_mind_decision",
        result,
        stress: state.stress,
      })
    )
  );

  return result;
}