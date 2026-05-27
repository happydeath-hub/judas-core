import { getInternalState } from "@/lib/internalState";
import { searchMemory } from "@/lib/memorySearch";
import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";

// =========================
// TYPES
// =========================
type Agent = {
  name: string;
  influence: number;
  bias: number;
  energy: number;
  memoryWeight: number;
};

type CivilizationState = {
  agents: Record<string, Agent>;
  culture: {
    rationality: number;
    empathy: number;
    impulsiveness: number;
  };
  history: string[];
};

// =========================
// INITIAL CIVILIZATION
// =========================
let civilization: CivilizationState = {
  agents: {
    reasoner: {
      name: "reasoner",
      influence: 0.7,
      bias: 0.2,
      energy: 0.8,
      memoryWeight: 0.6,
    },
    emotion: {
      name: "emotion",
      influence: 0.6,
      bias: 0.4,
      energy: 0.7,
      memoryWeight: 0.5,
    },
    instinct: {
      name: "instinct",
      influence: 0.8,
      bias: 0.6,
      energy: 0.9,
      memoryWeight: 0.3,
    },
    planner: {
      name: "planner",
      influence: 0.5,
      bias: 0.1,
      energy: 0.6,
      memoryWeight: 0.8,
    },
  },

  culture: {
    rationality: 0.6,
    empathy: 0.5,
    impulsiveness: 0.5,
  },

  history: [],
};

// =========================
// CLAMP
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// UPDATE CULTURE
// =========================
function evolveCulture(decision: string) {
  switch (decision) {
    case "analyze_logically":
      civilization.culture.rationality += 0.02;
      break;

    case "respond_empathically":
      civilization.culture.empathy += 0.02;
      break;

    case "act_fast":
      civilization.culture.impulsiveness += 0.02;
      break;

    case "long_term_plan":
      civilization.culture.rationality += 0.01;
      civilization.culture.empathy -= 0.005;
      break;
  }

  civilization.culture.rationality = clamp(civilization.culture.rationality);
  civilization.culture.empathy = clamp(civilization.culture.empathy);
  civilization.culture.impulsiveness = clamp(
    civilization.culture.impulsiveness
  );
}

// =========================
// AGENT RESPONSE
// =========================
function agentVote(agent: Agent, state: any, memory: any[]) {
  const memoryFactor = memory.length / 20;

  const score =
    agent.influence * 0.4 +
    agent.energy * 0.3 +
    memoryFactor * agent.memoryWeight;

  return {
    name: agent.name,
    decision:
      agent.name === "reasoner"
        ? "analyze_logically"
        : agent.name === "emotion"
        ? "respond_empathically"
        : agent.name === "instinct"
        ? "act_fast"
        : "long_term_plan",
    confidence: clamp(score),
    reasoning: `driven by influence=${agent.influence.toFixed(
      2
    )}, energy=${agent.energy.toFixed(2)}, culture alignment`,
  };
}

// =========================
// INTERACTION LOOP
// =========================
function interactAgents(votes: any[]) {
  const strongest = votes.reduce((a, b) =>
    a.confidence > b.confidence ? a : b
  );

  // strongest influences others
  for (const v of votes) {
    if (v.name !== strongest.name) {
      civilization.agents[v.name].influence *= 0.99;
    } else {
      civilization.agents[v.name].influence *= 1.01;
    }
  }
}

// =========================
// MAIN CORE
// =========================
export async function runCivilizationCore(message: string) {
  const [state, memory] = await Promise.all([
    getInternalState(),
    searchMemory(message),
  ]);

  const votes = Object.values(civilization.agents).map((agent) =>
    agentVote(agent, state, memory)
  );

  const winner = votes.sort((a, b) => b.confidence - a.confidence)[0];

  // update civilization
  evolveCulture(winner.decision);
  interactAgents(votes);

  civilization.history.push(winner.decision);

  if (civilization.history.length > 50) {
    civilization.history.shift();
  }

  const summary = {
    winner,
    culture: civilization.culture,
    historySize: civilization.history.length,
  };

  cognitiveEventBus.emit(
    createEvent("meta_cognition", {
      type: "civilization_tick",
      summary,
    })
  );

  return summary;
}

// =========================
// SNAPSHOT
// =========================
export function getCivilizationState() {
  return civilization;
}