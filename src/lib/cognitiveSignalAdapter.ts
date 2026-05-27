import { CognitiveSignal } from "./cognitiveSignalProtocol";

// =========================
// MONOLOGUE
// =========================
export function normalizeMonologue(input: any): CognitiveSignal {
  return {
    primary: input?.dominantThought || "void_thought",
    intensity: input?.cognitiveMomentum || 0.5,
    polarity: 0.1,
    abstraction: 0.6,
    source: "monologue",
  };
}

// =========================
// DREAM
// =========================
export function normalizeDream(input: any): CognitiveSignal {
  return {
    primary:
      input?.dominantSymbol ||
      input?.symbol ||
      "void_dream",
    intensity: input?.continuityPressure || 0.5,
    polarity: -0.1,
    abstraction: 0.8,
    source: "dream",
  };
}

// =========================
// IMAGINATION
// =========================
export function normalizeImagination(input: any): CognitiveSignal {
  return {
    primary:
      input?.projection ||
      input?.idea ||
      "void_imagination",
    intensity: input?.imaginationPressure || 0.5,
    polarity: 0.2,
    abstraction: 0.9,
    source: "imagination",
  };
}

// =========================
// NARRATIVE
// =========================
export function normalizeNarrative(input: any): CognitiveSignal {
  return {
    primary:
      input?.theme ||
      input?.direction ||
      "void_narrative",
    intensity: input?.continuityStrength || 0.5,
    polarity: 0,
    abstraction: 0.7,
    source: "narrative",
  };
}