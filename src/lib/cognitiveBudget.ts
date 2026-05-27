export type BudgetSystem = {
  name: string;

  cost: number;

  priority: number;
};

export type BudgetResult = {
  allowedSystems: string[];

  suppressedSystems: string[];

  totalCost: number;

  overload: boolean;
};

// =========================
// SYSTEM COSTS
// =========================
const SYSTEM_COSTS: Record<
  string,
  number
> = {
  memory: 0.1,

  conversation: 0.1,

  reasoning: 0.25,

  planning: 0.2,

  technical_memory: 0.15,

  society_mind: 0.25,

  curiosity: 0.15,

  meta_cognition: 0.2,

  world_model: 0.25,

  reflection: 0.2,

  deep_planning: 0.3,

  deep_reasoning: 0.35,

  exploration: 0.15,
};

// =========================
// APPLY BUDGET
// =========================
export function applyCognitiveBudget(
  systems: string[],

  budget: number
): BudgetResult {
  // =========================
  // SORT BY PRIORITY
  // =========================
  const mapped: BudgetSystem[] =
    systems.map((name) => ({
      name,

      cost:
        SYSTEM_COSTS[name] ||
        0.1,

      priority:
        SYSTEM_COSTS[name] ||
        0.1,
    }));

  mapped.sort(
    (a, b) =>
      a.priority -
      b.priority
  );

  // =========================
  // ALLOCATION
  // =========================
  let totalCost = 0;

  const allowedSystems: string[] =
    [];

  const suppressedSystems: string[] =
    [];

  for (const system of mapped) {
    if (
      totalCost +
        system.cost <=
      budget
    ) {
      allowedSystems.push(
        system.name
      );

      totalCost +=
        system.cost;
    } else {
      suppressedSystems.push(
        system.name
      );
    }
  }

  return {
    allowedSystems,

    suppressedSystems,

    totalCost,

    overload:
      suppressedSystems.length >
      0,
  };
}