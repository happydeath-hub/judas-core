import { CognitiveSignal } from "./cognitiveSignalProtocol";

// =========================
// TYPES
// =========================
export type CognitiveFieldDynamicsResult = {
  weightedSignals: CognitiveSignal[];

  dominantAttractor: CognitiveSignal;

  suppressionMap: {
    source: string;
    suppressedBy: string[];
  }[];

  resonancePairs: {
    a: string;
    b: string;
    strength: number;
  }[];

  driftVector: {
    emotional: number;
    abstraction: number;
    intensity: number;
  };
};

// =========================
// HELPERS
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// similarity sederhana berbasis string overlap (prototype awal)
function similarity(a: string, b: string) {
  const setA = new Set(a.split("_"));
  const setB = new Set(b.split("_"));

  const intersection = [...setA].filter(x => setB.has(x)).length;
  const union = new Set([...setA, ...setB]).size;

  return union === 0 ? 0 : intersection / union;
}

// =========================
// MAIN ENGINE
// =========================
export function runCognitiveFieldDynamicsEngine(
  signals: CognitiveSignal[]
): CognitiveFieldDynamicsResult {

  if (!signals.length) {
    throw new Error("No cognitive signals provided");
  }

  // =========================
  // 1. WEIGHTED SIGNALS (AMPLIFICATION STEP)
  // =========================
  const weightedSignals = signals.map((s) => {
    const weight =
      s.intensity *
      (0.5 + s.abstraction * 0.5);

    return {
      ...s,
      intensity: clamp(weight),
    };
  });

  // =========================
  // 2. DOMINANT ATTRACTOR
  // =========================
  const dominantAttractor = weightedSignals.reduce((a, b) =>
    a.intensity > b.intensity ? a : b
  );

  // =========================
  // 3. SUPPRESSION MAP
  // =========================
  const suppressionMap = weightedSignals.map((s) => {
    const suppressedBy: string[] = [];

    for (const other of weightedSignals) {
      if (other.primary === s.primary) continue;

      // jika polarity berlawanan + intensity tinggi → suppress
      const conflict =
        Math.abs(s.polarity - other.polarity) > 1 &&
        other.intensity > s.intensity;

      if (conflict) {
        suppressedBy.push(other.source);
      }
    }

    return {
      source: s.source,
      suppressedBy,
    };
  });

  // =========================
  // 4. RESONANCE PAIRS
  // =========================
  const resonancePairs: {
    a: string;
    b: string;
    strength: number;
  }[] = [];

  for (let i = 0; i < weightedSignals.length; i++) {
    for (let j = i + 1; j < weightedSignals.length; j++) {
      const a = weightedSignals[i];
      const b = weightedSignals[j];

      const sim = similarity(a.primary, b.primary);

      const resonance =
        sim *
        (a.intensity + b.intensity) / 2;

      if (resonance > 0.3) {
        resonancePairs.push({
          a: a.source,
          b: b.source,
          strength: clamp(resonance),
        });
      }
    }
  }

  // =========================
  // 5. DRIFT VECTOR (GLOBAL MENTAL SHIFT)
  // =========================
  const driftVector = {
    emotional: clamp(
      weightedSignals.reduce((acc, s) => acc + s.polarity, 0) /
        weightedSignals.length
    ),

    abstraction: clamp(
      weightedSignals.reduce((acc, s) => acc + s.abstraction, 0) /
        weightedSignals.length
    ),

    intensity: clamp(
      weightedSignals.reduce((acc, s) => acc + s.intensity, 0) /
        weightedSignals.length
    ),
  };

  // =========================
  // RETURN FIELD STATE
  // =========================
  return {
    weightedSignals,
    dominantAttractor,
    suppressionMap,
    resonancePairs,
    driftVector,
  };
}