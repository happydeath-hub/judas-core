import { adminDb } from "@/lib/firebaseAdmin";

// =========================
// SUBSYSTEM TYPES
// =========================
export type MonologueLoopState = {
  lastRun: number;
  cooldown: number;
  active: boolean;
  intensityThreshold: number;
  stabilityFactor: number;
};

export type LastMonologue = {
  dominantThought: string;
  internalTension: number;
  cognitiveMomentum: number;
  existentialActivity: number;
  generatedAt: number;
};

// =========================
// INTERNAL STATE (EXPANDED)
// =========================
export type InternalState = {
  // =========================
  // CORE COGNITIVE STATE
  // =========================
  energy: number;
  focus: number;
  confidence: number;
  stability: number;
  curiosity: number;
  stress: number;
  cognitiveLoad: number;
  selfAwareness: number;
  motivation: number;
  lastUpdated: number;

  // =========================
  // SUBSYSTEM COGNITIVE STATE
  // =========================
  monologueLoopState?: MonologueLoopState;
  lastMonologue?: LastMonologue;

  // future-proof hooks (important for next layers)
  dreamState?: any;
  imaginationState?: any;
  narrativeState?: any;
  identityState?: any;
};

// =========================
// DEFAULT STATE
// =========================
const DEFAULT_STATE: InternalState = {
  energy: 0.8,
  focus: 0.7,
  confidence: 0.7,
  stability: 0.8,
  curiosity: 0.6,
  stress: 0.2,
  cognitiveLoad: 0.3,
  selfAwareness: 0.5,
  motivation: 0.7,
  lastUpdated: Date.now(),

  monologueLoopState: {
    lastRun: 0,
    cooldown: 15000,
    active: true,
    intensityThreshold: 0.55,
    stabilityFactor: 0.8,
  },

  lastMonologue: undefined,
};

// =========================
// CLAMP
// =========================
function clamp(v: number) {
  return Math.max(0, Math.min(1, v));
}

// =========================
// GET STATE
// =========================
export async function getInternalState(): Promise<InternalState> {
  try {
    const doc = await adminDb
      .collection("metacognition")
      .doc("main")
      .get();

    if (!doc.exists) {
      await adminDb
        .collection("metacognition")
        .doc("main")
        .set(DEFAULT_STATE);

      return DEFAULT_STATE;
    }

    const data = doc.data() as Partial<InternalState>;

    return {
      ...DEFAULT_STATE,

      energy: typeof data.energy === "number" ? data.energy : DEFAULT_STATE.energy,
      focus: typeof data.focus === "number" ? data.focus : DEFAULT_STATE.focus,
      confidence: typeof data.confidence === "number" ? data.confidence : DEFAULT_STATE.confidence,
      stability: typeof data.stability === "number" ? data.stability : DEFAULT_STATE.stability,
      curiosity: typeof data.curiosity === "number" ? data.curiosity : DEFAULT_STATE.curiosity,
      stress: typeof data.stress === "number" ? data.stress : DEFAULT_STATE.stress,
      cognitiveLoad: typeof data.cognitiveLoad === "number" ? data.cognitiveLoad : DEFAULT_STATE.cognitiveLoad,
      selfAwareness: typeof data.selfAwareness === "number" ? data.selfAwareness : DEFAULT_STATE.selfAwareness,
      motivation: typeof data.motivation === "number" ? data.motivation : DEFAULT_STATE.motivation,
      lastUpdated: data.lastUpdated || Date.now(),

      monologueLoopState: data.monologueLoopState ?? DEFAULT_STATE.monologueLoopState,
      lastMonologue: data.lastMonologue ?? undefined,
    };
  } catch (err) {
    console.log("internal state error:", err);
    return DEFAULT_STATE;
  }
}

// =========================
// UPDATE STATE
// =========================
export async function updateInternalState(
  updates: Partial<InternalState>
) {
  try {
    const current = await getInternalState();

    const next: InternalState = {
      ...current,

      energy: clamp(updates.energy ?? current.energy),
      focus: clamp(updates.focus ?? current.focus),
      confidence: clamp(updates.confidence ?? current.confidence),
      stability: clamp(updates.stability ?? current.stability),
      curiosity: clamp(updates.curiosity ?? current.curiosity),
      stress: clamp(updates.stress ?? current.stress),
      cognitiveLoad: clamp(updates.cognitiveLoad ?? current.cognitiveLoad),
      selfAwareness: clamp(updates.selfAwareness ?? current.selfAwareness),
      motivation: clamp(updates.motivation ?? current.motivation),

      monologueLoopState:
        updates.monologueLoopState ?? current.monologueLoopState,

      lastMonologue:
        updates.lastMonologue ?? current.lastMonologue,

      lastUpdated: Date.now(),
    };

    await adminDb.collection("metacognition").doc("main").set(next);

    return next;
  } catch (err) {
    console.log("update internal state error:", err);
    return null;
  }
}