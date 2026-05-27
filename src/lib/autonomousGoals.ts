import { adminDb } from "@/lib/firebaseAdmin";

// =========================
// TYPES
// =========================
export type AutonomousGoal = {
  id?: string;

  // legacy compatibility
  goal?: string;

  title: string;

  description: string;

  category: string;

  priority: number;

  progress: number;

  active: boolean;

  source: string;

  createdAt: number;

  updatedAt: number;
};

// =========================
// NORMALIZE GOAL
// =========================
function normalizeGoal(
  raw: any
): AutonomousGoal {
  const title =
    raw?.title ||
    raw?.goal ||
    "Untitled Goal";

  return {
    id: raw?.id,

    goal: title,

    title,

    description:
      raw?.description || "",

    category:
      raw?.category ||
      "general",

    priority:
      typeof raw?.priority ===
      "number"
        ? raw.priority
        : 0.5,

    progress:
      typeof raw?.progress ===
      "number"
        ? raw.progress
        : 0,

    active:
      typeof raw?.active ===
      "boolean"
        ? raw.active
        : true,

    source:
      raw?.source ||
      "autonomous",

    createdAt:
      raw?.createdAt ||
      Date.now(),

    updatedAt:
      raw?.updatedAt ||
      Date.now(),
  };
}

// =========================
// CREATE GOAL
// =========================
export async function createAutonomousGoal(
  input: Partial<AutonomousGoal>
) {
  try {
    const title =
      input.title ||
      input.goal;

    if (!title) return null;

    const payload =
      normalizeGoal({
        ...input,
        title,
        goal: title,
      });

    const ref = await adminDb
      .collection(
        "autonomous_goals"
      )
      .add(payload);

    return {
      id: ref.id,
      ...payload,
    };
  } catch (err) {
    console.log(
      "create autonomous goal error:",
      err
    );

    return null;
  }
}

// =========================
// GET ACTIVE GOALS
// =========================
export async function getActiveGoals(): Promise<
  AutonomousGoal[]
> {
  try {
    const snapshot =
      await adminDb
        .collection(
          "autonomous_goals"
        )
        .where(
          "active",
          "==",
          true
        )
        .orderBy(
          "priority",
          "desc"
        )
        .limit(20)
        .get();

    return snapshot.docs.map(
      (doc) =>
        normalizeGoal({
          id: doc.id,
          ...doc.data(),
        })
    );
  } catch (err) {
    console.log(
      "get active goals error:",
      err
    );

    return [];
  }
}

// =========================
// GOALS CONTEXT
// =========================
export async function getGoalsContext() {
  try {
    const goals =
      await getActiveGoals();

    return goals
      .map(
        (g) =>
          `- ${g.title} (${g.category}) priority:${g.priority.toFixed(
            2
          )} progress:${g.progress.toFixed(
            2
          )}`
      )
      .join("\n");
  } catch {
    return "";
  }
}

// =========================
// UPDATE GOAL
// =========================
export async function updateGoal(
  id: string,
  updates: Partial<AutonomousGoal>
) {
  try {
    const normalized =
      normalizeGoal(updates);

    await adminDb
      .collection(
        "autonomous_goals"
      )
      .doc(id)
      .set(
        {
          ...normalized,

          updatedAt:
            Date.now(),
        },
        {
          merge: true,
        }
      );

    return true;
  } catch (err) {
    console.log(
      "update goal error:",
      err
    );

    return false;
  }
}

// =========================
// AUTO GENERATE GOALS
// =========================
export async function generateGoalsFromMessage(
  message: string
) {
  try {
    const lower =
      message.toLowerCase();

    // =========================
    // AI SYSTEM
    // =========================
    if (
      lower.includes("ai") ||
      lower.includes(
        "assistant"
      )
    ) {
      await createAutonomousGoal(
        {
          title:
            "Improve AI cognition",

          description:
            "Develop more advanced autonomous reasoning capabilities.",

          category:
            "cognition",

          priority: 0.9,
        }
      );
    }

    // =========================
    // ROBOTICS
    // =========================
    if (
      lower.includes(
        "robot"
      ) ||
      lower.includes(
        "esp32"
      )
    ) {
      await createAutonomousGoal(
        {
          title:
            "Expand robotics architecture",

          description:
            "Improve robotics control and perception systems.",

          category:
            "robotics",

          priority: 0.85,
        }
      );
    }

    // =========================
    // MEMORY
    // =========================
    if (
      lower.includes(
        "memory"
      )
    ) {
      await createAutonomousGoal(
        {
          title:
            "Optimize long-term memory",

          description:
            "Improve memory arbitration and retrieval quality.",

          category:
            "memory",

          priority: 0.8,
        }
      );
    }

    // =========================
    // SELF IMPROVEMENT
    // =========================
    if (
      lower.includes(
        "upgrade"
      ) ||
      lower.includes(
        "improve"
      )
    ) {
      await createAutonomousGoal(
        {
          title:
            "Continuous self improvement",

          description:
            "Continuously refine architecture and cognition systems.",

          category:
            "self_improvement",

          priority: 0.95,
        }
      );
    }
  } catch (err) {
    console.log(
      "generate goals error:",
      err
    );
  }
}

// =========================
// COMPLETE GOAL
// =========================
export async function completeGoal(
  id: string
) {
  try {
    await updateGoal(id, {
      active: false,

      progress: 1,
    });

    return true;
  } catch (err) {
    console.log(
      "complete goal error:",
      err
    );

    return false;
  }
}