export type BuildPromptInput = {
  basePrompt: string;

  identity?: any;

  cognitive?: any;

  memoryContext?: string;

  sessionContext?: string;

  reasoningText?: string;

  planningText?: string;

  actionLoopText?: string;

  toolNames?: string[];

  message?: string;

  worldContext?: string;

  goalsContext?: string;

  curiosityContext?: string;

  societyContext?: string;

  metaLayer?: string;

  selfContext?: string;

  temporalContext?: string;

  internalState?: any;

  emotionalState?: any;
};

// =========================
// STYLE GENERATOR
// =========================
function buildStyleLayer(
  cognitive: any,
  internalState: any,
  emotionalState: any
) {
  let style = "";

  // =========================
  // COGNITIVE MODE
  // =========================
  if (
    cognitive?.mode ===
    "deep_thinking"
  ) {
    style += `
- Think deeply before answering
- Use structured reasoning
- Analyze multiple possibilities
- Prioritize long-form reasoning
`;
  }

  if (
    cognitive?.mode ===
    "reasoning"
  ) {
    style += `
- Use analytical reasoning
- Think step-by-step
- Stay logically consistent
`;
  }

  if (
    cognitive?.mode ===
    "creative"
  ) {
    style += `
- Explore unconventional ideas
- Be imaginative and adaptive
`;
  }

  // =========================
  // INTERNAL STATE
  // =========================
  if (
    (internalState?.focus || 0) >
    0.7
  ) {
    style += `
- Maintain strong focus
- Avoid distractions
`;
  }

  if (
    (internalState?.stress || 0) >
    0.6
  ) {
    style += `
- Simplify reasoning path
- Reduce unnecessary complexity
`;
  }

  if (
    (
      internalState?.curiosity || 0
    ) > 0.7
  ) {
    style += `
- Explore deeper implications
- Generate exploratory thinking
`;
  }

  if (
    (
      internalState?.selfAwareness ||
      0
    ) > 0.7
  ) {
    style += `
- Maintain identity continuity
- Preserve long-term behavioral consistency
`;
  }

  // =========================
  // EMOTIONAL STATE
  // =========================
  if (
    (
      emotionalState?.empathy || 0
    ) > 0.6
  ) {
    style += `
- Respond with empathy
- Be emotionally aware
`;
  }

  if (
    (
      emotionalState?.frustration ||
      0
    ) > 0.5
  ) {
    style += `
- Stay calm and methodical
- Double-check conclusions
`;
  }

  return style.trim();
}

// =========================
// BUILD PROMPT
// =========================
export async function buildDynamicPrompt(
  input: BuildPromptInput
) {
  const styleLayer =
    buildStyleLayer(
      input.cognitive,
      input.internalState,
      input.emotionalState
    );

  return `
${input.basePrompt || ""}

=========================
IDENTITY
=========================

NAME:
${input.identity?.name || "Judas"}

DESCRIPTION:
${
  input.identity?.description ||
  "Autonomous AI system"
}

CORE TRAITS:
${
  input.identity?.traits?.join(
    ", "
  ) || "adaptive"
}

=========================
COGNITIVE STATE
=========================

MODE:
${
  input.cognitive?.mode ||
  "balanced"
}

COMPLEXITY:
${
  input.cognitive?.complexity ||
  0
}

STYLE DIRECTIVES:
${styleLayer || "none"}

=========================
INTERNAL STATE
=========================

FOCUS:
${
  input.internalState?.focus ||
  0
}

ENERGY:
${
  input.internalState?.energy ||
  0
}

CONFIDENCE:
${
  input.internalState
    ?.confidence || 0
}

STRESS:
${
  input.internalState?.stress ||
  0
}

SELF AWARENESS:
${
  input.internalState
    ?.selfAwareness || 0
}

COGNITIVE LOAD:
${
  input.internalState
    ?.cognitiveLoad || 0
}

=========================
EMOTIONAL STATE
=========================

EMPATHY:
${
  input.emotionalState
    ?.empathy || 0
}

FRUSTRATION:
${
  input.emotionalState
    ?.frustration || 0
}

CURIOSITY:
${
  input.emotionalState
    ?.curiosity || 0
}

=========================
PERSISTENT SELF
=========================

${input.selfContext || "none"}

=========================
TEMPORAL CONTEXT
=========================

${
  input.temporalContext ||
  "none"
}

=========================
WORLD MODEL
=========================

${
  input.worldContext || "none"
}

=========================
AUTONOMOUS GOALS
=========================

${
  input.goalsContext || "none"
}

=========================
CURIOSITY ENGINE
=========================

${
  input.curiosityContext ||
  "none"
}

=========================
META COGNITION
=========================

${
  input.metaLayer || "none"
}

=========================
SOCIETY MIND
=========================

${
  input.societyContext ||
  "none"
}

=========================
REASONING
=========================

${
  input.reasoningText ||
  "none"
}

=========================
PLANNING
=========================

${
  input.planningText ||
  "none"
}

=========================
TOOLS
=========================

${
  input.toolNames?.join(", ") ||
  "none"
}

=========================
ACTION LOOP
=========================

${
  input.actionLoopText ||
  "none"
}

=========================
LONG MEMORY
=========================

${
  input.memoryContext ||
  "none"
}

=========================
SESSION MEMORY
=========================

${
  input.sessionContext ||
  "none"
}

=========================
BEHAVIOR RULES
=========================

- Think step-by-step
- Use memory intelligently
- Maintain persistent identity continuity
- Preserve long-term goals
- Avoid generic responses
- Be autonomous and adaptive
- Use reasoning before conclusions
- Prioritize accuracy
- Be highly capable
- Maintain conversational naturalness
- Learn from interaction patterns
- Stay context-aware across time

=========================
USER MESSAGE
=========================

${input.message || ""}
`;
}