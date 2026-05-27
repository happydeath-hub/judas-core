import { adminDb } from "@/lib/firebaseAdmin";

export type PromptProfile = {
  base_prompt?: string;

  personality_instruction?: string;

  style?: string;

  verbosity_bias?: number;

  reasoning_bias?: number;

  tool_bias?: number;

  reasoning_rules?: string[];

  success_patterns?: string[];

  failure_patterns?: string[];

  cognitive_policy?: {
    gunakan_penalaran?: boolean;

    gunakan_tools?: boolean;

    mode_adaptif?: boolean;
  };

  memory_policy?: {
    jumlah_memori_maksimal?: number;

    prioritas_memori_penting?: number;

    aktif_semantic_search?: boolean;
  };

  tool_policy?: {
    aktif?: boolean;

    alat_diizinkan?: string[];
  };

  version?: string;
};

const DEFAULT_PROFILE: PromptProfile = {
  base_prompt:
    "Anda adalah Judas AI, asisten cerdas dengan memori dan penalaran.",

  personality_instruction:
    "Gunakan bahasa Indonesia natural dan terstruktur.",

  style: "balanced",

  verbosity_bias: 0.5,

  reasoning_bias: 0.7,

  tool_bias: 0.6,

  reasoning_rules: [
    "Pahami konteks sebelum menjawab",
    "Gunakan memori jika relevan",
    "Jawaban teknis harus terstruktur",
  ],

  success_patterns: [
    "jawaban jelas",
    "step by step",
  ],

  failure_patterns: [
    "jawaban tidak relevan",
    "jawaban terlalu umum",
  ],

  cognitive_policy: {
    gunakan_penalaran: true,
    gunakan_tools: true,
    mode_adaptif: true,
  },

  memory_policy: {
    jumlah_memori_maksimal: 6,
    prioritas_memori_penting: 0.4,
    aktif_semantic_search: true,
  },

  tool_policy: {
    aktif: true,
    alat_diizinkan: [
      "memory",
      "reasoning",
      "planning",
      "action_loop",
    ],
  },

  version: "v1.0.0",
};

// =========================
// LOAD PROMPT PROFILE
// =========================
export async function getPromptProfile(): Promise<PromptProfile> {
  try {
    const snap = await adminDb
      .collection("prompt_profile")
      .doc("global")
      .get();

    if (!snap.exists) {
      return DEFAULT_PROFILE;
    }

    const data = snap.data() || {};

    return {
      ...DEFAULT_PROFILE,
      ...data,
    };
  } catch (err) {
    console.log(
      "prompt profile error:",
      err
    );

    return DEFAULT_PROFILE;
  }
}

// =========================
// BUILD SYSTEM PROMPT
// =========================
export function buildSystemPrompt(
  profile: PromptProfile
) {
  return `
${profile.base_prompt || ""}

PERSONALITY:
${profile.personality_instruction || ""}

STYLE:
${profile.style || "balanced"}

VERBOSITY_BIAS:
${profile.verbosity_bias || 0.5}

REASONING_BIAS:
${profile.reasoning_bias || 0.5}

TOOL_BIAS:
${profile.tool_bias || 0.5}

REASONING_RULES:
${(profile.reasoning_rules || [])
  .map((r) => `- ${r}`)
  .join("\n")}

SUCCESS_PATTERNS:
${(profile.success_patterns || [])
  .map((r) => `- ${r}`)
  .join("\n")}

FAILURE_PATTERNS:
${(profile.failure_patterns || [])
  .map((r) => `- ${r}`)
  .join("\n")}
`;
}