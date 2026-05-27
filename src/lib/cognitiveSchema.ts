// =========================
// CORE COGNITIVE SCHEMA
// =========================

// =========================
// MEMORY
// =========================
export type MemoryItem = {
  id: string;
  memory_text: string;
  score: number;
  type?: string;
  timestamp: number;
};

// =========================
// TOOL SYSTEM
// =========================
export type Tool = {
  name: string;
  confidence: number;
  params?: any;
};

export type ToolSelectionResult = {
  selectedTools: Tool[];
  strategy: string;
  confidence: number;
};

// =========================
// PLANNING
// =========================
export type PlanStep = {
  id: string;
  task: string;
  priority: number;
};

export type PlanResult = {
  steps: PlanStep[];
  strategy: string;
  complexity: number;
};

// =========================
// REASONING
// =========================
export type ReasoningThought = {
  step: number;
  thought: string;
};

export type ReasoningResult = {
  thoughts: ReasoningThought[];
  strategy: string;
  confidence: number;
};

// =========================
// META COGNITION
// =========================
export type MetaCognitionResult = {
  awareness: number; // IMPORTANT: number (fix mismatch)
  strategy: string;
  reflection: string;
  adaptation: string;
  summary: string;
};

// =========================
// SOCIETY MIND
// =========================
export type SocietyMindAgent = {
  id: string;
  role: string;
  state: string;
};

export type SocietyMindResult = {
  agents: SocietyMindAgent[];
  internalDialogue: string;
  consensus?: string;
};

// =========================
// EMOTION
// =========================
export type EmotionalState = {
  happiness: number;
  frustration: number;
  curiosity: number;
  empathy: number;
  excitement: number;
  loneliness: number;
  attachment: number;
  emotionalStability: number;
};

// =========================
// INTERNAL STATE
// =========================
export type InternalState = {
  energy: number;
  focus: number;
  confidence: number;
  stability: number;
  curiosity: number;
  stress: number;
  cognitiveLoad: number;
  selfAwareness: number;
  motivation: number;
  lastUpdated: number;
};

// =========================
// EXECUTIVE
// =========================
export type ExecutiveState = {
  allowReasoning: boolean;
  allowTools: boolean;
  allowPlanning: boolean;
  allowAutonomy: boolean;
  cognitiveMode: "low" | "balanced" | "high";
};

// =========================
// WORLD MODEL
// =========================
export type WorldContext = {
  summary: string;
  activeEntities: string[];
  uncertainty: number;
};