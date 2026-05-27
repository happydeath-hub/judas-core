import { adminDb } from "@/lib/firebaseAdmin";

import { getInternalState, updateInternalState } from "@/lib/internalState";
import { getEmotionState, updateEmotionState } from "@/lib/emotionalCore";

import { getWorldContext } from "@/lib/worldModel";
import { getActiveGoals } from "@/lib/autonomousGoals";
import { getCuriosityTopics } from "@/lib/curiosityEngine";

// =========================
// TYPES
// =========================
export type ImprovementTask = {
  id?: string;
  title: string;
  category: string;
  priority: number;
  status: "pending" | "running" | "completed";
  createdAt: number;
  updatedAt: number;
};

// =========================
// CREATE TASK
// =========================
export async function createImprovementTask(
  input: Partial<ImprovementTask>
) {
  try {
    if (!input.title) return null;

    const payload: ImprovementTask = {
      title: input.title,
      category: input.category || "general",
      priority: typeof input.priority === "number" ? input.priority : 0.5,
      status: input.status || "pending",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const ref = await adminDb.collection("self_improvement").add(payload);

    return { id: ref.id, ...payload };
  } catch (err) {
    console.log("create improvement task error:", err);
    return null;
  }
}

// =========================
// GET TASKS
// =========================
export async function getImprovementTasks(limit = 20) {
  try {
    const snapshot = await adminDb
      .collection("self_improvement")
      .orderBy("priority", "desc")
      .limit(limit)
      .get();

    return snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...(doc.data() as ImprovementTask),
        }) as ImprovementTask
    );
  } catch (err) {
    console.log("get improvement tasks error:", err);
    return [];
  }
}

// =========================
// UPDATE STATUS
// =========================
export async function updateImprovementStatus(
  id: string,
  status: "pending" | "running" | "completed"
) {
  try {
    await adminDb.collection("self_improvement").doc(id).set(
      {
        status,
        updatedAt: Date.now(),
      },
      { merge: true }
    );

    return true;
  } catch (err) {
    console.log("update improvement status error:", err);
    return false;
  }
}

// =========================
// ANALYZE SELF IMPROVEMENT
// =========================
export async function analyzeSelfImprovement() {
  try {
    const [state, emotion, goals, world, curiosity] = await Promise.all([
      getInternalState(),
      getEmotionState(),
      getActiveGoals(),
      getWorldContext(),
      getCuriosityTopics(10),
    ]);

    if (state.confidence < 0.5) {
      await createImprovementTask({
        title: "Improve reasoning reliability",
        category: "reasoning",
        priority: 0.9,
      });
    }

    if (state.stress > 0.6) {
      await createImprovementTask({
        title: "Optimize cognitive efficiency",
        category: "optimization",
        priority: 0.85,
      });
    }

    if (emotion.curiosity > 0.75) {
      await createImprovementTask({
        title: "Explore advanced autonomous cognition",
        category: "research",
        priority: 0.95,
      });
    }

    if (world.length < 40) {
      await createImprovementTask({
        title: "Expand world understanding",
        category: "world_model",
        priority: 0.8,
      });
    }

    if (goals.length < 30) {
      await createImprovementTask({
        title: "Develop stronger long-term goals",
        category: "autonomy",
        priority: 0.75,
      });
    }

    if (curiosity.length > 6) {
      await createImprovementTask({
        title: "Organize curiosity priorities",
        category: "curiosity",
        priority: 0.65,
      });
    }
  } catch (err) {
    console.log("analyze self improvement error:", err);
  }
}

// =========================
// LOOP
// =========================
export async function runSelfImprovementLoop() {
  try {
    await analyzeSelfImprovement();

    const tasks = await getImprovementTasks(10);
    const pending = tasks.filter((t) => t.status === "pending");

    if (pending.length > 0) {
      const top = pending[0];

      await updateImprovementStatus(top.id || "", "running");

      const state = await getInternalState();
      const emotion = await getEmotionState();

      await updateInternalState({
        confidence: Math.min(1, state.confidence + 0.02),
        selfAwareness: Math.min(1, state.selfAwareness + 0.01),
      });

      // ❌ FIX: stability → emotionalStability
      await updateEmotionState({
        emotionalStability: Math.min(
          1,
          emotion.emotionalStability + 0.01
        ),
      });

      await updateImprovementStatus(top.id || "", "completed");
    }

    return true;
  } catch (err) {
    console.log("self improvement loop error:", err);
    return false;
  }
}

// =========================
// CONTEXT
// =========================
export async function getSelfImprovementContext() {
  try {
    const tasks = await getImprovementTasks(10);

    return tasks.map((t) => `- ${t.title} [${t.status}]`).join("\n");
  } catch {
    return "";
  }
}