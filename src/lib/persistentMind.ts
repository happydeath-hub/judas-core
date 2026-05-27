import { adminDb } from "@/lib/firebaseAdmin";

import { getInternalState, updateInternalState } from "@/lib/internalState";
import { getEmotionState, updateEmotionState } from "@/lib/emotionalCore";

import { getWorldContext } from "@/lib/worldModel";
import { getActiveGoals } from "@/lib/autonomousGoals";
import { getCuriosityContext } from "@/lib/curiosityEngine";

// =========================
// TYPES
// =========================
export type PersistentSnapshot = {
  id?: string;

  timestamp: number;

  internalState: any;
  emotionalState: any;

  worldContext: string;

  goals: string;
  curiosity: string;

  summary: string;
};

// =========================
// BUILD SUMMARY
// =========================
function buildSummary(state: any, emotion: any, world: string, goals: string) {
  return `
Persistent cognitive snapshot.

Focus: ${state?.focus?.toFixed?.(2) ?? 0}
Confidence: ${state?.confidence?.toFixed?.(2) ?? 0}
Stress: ${state?.stress?.toFixed?.(2) ?? 0}
Self Awareness: ${state?.selfAwareness?.toFixed?.(2) ?? 0}

Empathy: ${emotion?.empathy?.toFixed?.(2) ?? 0}
Curiosity: ${emotion?.curiosity?.toFixed?.(2) ?? 0}
Emotional Stability: ${emotion?.emotionalStability?.toFixed?.(2) ?? 0}

World Context:
${world}

Goals:
${goals}
`;
}

// =========================
// CREATE SNAPSHOT
// =========================
export async function createPersistentSnapshot() {
  try {
    const [state, emotion, world, goalsRaw, curiosity] = await Promise.all([
      getInternalState(),
      getEmotionState(),
      getWorldContext(),
      getActiveGoals(),
      getCuriosityContext(),
    ]);

    // 🔥 FIX: convert goals array → string
    const goals = Array.isArray(goalsRaw)
      ? goalsRaw.map((g: any) => g.goal).join("\n")
      : String(goalsRaw || "");

    const summary = buildSummary(state, emotion, world, goals);

    const payload: PersistentSnapshot = {
      timestamp: Date.now(),

      internalState: state,
      emotionalState: emotion,

      worldContext: world,

      goals,
      curiosity,

      summary,
    };

    const ref = await adminDb
      .collection("persistent_mind")
      .add(payload);

    return {
      id: ref.id,
      ...payload,
    };
  } catch (err) {
    console.log("persistent snapshot error:", err);
    return null;
  }
}

// =========================
// GET LATEST SNAPSHOT
// =========================
export async function getLatestPersistentSnapshot() {
  try {
    const snapshot = await adminDb
      .collection("persistent_mind")
      .orderBy("timestamp", "desc")
      .limit(1)
      .get();

    if (snapshot.empty) return null;

    const doc = snapshot.docs[0];

    return {
      id: doc.id,
      ...(doc.data() as PersistentSnapshot),
    };
  } catch (err) {
    console.log("get persistent snapshot error:", err);
    return null;
  }
}

// =========================
// RECOVERY LOOP
// =========================
export async function persistentRecoveryLoop() {
  try {
    const state = await getInternalState();
    const emotion = await getEmotionState();

    await updateInternalState({
      stress: Math.max(0, state.stress - 0.03),
      energy: Math.min(1, state.energy + 0.02),

      // ❌ REMOVED: stability (NOT EXISTS ANYMORE)
    });

    await updateEmotionState({
      frustration: Math.max(0, emotion.frustration - 0.03),

      emotionalStability: Math.min(
        1,
        emotion.emotionalStability + 0.02
      ),
    });

    return true;
  } catch (err) {
    console.log("persistent recovery error:", err);
    return false;
  }
}

// =========================
// CONTEXT
// =========================
export async function getPersistentMindContext() {
  try {
    const latest = await getLatestPersistentSnapshot();

    if (!latest) return "";

    return `
=== PERSISTENT MIND ===

${latest.summary}
`;
  } catch {
    return "";
  }
}