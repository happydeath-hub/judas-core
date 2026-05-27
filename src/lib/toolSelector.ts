import {
  TOOL_REGISTRY,
} from "@/lib/toolRegistry";

import type { ToolDefinition } from "@/lib/cognitiveSchema/tool.schema";

export type ToolSelectionResult = {
  selectedTools: ToolDefinition[];
  reasoning: string[];
};

export function selectTools(
  message: string
): ToolSelectionResult {
  const lower = message.toLowerCase();

  const selectedTools: ToolDefinition[] = [];
  const reasoning: string[] = [];

  // =========================
  // MATCHING ENGINE
  // =========================
  for (const tool of TOOL_REGISTRY) {
    const matched = tool.usage?.some((u: string) =>
      lower.includes(u.toLowerCase())
    );

    if (matched) {
      selectedTools.push(tool as ToolDefinition);

      reasoning.push(
        `Tool "${tool.name}" selected due to usage match`
      );
    }
  }

  // =========================
  // FALLBACK SYSTEM
  // =========================
  if (selectedTools.length === 0) {
    const fallback =
      TOOL_REGISTRY.find(
        (t) => t.name === "run_reasoning"
      );

    if (fallback) {
      selectedTools.push(fallback as ToolDefinition);

      reasoning.push(
        "Fallback activated → reasoning engine selected"
      );
    }
  }

  // =========================
  // SAFETY GUARANTEE
  // =========================
  if (selectedTools.length === 0) {
    reasoning.push("No tool selected → system idle safe state");
  }

  return {
    selectedTools,
    reasoning,
  };
}