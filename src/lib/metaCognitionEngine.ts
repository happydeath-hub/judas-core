import {
  getInternalState,
  updateInternalState,
} from "@/lib/internalState";

import {
  getEmotionState,
  updateEmotionState,
} from "@/lib/emotionalCore";

import { getWorldContext } from "@/lib/worldModel";
import { getActiveGoals } from "@/lib/autonomousGoals";
import { getCuriosityContext } from "@/lib/curiosityEngine";
import { runSocietyMind } from "@/lib/societyMind";

import {
  cognitiveEventBus,
  createEvent,
} from "@/lib/cognitiveEventBus";

// =========================
// TYPES
// =========================
export type MetaCognitionResult = {
  awareness: string;
  strategy: string;
  reflection: string;
  adaptation: string;
  summary: string;

  metrics?: {
    focus: number;
    stress: number;
    confidence: number;
    selfAwareness: number;
    curiosity: number;
    empathy: number;
  };
};

// =========================
// SAFE NUMBER
// =========================
function n(v: any, fallback = 0) {
  return typeof v === "number" && !isNaN(v) ? v : fallback;
}

// =========================
// NORMALIZE CURIOSITY INPUT (FIX UTAMA)
// =========================
function normalizeCuriosity(curiosity: any) {
  if (!curiosity) {
    return { curiosity: 0 };
  }

  if (typeof curiosity === "number") {
    return { curiosity };
  }

  if (typeof curiosity === "string") {
    // kalau string, kita coba extract angka kalau ada
    const match = curiosity.match(/0(\.\d+)?|1(\.0+)?/);
    return {
      curiosity: match ? parseFloat(match[0]) : 0,
      raw: curiosity,
    };
  }

  if (typeof curiosity === "object") {
    return {
      curiosity: n(curiosity.curiosity),
      ...curiosity,
    };
  }

  return { curiosity: 0 };
}

// =========================
// STRATEGY
// =========================
function buildStrategy(state: any, emotion: any, curiosity: any) {
  const stress = n(state?.stress);
  const energy = n(state?.energy, 0.5);
  const cur = n(curiosity?.curiosity);

  if (stress > 0.7) {
    return "Reduce cognitive overload. Focus on critical reasoning only.";
  }

  if (energy < 0.4) {
    return "Optimize for efficiency and compressed reasoning paths.";
  }

  if (cur > 0.7) {
    return "Increase exploratory reasoning and expand context search.";
  }

  return "Balanced cognitive processing with structured reasoning.";
}

// =========================
// REFLECTION
// =========================
function buildReflection(state: any, emotion: any, curiosity: any) {
  return `
Focus: ${n(state?.focus).toFixed(2)}
Confidence: ${n(state?.confidence).toFixed(2)}
Stress: ${n(state?.stress).toFixed(2)}
Energy: ${n(state?.energy).toFixed(2)}
Self Awareness: ${n(state?.selfAwareness).toFixed(2)}

Emotion:
- Empathy: ${n(emotion?.empathy).toFixed(2)}
- Stability: ${n(emotion?.emotionalStability).toFixed(2)}

Curiosity:
- Level: ${n(curiosity?.curiosity).toFixed(2)}
`.trim();
}

// =========================
// MAIN ENGINE
// =========================
export async function runMetaCognition(
  message: string
): Promise<MetaCognitionResult> {
  const [state, emotion, world, goals, curiosityRaw, society] =
    await Promise.all([
      getInternalState(),
      getEmotionState(),
      getWorldContext().catch(() => null),
      getActiveGoals().catch(() => []),
      getCuriosityContext().catch(() => null),
      runSocietyMind(message).catch(() => null),
    ]);

  // 🔥 FIX: normalize curiosity BEFORE usage
  const curiosity = normalizeCuriosity(curiosityRaw);

  const strategy = buildStrategy(state, emotion, curiosity);
  const reflection = buildReflection(state, emotion, curiosity);

  const awareness =
    "System is performing recursive meta-cognition with adaptive feedback loops.";

  const adaptation =
    "Dynamically adjusting reasoning depth, attention focus, and emotional stability.";

  const metrics = {
    focus: n(state?.focus),
    stress: n(state?.stress),
    confidence: n(state?.confidence),
    selfAwareness: n(state?.selfAwareness),
    curiosity: n(curiosity?.curiosity),
    empathy: n(emotion?.empathy),
  };

  const summary = `
=== META COGNITION REPORT ===

AWARENESS:
${awareness}

STRATEGY:
${strategy}

REFLECTION:
${reflection}

WORLD CONTEXT:
${typeof world === "string" ? world : JSON.stringify(world ?? {})}

GOALS:
${JSON.stringify(goals ?? [])}

SOCIETY:
${society?.internalDialogue ?? "N/A"}

ADAPTATION:
${adaptation}
`.trim();

  await updateInternalState({
    selfAwareness: Math.min(1, n(state?.selfAwareness) + 0.01),
  });

  await updateEmotionState({
    emotionalStability: Math.min(
      1,
      n(emotion?.emotionalStability) + 0.005
    ),
  });

  cognitiveEventBus.emit(
    createEvent("meta_cognition", {
      metrics,
      strategy,
      adaptation,
    })
  );

  return {
    awareness,
    strategy,
    reflection,
    adaptation,
    summary,
    metrics,
  };
}

// =========================
// COMPAT LAYER
// =========================
export const metaPromptLayer = async (message: string = "") => {
  const result = await runMetaCognition(message);
  return result.summary;
};