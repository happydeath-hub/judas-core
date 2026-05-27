import {
  getInternalState,
  updateInternalState,
} from "@/lib/internalState";

type EvaluationInput = {
  userMessage: string;

  reply: string;

  reasoningUsed?: boolean;

  toolUsed?: boolean;

  actionLoopUsed?: boolean;

  memoryUsed?: boolean;

  responseTime?: number;

  cognitiveMode?: string;
};

type EvaluationResult = {
  score: number;

  quality: string;

  problems: string[];

  improvements: string[];
};

// =========================
// CLAMP
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// MAIN EVALUATION
// =========================
export async function evaluateResponse(
  input: EvaluationInput
): Promise<EvaluationResult> {
  try {
    const state =
      await getInternalState();

    const problems: string[] = [];

    const improvements: string[] =
      [];

    let score = 0.5;

    const reply =
      input.reply || "";

    const user =
      input.userMessage || "";

    // =========================
    // RESPONSE LENGTH
    // =========================
    if (reply.length > 120) {
      score += 0.1;
    } else {
      problems.push(
        "response_too_short"
      );

      score -= 0.08;
    }

    // =========================
    // GENERIC RESPONSE
    // =========================
    const genericPatterns = [
      "...",
      "i don't know",
      "cannot help",
      "okay",
      "understood",
    ];

    if (
      genericPatterns.some((p) =>
        reply
          .toLowerCase()
          .includes(p)
      )
    ) {
      problems.push(
        "generic_response"
      );

      score -= 0.18;
    }

    // =========================
    // REASONING BONUS
    // =========================
    if (
      input.reasoningUsed
    ) {
      score += 0.08;
    } else {
      improvements.push(
        "increase_reasoning_usage"
      );
    }

    // =========================
    // TOOL BONUS
    // =========================
    if (input.toolUsed) {
      score += 0.06;
    }

    // =========================
    // ACTION LOOP BONUS
    // =========================
    if (
      input.actionLoopUsed
    ) {
      score += 0.05;
    }

    // =========================
    // MEMORY BONUS
    // =========================
    if (
      input.memoryUsed
    ) {
      score += 0.07;
    } else {
      improvements.push(
        "better_memory_usage"
      );
    }

    // =========================
    // RESPONSE TIME
    // =========================
    if (
      typeof input.responseTime ===
      "number"
    ) {
      if (
        input.responseTime >
        20000
      ) {
        problems.push(
          "slow_response"
        );

        score -= 0.05;
      }

      if (
        input.responseTime <
        5000
      ) {
        score += 0.03;
      }
    }

    // =========================
    // USER COMPLEXITY
    // =========================
    if (user.length > 300) {
      if (reply.length < 150) {
        problems.push(
          "underdeveloped_answer"
        );

        score -= 0.12;
      }
    }

    // =========================
    // UPDATE INTERNAL STATE
    // =========================
    const nextConfidence =
      clamp(
        state.confidence +
          (score - 0.5) * 0.15
      );

    const nextStress =
      clamp(
        state.stress +
          (0.5 - score) * 0.12
      );

    const nextStability =
      clamp(
        state.stability +
          (score - 0.5) * 0.08
      );

    await updateInternalState({
      confidence:
        nextConfidence,

      stress: nextStress,

      stability:
        nextStability,
    });

    // =========================
    // QUALITY LABEL
    // =========================
    let quality = "average";

    if (score >= 0.82) {
      quality = "excellent";
    } else if (
      score >= 0.68
    ) {
      quality = "good";
    } else if (
      score <= 0.4
    ) {
      quality = "poor";
    }

    return {
      score: clamp(score),

      quality,

      problems,

      improvements,
    };
  } catch (err) {
    console.log(
      "self evaluation error:",
      err
    );

    return {
      score: 0.5,

      quality: "unknown",

      problems: [],

      improvements: [],
    };
  }
}