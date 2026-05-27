export type ExecutionStep = {
  id: number;
  task: string;
  status: "pending" | "done";
  result?: string;
};

export type ExecutionState = {
  goal: string;
  steps: ExecutionStep[];
};

export async function executePlan(plan: ExecutionState) {
  const results: string[] = [];

  for (const step of plan.steps) {
    // simulasi "thinking + execution"
    const result = `[DONE] ${step.task}`;

    results.push(result);

    step.status = "done";
    step.result = result;
  }

  return {
    finalResult: results.join("\n"),
    steps: plan.steps,
  };
}