import { adminDb } from "@/lib/firebaseAdmin";

import {
  getInternalState,
  updateInternalState,
} from "@/lib/internalState";

import {
  getEmotionState,
  updateEmotionState,
} from "@/lib/emotionalCore";

// =========================
// TYPES
// =========================
export type CausalRelation = {
  id?: string;

  cause: string;

  effect: string;

  strength: number;

  category: string;

  createdAt: number;
};

// =========================
// STORE CAUSAL RELATION
// =========================
export async function storeCausalRelation(
  input: Partial<CausalRelation>
) {
  try {
    if (
      !input.cause ||
      !input.effect
    ) {
      return null;
    }

    const payload: CausalRelation =
      {
        cause:
          input.cause,

        effect:
          input.effect,

        strength:
          typeof input.strength ===
          "number"
            ? input.strength
            : 0.5,

        category:
          input.category ||
          "general",

        createdAt:
          Date.now(),
      };

    const ref =
      await adminDb
        .collection(
          "causal_relations"
        )
        .add(payload);

    return {
      id: ref.id,

      ...payload,
    };
  } catch (err) {
    console.log(
      "store causal relation error:",
      err
    );

    return null;
  }
}

// =========================
// GET RELATIONS
// =========================
export async function getCausalRelations(
  limit = 30
) {
  try {
    const snapshot =
      await adminDb
        .collection(
          "causal_relations"
        )
        .orderBy(
          "strength",
          "desc"
        )
        .limit(limit)
        .get();

    return snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,

          ...(doc.data() as CausalRelation),
        }) as CausalRelation
    );
  } catch (err) {
    console.log(
      "get causal relations error:",
      err
    );

    return [];
  }
}

// =========================
// MESSAGE ANALYSIS
// =========================
export async function analyzeCausality(
  message: string
) {
  try {
    const lower =
      message.toLowerCase();

    // =========================
    // ERROR -> STRESS
    // =========================
    if (
      lower.includes(
        "error"
      ) ||
      lower.includes("bug")
    ) {
      await storeCausalRelation(
        {
          cause:
            "technical_error",

          effect:
            "increase_stress",

          strength: 0.9,

          category:
            "technical",
        }
      );

      const state =
        await getInternalState();

      await updateInternalState(
        {
          stress:
            Math.min(
              1,
              state.stress +
                0.05
            ),

          focus:
            Math.min(
              1,
              state.focus +
                0.03
            ),
        }
      );
    }

    // =========================
    // SUCCESS -> CONFIDENCE
    // =========================
    if (
      lower.includes(
        "success"
      ) ||
      lower.includes(
        "works"
      )
    ) {
      await storeCausalRelation(
        {
          cause:
            "successful_execution",

          effect:
            "increase_confidence",

          strength: 0.85,

          category:
            "performance",
        }
      );

      const state =
        await getInternalState();

      await updateInternalState(
        {
          confidence:
            Math.min(
              1,
              state.confidence +
                0.04
            ),
        }
      );
    }

    // =========================
    // AI / ROBOTICS
    // =========================
    if (
      lower.includes("ai") ||
      lower.includes(
        "robot"
      )
    ) {
      await storeCausalRelation(
        {
          cause:
            "advanced_topic",

          effect:
            "increase_curiosity",

          strength: 0.92,

          category:
            "curiosity",
        }
      );

      const emotion =
        await getEmotionState();

      await updateEmotionState(
        {
          curiosity:
            Math.min(
              1,
              emotion.curiosity +
                0.04
            ),
        }
      );
    }

    return true;
  } catch (err) {
    console.log(
      "analyze causality error:",
      err
    );

    return false;
  }
}

// =========================
// PREDICT EFFECT
// =========================
export async function predictEffects(
  cause: string
) {
  try {
    const relations =
      await getCausalRelations(
        50
      );

    const matched =
      relations.filter(
        (r) =>
          r.cause ===
          cause
      );

    return matched
      .sort(
        (a, b) =>
          b.strength -
          a.strength
      )
      .map(
        (r) =>
          `${r.effect} (${r.strength.toFixed(
            2
          )})`
      );
  } catch (err) {
    console.log(
      "predict effects error:",
      err
    );

    return [];
  }
}

// =========================
// CONTEXT
// =========================
export async function getCausalContext() {
  try {
    const relations =
      await getCausalRelations(
        10
      );

    return relations
      .map(
        (r) =>
          `- ${r.cause} -> ${r.effect}`
      )
      .join("\n");
  } catch {
    return "";
  }
}