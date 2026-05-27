// =========================
// TYPES
// =========================
export type WorkspaceThought = {
  id: string;

  source: string;

  content: string;

  weight: number;

  timestamp: number;

  tags?: string[];
};

export type ConsciousnessWorkspaceState = {
  activeThoughts: WorkspaceThought[];

  dominantThought: WorkspaceThought | null;

  currentFocus: string;

  cognitivePressure: number;

  updatedAt: number;
};

// =========================
// GLOBAL WORKSPACE
// =========================
let workspace: ConsciousnessWorkspaceState = {
  activeThoughts: [],

  dominantThought: null,

  currentFocus: "idle",

  cognitivePressure: 0,

  updatedAt: Date.now(),
};

// =========================
// ADD THOUGHT
// =========================
export function injectThought(
  thought: Omit<
    WorkspaceThought,
    "id" | "timestamp"
  >
) {
  const payload: WorkspaceThought = {
    id:
      Math.random()
        .toString(36)
        .slice(2),

    timestamp: Date.now(),

    ...thought,
  };

  workspace.activeThoughts.unshift(
    payload
  );

  // limit memory
  workspace.activeThoughts =
    workspace.activeThoughts.slice(
      0,
      30
    );

  recomputeWorkspace();

  return payload;
}

// =========================
// RECOMPUTE
// =========================
function recomputeWorkspace() {
  const thoughts =
    workspace.activeThoughts;

  if (thoughts.length === 0) {
    workspace.dominantThought =
      null;

    workspace.currentFocus =
      "idle";

    workspace.cognitivePressure = 0;

    return;
  }

  // =========================
  // DOMINANT THOUGHT
  // =========================
  const dominant = thoughts.sort(
    (a, b) => b.weight - a.weight
  )[0];

  workspace.dominantThought =
    dominant;

  workspace.currentFocus =
    dominant?.source || "unknown";

  // =========================
  // COGNITIVE PRESSURE
  // =========================
  const pressure =
    thoughts.reduce(
      (acc, t) =>
        acc + t.weight,
      0
    ) / thoughts.length;

  workspace.cognitivePressure =
    Math.min(1, pressure);

  workspace.updatedAt =
    Date.now();
}

// =========================
// GET WORKSPACE
// =========================
export function getWorkspaceState() {
  return workspace;
}

// =========================
// GET DOMINANT THOUGHT
// =========================
export function getDominantThought() {
  return workspace.dominantThought;
}

// =========================
// CLEAR OLD THOUGHTS
// =========================
export function decayWorkspace() {
  const now = Date.now();

  workspace.activeThoughts =
    workspace.activeThoughts
      .map((t) => ({
        ...t,

        weight:
          t.weight * 0.96,
      }))
      .filter(
        (t) =>
          now - t.timestamp <
            1000 * 60 * 30 &&
          t.weight > 0.05
      );

  recomputeWorkspace();
}