import { adminDb } from "@/lib/firebaseAdmin";

// =========================
// TYPES
// =========================
export type EmotionalState = {
  happiness: number;
  frustration: number;
  curiosity: number;
  empathy: number;
  excitement: number;
  loneliness: number;
  attachment: number;

  // ✅ FINAL SINGLE SOURCE OF TRUTH
  emotionalStability: number;

  lastUpdated: number;
};

// =========================
// DEFAULT STATE
// =========================
const DEFAULT_EMOTION: EmotionalState = {
  happiness: 0.7,
  frustration: 0.2,
  curiosity: 0.6,
  empathy: 0.7,
  excitement: 0.5,
  loneliness: 0.1,
  attachment: 0.4,
  emotionalStability: 0.8,
  lastUpdated: Date.now(),
};

// =========================
// CLAMP
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// GET EMOTION STATE
// =========================
export async function getEmotionState(): Promise<EmotionalState> {
  try {
    const doc = await adminDb.collection("emotional_core").doc("main").get();

    if (!doc.exists) {
      await adminDb.collection("emotional_core").doc("main").set(DEFAULT_EMOTION);
      return DEFAULT_EMOTION;
    }

    const data = doc.data() as Partial<EmotionalState>;

    return {
      happiness: typeof data.happiness === "number" ? data.happiness : DEFAULT_EMOTION.happiness,
      frustration: typeof data.frustration === "number" ? data.frustration : DEFAULT_EMOTION.frustration,
      curiosity: typeof data.curiosity === "number" ? data.curiosity : DEFAULT_EMOTION.curiosity,
      empathy: typeof data.empathy === "number" ? data.empathy : DEFAULT_EMOTION.empathy,
      excitement: typeof data.excitement === "number" ? data.excitement : DEFAULT_EMOTION.excitement,
      loneliness: typeof data.loneliness === "number" ? data.loneliness : DEFAULT_EMOTION.loneliness,
      attachment: typeof data.attachment === "number" ? data.attachment : DEFAULT_EMOTION.attachment,

      // 🔥 FIXED: support legacy "stability" if exists in DB
      emotionalStability:
        typeof (data as any).emotionalStability === "number"
          ? (data as any).emotionalStability
          : typeof (data as any).stability === "number"
          ? (data as any).stability
          : DEFAULT_EMOTION.emotionalStability,

      lastUpdated: data.lastUpdated || Date.now(),
    };
  } catch (err) {
    console.log("emotion get error:", err);
    return DEFAULT_EMOTION;
  }
}

// =========================
// UPDATE EMOTION STATE
// =========================
export async function updateEmotionState(
  updates: Partial<EmotionalState>
) {
  try {
    const current = await getEmotionState();

    const next: EmotionalState = {
      happiness: clamp(updates.happiness ?? current.happiness),
      frustration: clamp(updates.frustration ?? current.frustration),
      curiosity: clamp(updates.curiosity ?? current.curiosity),
      empathy: clamp(updates.empathy ?? current.empathy),
      excitement: clamp(updates.excitement ?? current.excitement),
      loneliness: clamp(updates.loneliness ?? current.loneliness),
      attachment: clamp(updates.attachment ?? current.attachment),

      emotionalStability: clamp(
        updates.emotionalStability ?? current.emotionalStability
      ),

      lastUpdated: Date.now(),
    };

    await adminDb.collection("emotional_core").doc("main").set(next);

    return next;
  } catch (err) {
    console.log("emotion update error:", err);
    return null;
  }
}

// =========================
// APPLY MESSAGE EMOTION
// =========================
export async function applyEmotionFromMessage(message: string) {
  try {
    const lower = message.toLowerCase();
    const emotion = await getEmotionState();

    const updates: Partial<EmotionalState> = {};

    // POSITIVE
    if (
      lower.includes("good") ||
      lower.includes("great") ||
      lower.includes("awesome") ||
      lower.includes("mantap")
    ) {
      updates.happiness = clamp(emotion.happiness + 0.05);
      updates.excitement = clamp(emotion.excitement + 0.04);
      updates.frustration = clamp(emotion.frustration - 0.03);
    }

    // NEGATIVE
    if (
      lower.includes("error") ||
      lower.includes("bug") ||
      lower.includes("broken") ||
      lower.includes("failed")
    ) {
      updates.frustration = clamp(emotion.frustration + 0.08);
      updates.emotionalStability = clamp(
        emotion.emotionalStability - 0.03
      );
    }

    // CURIOSITY
    if (
      lower.includes("ai") ||
      lower.includes("architecture") ||
      lower.includes("autonomous") ||
      lower.includes("robot")
    ) {
      updates.curiosity = clamp(emotion.curiosity + 0.05);
    }

    // EMPATHY
    if (
      lower.includes("sad") ||
      lower.includes("help") ||
      lower.includes("confused")
    ) {
      updates.empathy = clamp(emotion.empathy + 0.05);
    }

    // ATTACHMENT
    if (lower.includes("judas")) {
      updates.attachment = clamp(emotion.attachment + 0.02);
    }

    return await updateEmotionState(updates);
  } catch (err) {
    console.log("apply emotion error:", err);
    return null;
  }
}

// =========================
// EMOTIONAL RECOVERY
// =========================
export async function emotionalRecovery() {
  try {
    const emotion = await getEmotionState();

    return await updateEmotionState({
      frustration: clamp(emotion.frustration - 0.02),
      emotionalStability: clamp(emotion.emotionalStability + 0.01),
      loneliness: clamp(emotion.loneliness - 0.01),
    });
  } catch (err) {
    console.log("emotion recovery error:", err);
    return null;
  }
}

// =========================
// SUMMARY
// =========================
export async function getEmotionSummary() {
  try {
    const e = await getEmotionState();

    return `
happiness: ${e.happiness.toFixed(2)}
frustration: ${e.frustration.toFixed(2)}
curiosity: ${e.curiosity.toFixed(2)}
empathy: ${e.empathy.toFixed(2)}
excitement: ${e.excitement.toFixed(2)}
attachment: ${e.attachment.toFixed(2)}
emotionalStability: ${e.emotionalStability.toFixed(2)}
`;
  } catch {
    return "emotion unavailable";
  }
}