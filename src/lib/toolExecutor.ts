import { searchMemory } from "@/lib/memorySearch";

import { storeEpisodicMemory } from "@/lib/episodicMemory";

import { generatePlan } from "@/lib/planningEngine";

import { generateTasks } from "@/lib/taskPlanner";

import { updateGoals } from "@/lib/goals";

export type ToolExecutionResult = {
  tool: string;

  success: boolean;

  result: string;
};

export async function executeTools(
  toolNames: string[],
  message: string
): Promise<ToolExecutionResult[]> {
  const results: ToolExecutionResult[] = [];

  for (const tool of toolNames) {
    // =========================
    // SEARCH MEMORY
    // =========================
    if (tool === "search_memory") {
      try {
        const memories =
          await searchMemory(message);

        const text = memories
          .slice(0, 5)
          .map(
            (m: any) =>
              `- ${m.memory_text}`
          )
          .join("\n");

        results.push({
          tool,

          success: true,

          result:
            text || "No relevant memory",
        });
      } catch {
        results.push({
          tool,

          success: false,

          result:
            "Memory search failed",
        });
      }
    }

    // =========================
    // STORE MEMORY
    // =========================
    else if (tool === "store_memory") {
      try {
        await storeEpisodicMemory({
          event: message,

          type: "chat",

          importance: 0.7,

          tags: ["manual_memory"],

          context: "tool_execution",
        });

        results.push({
          tool,

          success: true,

          result:
            "Memory stored successfully",
        });
      } catch {
        results.push({
          tool,

          success: false,

          result:
            "Failed to store memory",
        });
      }
    }

    // =========================
    // GENERATE PLAN
    // =========================
    else if (tool === "generate_plan") {
      try {
        const plan =
          generatePlan(message);

        const text = plan.steps
          .map(
            (s) =>
              `[${s.id}] ${s.task}`
          )
          .join("\n");

        results.push({
          tool,

          success: true,

          result: text,
        });
      } catch {
        results.push({
          tool,

          success: false,

          result:
            "Plan generation failed",
        });
      }
    }

    // =========================
    // GENERATE TASKS
    // =========================
    else if (tool === "generate_tasks") {
      try {
        await generateTasks();

        results.push({
          tool,

          success: true,

          result:
            "Tasks generated successfully",
        });
      } catch {
        results.push({
          tool,

          success: false,

          result:
            "Task generation failed",
        });
      }
    }

    // =========================
    // UPDATE GOALS
    // =========================
    else if (tool === "update_goals") {
      try {
        await updateGoals(message);

        results.push({
          tool,

          success: true,

          result:
            "Goals updated successfully",
        });
      } catch {
        results.push({
          tool,

          success: false,

          result:
            "Goal update failed",
        });
      }
    }

    // =========================
    // FALLBACK
    // =========================
    else {
      results.push({
        tool,

        success: false,

        result:
          "Unknown tool",
      });
    }
  }

  return results;
}