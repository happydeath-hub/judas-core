import { executeTools } from "@/lib/toolExecutor";

export type ActionLoopResult = {
  iterations: number;

  observations: string[];

  finalState: string;
};

export async function runActionLoop(
  tools: string[],
  message: string,
  maxIterations = 3
): Promise<ActionLoopResult> {
  const observations: string[] = [];

  let state = "initial";

  for (
    let i = 0;
    i < maxIterations;
    i++
  ) {
    try {
      // =========================
      // EXECUTE TOOLS
      // =========================
      const results =
        await executeTools(
          tools,
          message
        );

      const summary = results
        .map(
          (r) =>
            `[${r.tool}] success=${r.success}
${r.result}`
        )
        .join("\n");

      observations.push(summary);

      // =========================
      // SIMPLE EVALUATION
      // =========================
      const failed =
        results.filter(
          (r) => !r.success
        );

      if (failed.length === 0) {
        state = "success";

        break;
      }

      // =========================
      // RETRY STATE
      // =========================
      state = "retry";
    } catch {
      observations.push(
        "loop execution failed"
      );

      state = "error";
    }
  }

  return {
    iterations:
      observations.length,

    observations,

    finalState: state,
  };
}