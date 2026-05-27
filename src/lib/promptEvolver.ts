import { adminDb } from "@/lib/firebaseAdmin";

export type PromptProfile = {
  style?: "strict" | "balanced" | "creative";
  verbosityBias?: number;
  reasoningBias?: number;
  toolBias?: number;
  failurePatterns?: string[];
  successPatterns?: string[];
};

// =========================
// DEFAULT PROFILE
// =========================
const DEFAULT_PROFILE: PromptProfile = {
  style: "balanced",
  verbosityBias: 0,
  reasoningBias: 0.5,
  toolBias: 0.5,
  failurePatterns: [],
  successPatterns: [],
};

// =========================
// LOAD PROFILE
// =========================
export async function getPromptProfile(): Promise<PromptProfile> {
  try {
    const doc = await adminDb
      .collection("prompt_profile")
      .doc("global")
      .get();

    return {
      ...DEFAULT_PROFILE,
      ...(doc.data() || {}),
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

// =========================
// UPDATE FROM SUCCESS SIGNAL
// =========================
export async function reinforcePromptSuccess(pattern: string) {
  const ref = adminDb.collection("prompt_profile").doc("global");

  const current = await ref.get();
  const data = current.data() || DEFAULT_PROFILE;

  const updated = {
    ...data,
    successPatterns: [
      ...(data.successPatterns || []),
      pattern,
    ].slice(-50),
  };

  await ref.set(updated, { merge: true });
}

// =========================
// UPDATE FROM FAILURE SIGNAL
// =========================
export async function reinforcePromptFailure(pattern: string) {
  const ref = adminDb.collection("prompt_profile").doc("global");

  const current = await ref.get();
  const data = current.data() || DEFAULT_PROFILE;

  const updated = {
    ...data,
    failurePatterns: [
      ...(data.failurePatterns || []),
      pattern,
    ].slice(-50),
  };

  await ref.set(updated, { merge: true });
}

// =========================
// EVOLVE PROMPT
// =========================
export async function evolvePrompt(basePrompt: string, message: string) {
  const profile = await getPromptProfile();

  let evolved = basePrompt;

  // =========================
  // STYLE ADAPTATION
  // =========================
  if (profile.style === "strict") {
    evolved += "\n- Answer in strict structured format.";
  }

  if (profile.style === "creative") {
    evolved += "\n- Be creative and flexible in explanations.";
  }

  // =========================
  // VERBOSITY CONTROL
  // =========================
  if ((profile.verbosityBias || 0) > 0.6) {
    evolved += "\n- Provide detailed explanations.";
  } else if ((profile.verbosityBias || 0) < -0.3) {
    evolved += "\n- Keep responses concise.";
  }

  // =========================
  // REASONING BIAS
  // =========================
  if ((profile.reasoningBias || 0) > 0.6) {
    evolved += "\n- Always think step-by-step.";
  }

  if ((profile.toolBias || 0) > 0.6) {
    evolved += "\n- Prefer using tools when available.";
  }

  // =========================
  // FAILURE MEMORY ADJUSTMENT
  // =========================
  const lower = message.toLowerCase();

  const recentFailures = (profile.failurePatterns || []).slice(-5);

  if (recentFailures.some((p) => lower.includes(p))) {
    evolved += "\n- Avoid previously failed reasoning patterns.";
  }

  // =========================
  // SUCCESS MEMORY BOOST
  // =========================
  const recentSuccess = (profile.successPatterns || []).slice(-5);

  if (recentSuccess.some((p) => lower.includes(p))) {
    evolved += "\n- Use previously successful response style.";
  }

  return evolved;
}