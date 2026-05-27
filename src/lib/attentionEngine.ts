import { getInternalState } from "@/lib/internalState";

// =========================
// TYPES
// =========================
export type AttentionResult = {
  focusTarget: string;

  importanceScore: number;

  cognitiveBudget: number;

  reasoningDepth: number;

  activeSystems: string[];

  attentionSummary: string;
};

// =========================
// MAIN
// =========================
export async function runAttentionEngine(
  input: string
): Promise<AttentionResult> {
  try {
    const state =
      await getInternalState();

    const lower =
      input.toLowerCase();

    // =========================
    // IMPORTANCE SCORE
    // =========================
    let importanceScore =
      0.4;

    // LONG INPUT
    if (input.length > 150) {
      importanceScore += 0.1;
    }

    // TECHNICAL
    if (
      lower.includes("error") ||
      lower.includes("bug") ||
      lower.includes("fix")
    ) {
      importanceScore += 0.25;
    }

    // ARCHITECTURE
    if (
      lower.includes("architecture") ||
      lower.includes("system") ||
      lower.includes("memory")
    ) {
      importanceScore += 0.2;
    }

    // AGI / ROBOTICS
    if (
      lower.includes("robot") ||
      lower.includes("agi") ||
      lower.includes("autonomous")
    ) {
      importanceScore += 0.15;
    }

    importanceScore =
      Math.min(
        1,
        Number(
          importanceScore.toFixed(
            2
          )
        )
      );

    // =========================
    // COGNITIVE BUDGET
    // =========================
    const cognitiveBudget =
      Math.max(
        0.2,
        Math.min(
          1,
          state.energy * 0.5 +
            state.focus * 0.3 +
            (1 - state.stress) *
              0.2
        )
      );

    // =========================
    // REASONING DEPTH
    // =========================
    let reasoningDepth = 1;

    if (
      importanceScore > 0.55
    ) {
      reasoningDepth = 2;
    }

    if (
      importanceScore > 0.7
    ) {
      reasoningDepth = 3;
    }

    if (
      importanceScore > 0.85
    ) {
      reasoningDepth = 4;
    }

    // =========================
    // ACTIVE SYSTEMS
    // =========================
    const activeSystems: string[] =
      [];

    // ALWAYS
    activeSystems.push(
      "memory"
    );

    // REASONING
    if (
      reasoningDepth >= 2
    ) {
      activeSystems.push(
        "reasoning"
      );
    }

    // PLANNING
    if (
      reasoningDepth >= 3
    ) {
      activeSystems.push(
        "planning"
      );

      activeSystems.push(
        "world_model"
      );
    }

    // ADVANCED
    if (
      reasoningDepth >= 4
    ) {
      activeSystems.push(
        "meta_cognition"
      );

      activeSystems.push(
        "society_mind"
      );
    }

    // =========================
    // FOCUS TARGET
    // =========================
    let focusTarget =
      "general conversation";

    if (
      lower.includes("error") ||
      lower.includes("bug")
    ) {
      focusTarget =
        "problem solving";
    }

    if (
      lower.includes(
        "architecture"
      )
    ) {
      focusTarget =
        "system architecture";
    }

    if (
      lower.includes("robot")
    ) {
      focusTarget =
        "robot cognition";
    }

    // =========================
    // SUMMARY
    // =========================
    const attentionSummary = `
Focus Target:
${focusTarget}

Importance Score:
${importanceScore}

Cognitive Budget:
${cognitiveBudget}

Reasoning Depth:
${reasoningDepth}

Active Systems:
${activeSystems.join(", ")}
`.trim();

    return {
      focusTarget,

      importanceScore,

      cognitiveBudget,

      reasoningDepth,

      activeSystems,

      attentionSummary,
    };
  } catch (err) {
    console.log(
      "attention engine error:",
      err
    );

    return {
      focusTarget:
        "fallback",

      importanceScore: 0.5,

      cognitiveBudget: 0.5,

      reasoningDepth: 1,

      activeSystems: [
        "memory",
      ],

      attentionSummary:
        "fallback attention",
    };
  }
}