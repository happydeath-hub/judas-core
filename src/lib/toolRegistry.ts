export type ToolDefinition = {
  name: string;

  description: string;

  usage: string[];

  category:
    | "memory"
    | "planning"
    | "reasoning"
    | "task"
    | "system";
};

export const TOOL_REGISTRY: ToolDefinition[] = [
  // =========================
  // MEMORY
  // =========================
  {
    name: "search_memory",

    description:
      "Search semantic long-term memory relevant to user request",

    usage: [
      "memory",
      "remember",
      "past discussion",
      "context",
      "recall",
    ],

    category: "memory",
  },

  {
    name: "store_memory",

    description:
      "Store important information into episodic memory",

    usage: [
      "remember this",
      "save this",
      "important",
    ],

    category: "memory",
  },

  // =========================
  // PLANNING
  // =========================
  {
    name: "generate_plan",

    description:
      "Generate multi-step execution plan",

    usage: [
      "build",
      "create",
      "plan",
      "architecture",
      "workflow",
    ],

    category: "planning",
  },

  {
    name: "generate_tasks",

    description:
      "Generate executable task list",

    usage: [
      "todo",
      "task",
      "steps",
      "roadmap",
    ],

    category: "planning",
  },

  // =========================
  // REASONING
  // =========================
  {
    name: "run_reasoning",

    description:
      "Analyze complex reasoning problem",

    usage: [
      "why",
      "analyze",
      "debug",
      "think",
      "reason",
    ],

    category: "reasoning",
  },

  // =========================
  // SYSTEM
  // =========================
  {
    name: "update_personality",

    description:
      "Adapt personality dynamically",

    usage: [
      "personality",
      "style",
      "tone",
    ],

    category: "system",
  },
];