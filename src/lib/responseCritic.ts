type CriticInput = {
  userMessage: string;

  reply: string;

  reasoningText?: string;

  memoryContext?: string;

  toolNames?: string[];

  actionLoopText?: string;
};

type CriticResult = {
  score: number;

  issues: string[];

  suggestions: string[];

  shouldRetry: boolean;
};

// =========================
// GENERIC DETECTOR
// =========================
function detectGeneric(
  reply: string
) {
  const genericPatterns = [
    "i understand",

    "how can i help",

    "let me know",

    "that's interesting",

    "as an ai",

    "i can help",

    "it depends",
  ];

  const lower =
    reply.toLowerCase();

  let hits = 0;

  for (const p of genericPatterns) {
    if (lower.includes(p)) {
      hits++;
    }
  }

  return hits;
}

// =========================
// TOOL USAGE CHECK
// =========================
function detectUnusedTools(
  reply: string,
  tools: string[]
) {
  if (!tools?.length) return 0;

  const lower =
    reply.toLowerCase();

  let miss = 0;

  for (const tool of tools) {
    const t =
      tool.toLowerCase();

    if (!lower.includes(t)) {
      miss++;
    }
  }

  return miss;
}

// =========================
// SHALLOW RESPONSE CHECK
// =========================
function detectShallow(
  reply: string,
  memoryContext: string
) {
  const memorySize =
    memoryContext
      ?.split("\n")
      ?.length || 0;

  const responseSize =
    reply.split(" ").length;

  if (
    memorySize >= 5 &&
    responseSize < 80
  ) {
    return true;
  }

  return false;
}

// =========================
// REASONING IGNORE CHECK
// =========================
function detectReasoningIgnored(
  reply: string,
  reasoning: string
) {
  if (!reasoning) return false;

  const reasoningLines =
    reasoning
      .split("\n")
      .filter(Boolean);

  if (
    reasoningLines.length >= 3 &&
    reply.length < 120
  ) {
    return true;
  }

  return false;
}

// =========================
// MAIN CRITIC
// =========================
export async function criticResponse(
  input: CriticInput
): Promise<CriticResult> {
  const issues: string[] =
    [];

  const suggestions: string[] =
    [];

  let score = 1;

  // =========================
  // GENERIC
  // =========================
  const genericHits =
    detectGeneric(
      input.reply
    );

  if (genericHits >= 2) {
    score -= 0.25;

    issues.push(
      "response too generic"
    );

    suggestions.push(
      "be more specific"
    );
  }

  // =========================
  // UNUSED TOOLS
  // =========================
  const unused =
    detectUnusedTools(
      input.reply,
      input.toolNames || []
    );

  if (unused >= 2) {
    score -= 0.2;

    issues.push(
      "tool results not utilized"
    );

    suggestions.push(
      "use tool outputs directly"
    );
  }

  // =========================
  // SHALLOW
  // =========================
  if (
    detectShallow(
      input.reply,
      input.memoryContext ||
        ""
    )
  ) {
    score -= 0.2;

    issues.push(
      "response too shallow"
    );

    suggestions.push(
      "use memory context deeper"
    );
  }

  // =========================
  // REASONING IGNORED
  // =========================
  if (
    detectReasoningIgnored(
      input.reply,
      input.reasoningText ||
        ""
    )
  ) {
    score -= 0.15;

    issues.push(
      "reasoning not reflected"
    );

    suggestions.push(
      "integrate reasoning"
    );
  }

  // =========================
  // VERY SHORT
  // =========================
  if (
    input.reply.length < 40
  ) {
    score -= 0.2;

    issues.push(
      "response too short"
    );

    suggestions.push(
      "expand answer"
    );
  }

  score = Math.max(
    0,
    Math.min(1, score)
  );

  return {
    score,

    issues,

    suggestions,

    shouldRetry:
      score < 0.45,
  };
}