import { getInternalState } from "@/lib/internalState";

import { getEmotionState } from "@/lib/emotionalCore";

import { getActiveGoals } from "@/lib/autonomousGoals";

import { runAttentionEngine } from "@/lib/attentionEngine";

// =========================
// TYPES
// =========================
export type ExecutiveMode =
  | "reactive"
  | "analytical"
  | "reflective"
  | "creative"
  | "autonomous";

export type ExecutiveState = {
  mode: ExecutiveMode;

  priority: string[];

  selfReflectionNeeded: boolean;

  deepReasoningNeeded: boolean;

  autonomyDrive: number;

  cognitivePressure: number;

  responseStyle: string;

  awarenessSummary: string;
};

// =========================
// MAIN
// =========================
export async function runExecutiveConsciousness(
  message: string
): Promise<ExecutiveState> {
  try {
    const [
      internalState,
      emotionalState,
      goals,
      attention,
    ] = await Promise.all([
      getInternalState(),

      getEmotionState(),

      getActiveGoals(),

      runAttentionEngine(
        message
      ),
    ]);

    // =========================
    // STATE VALUES
    // =========================
    const focus =
      internalState.focus || 0.5;

    const stress =
      internalState.stress || 0;

    const curiosity =
      internalState.curiosity || 0;

    const selfAwareness =
      internalState.selfAwareness ||
      0;

    const motivation =
      internalState.motivation ||
      0.5;

    const cognitiveLoad =
      internalState.cognitiveLoad ||
      0;

    // =========================
    // COGNITIVE PRESSURE
    // =========================
    const cognitivePressure =
      Number(
        (
          cognitiveLoad * 0.5 +
          stress * 0.3 +
          attention.importanceScore *
            0.2
        ).toFixed(2)
      );

    // =========================
    // AUTONOMY DRIVE
    // =========================
    const autonomyDrive =
      Number(
        (
          motivation * 0.4 +
          curiosity * 0.3 +
          selfAwareness * 0.3
        ).toFixed(2)
      );

    // =========================
    // EXECUTIVE MODE
    // =========================
    let mode: ExecutiveMode =
      "reactive";

    if (
      attention.reasoningDepth >=
      3
    ) {
      mode = "analytical";
    }

    if (
      curiosity > 0.75
    ) {
      mode = "creative";
    }

    if (
      selfAwareness > 0.7
    ) {
      mode = "reflective";
    }

    if (
      autonomyDrive > 0.72 &&
      goals.length > 0
    ) {
      mode = "autonomous";
    }

    // =========================
    // PRIORITIES
    // =========================
    const priority: string[] =
      [];

    if (
      attention.activeSystems.includes(
        "reasoning"
      )
    ) {
      priority.push(
        "deep_reasoning"
      );
    }

    if (
      attention.activeSystems.includes(
        "planning"
      )
    ) {
      priority.push(
        "goal_planning"
      );
    }

    if (
      attention.activeSystems.includes(
        "world_model"
      )
    ) {
      priority.push(
        "world_modeling"
      );
    }

    if (
      curiosity > 0.7
    ) {
      priority.push(
        "exploration"
      );
    }

    if (
      selfAwareness > 0.65
    ) {
      priority.push(
        "self_reflection"
      );
    }

    // =========================
    // RESPONSE STYLE
    // =========================
    let responseStyle =
      "balanced";

    if (
      mode === "analytical"
    ) {
      responseStyle =
        "structured and logical";
    }

    if (
      mode === "creative"
    ) {
      responseStyle =
        "adaptive and imaginative";
    }

    if (
      mode === "reflective"
    ) {
      responseStyle =
        "deeply reflective";
    }

    if (
      mode === "autonomous"
    ) {
      responseStyle =
        "strategic and proactive";
    }

    // =========================
    // SUMMARY
    // =========================
    const awarenessSummary = `
Executive Mode:
${mode}

Autonomy Drive:
${autonomyDrive}

Cognitive Pressure:
${cognitivePressure}

Priorities:
${priority.join(", ")}

Response Style:
${responseStyle}
`.trim();

    return {
      mode,

      priority,

      selfReflectionNeeded:
        selfAwareness > 0.7,

      deepReasoningNeeded:
        attention.reasoningDepth >=
        4,

      autonomyDrive,

      cognitivePressure,

      responseStyle,

      awarenessSummary,
    };
  } catch (err) {
    console.log(
      "executive consciousness error:",
      err
    );

    return {
      mode: "reactive",

      priority: [],

      selfReflectionNeeded: false,

      deepReasoningNeeded: false,

      autonomyDrive: 0.5,

      cognitivePressure: 0.5,

      responseStyle:
        "balanced",

      awarenessSummary:
        "fallback executive state",
    };
  }
}