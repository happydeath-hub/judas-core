export type CognitiveSignal = {
  primary: string;

  secondary?: string[];

  intensity: number;

  polarity: number;

  abstraction: number;

  source: "monologue" | "dream" | "imagination" | "narrative";
};