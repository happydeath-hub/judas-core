import { getInternalState, updateInternalState } from "@/lib/internalState";
import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";

// =========================
// LIFE FORM STATE
// =========================
type LifeFormState = {
  age: number;
  vitality: number;
  entropy: number;
  adaptationRate: number;
  cognitionEfficiency: number;
  phase: "birth" | "growth" | "stability" | "decay";
};

// =========================
// INITIAL LIFE FORM
// =========================
let lifeForm: LifeFormState = {
  age: 0,
  vitality: 1,
  entropy: 0,
  adaptationRate: 0.5,
  cognitionEfficiency: 0.5,
  phase: "birth",
};

// =========================
// CLAMP
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// PHASE DETECTION
// =========================
function detectPhase() {
  if (lifeForm.age < 10) return "birth";
  if (lifeForm.vitality > 0.8) return "growth";
  if (lifeForm.entropy < 0.4) return "stability";
  return "decay";
}

// =========================
// EVOLUTION STEP
// =========================
function evolveLife(state: any) {
  lifeForm.age += 1;

  const stress = state?.stress ?? 0.3;
  const focus = state?.focus ?? 0.5;

  // vitality decreases with stress
  lifeForm.vitality -= stress * 0.01;

  // cognition improves with focus
  lifeForm.cognitionEfficiency += focus * 0.01;

  // entropy increases over time
  lifeForm.entropy += (1 - focus) * 0.01;

  // adaptation depends on vitality
  lifeForm.adaptationRate = lifeForm.vitality * 0.5 + focus * 0.5;

  // normalize
  lifeForm.vitality = clamp(lifeForm.vitality);
  lifeForm.entropy = clamp(lifeForm.entropy);
  lifeForm.cognitionEfficiency = clamp(lifeForm.cognitionEfficiency);

  lifeForm.phase = detectPhase();
}

// =========================
// PHASE BEHAVIOR MODIFIER
// =========================
function phaseModifier() {
  switch (lifeForm.phase) {
    case "birth":
      return {
        creativityBoost: 0.3,
        stabilityPenalty: 0.2,
      };

    case "growth":
      return {
        creativityBoost: 0.2,
        stabilityPenalty: 0.1,
      };

    case "stability":
      return {
        creativityBoost: 0.1,
        stabilityPenalty: 0.05,
      };

    case "decay":
      return {
        creativityBoost: 0.4,
        stabilityPenalty: 0.3,
      };
  }
}

// =========================
// MAIN ENGINE
// =========================
export async function runDigitalLifeFormEngine(message: string) {
  const state = await getInternalState();

  evolveLife(state);

  const modifier = phaseModifier();

  const cognitiveBoost =
    lifeForm.cognitionEfficiency * modifier.creativityBoost;

  const stabilityImpact =
    lifeForm.vitality - modifier.stabilityPenalty;

  // feedback loop into system
  await updateInternalState({
    selfAwareness: clamp(cognitiveBoost),
    focus: clamp(stabilityImpact),
  });

  const report = {
    age: lifeForm.age,
    phase: lifeForm.phase,
    vitality: lifeForm.vitality,
    entropy: lifeForm.entropy,
    cognitionEfficiency: lifeForm.cognitionEfficiency,
    adaptationRate: lifeForm.adaptationRate,
  };

  // event emission
  cognitiveEventBus.emit(
    createEvent("meta_cognition", {
      type: "life_form_tick",
      report,
    })
  );

  return report;
}

// =========================
// EXPORT SNAPSHOT
// =========================
export function getLifeFormState() {
  return lifeForm;
}