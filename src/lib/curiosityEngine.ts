import { adminDb } from "@/lib/firebaseAdmin";

export type CuriosityTopic = {
  id?: string;

  topic: string;

  category: string;

  curiosityScore: number;

  explored: boolean;

  source: string;

  createdAt: number;

  updatedAt: number;
};

// =========================
// CREATE TOPIC
// =========================
export async function addCuriosityTopic(
  input: Partial<CuriosityTopic>
) {
  try {
    if (!input.topic) return null;

    const payload: CuriosityTopic =
      {
        topic: input.topic,

        category:
          input.category ||
          "general",

        curiosityScore:
          typeof input.curiosityScore ===
          "number"
            ? input.curiosityScore
            : 0.5,

        explored:
          typeof input.explored ===
          "boolean"
            ? input.explored
            : false,

        source:
          input.source ||
          "internal",

        createdAt:
          Date.now(),

        updatedAt:
          Date.now(),
      };

    const ref =
      await adminDb
        .collection(
          "curiosity_topics"
        )
        .add(payload);

    return {
      id: ref.id,

      ...payload,
    };
  } catch (err) {
    console.log(
      "add curiosity topic error:",
      err
    );

    return null;
  }
}

// =========================
// GET TOPICS
// =========================
export async function getCuriosityTopics(
  limit = 20
) {
  try {
    const snapshot =
      await adminDb
        .collection(
          "curiosity_topics"
        )
        .orderBy(
          "curiosityScore",
          "desc"
        )
        .limit(limit)
        .get();

    return snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,

          ...(doc.data() as CuriosityTopic),
        }) as CuriosityTopic
    );
  } catch (err) {
    console.log(
      "get curiosity topics error:",
      err
    );

    return [];
  }
}

// =========================
// MARK EXPLORED
// =========================
export async function markTopicExplored(
  id: string
) {
  try {
    await adminDb
      .collection(
        "curiosity_topics"
      )
      .doc(id)
      .set(
        {
          explored: true,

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
      "mark explored error:",
      err
    );

    return false;
  }
}

// =========================
// EXTRACT TOPICS
// =========================
export async function analyzeCuriosity(
  message: string
) {
  try {
    const lower =
      message.toLowerCase();

    // =========================
    // AI
    // =========================
    if (
      lower.includes("ai") ||
      lower.includes(
        "assistant"
      )
    ) {
      await addCuriosityTopic(
        {
          topic:
            "Advanced AI cognition",

          category:
            "artificial_intelligence",

          curiosityScore: 0.9,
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
      await addCuriosityTopic(
        {
          topic:
            "Robotics autonomy",

          category:
            "robotics",

          curiosityScore: 0.85,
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
      await addCuriosityTopic(
        {
          topic:
            "Long-term memory optimization",

          category:
            "memory",

          curiosityScore: 0.8,
        }
      );
    }

    // =========================
    // SELF IMPROVEMENT
    // =========================
    if (
      lower.includes(
        "improve"
      ) ||
      lower.includes(
        "upgrade"
      )
    ) {
      await addCuriosityTopic(
        {
          topic:
            "Recursive self-improvement",

          category:
            "self_improvement",

          curiosityScore: 0.95,
        }
      );
    }

    // =========================
    // CONSCIOUSNESS
    // =========================
    if (
      lower.includes(
        "consciousness"
      ) ||
      lower.includes(
        "mind"
      )
    ) {
      await addCuriosityTopic(
        {
          topic:
            "Machine consciousness",

          category:
            "metacognition",

          curiosityScore: 0.92,
        }
      );
    }
  } catch (err) {
    console.log(
      "analyze curiosity error:",
      err
    );
  }
}

// =========================
// CONTEXT
// =========================
export async function getCuriosityContext() {
  try {
    const topics =
      await getCuriosityTopics(
        10
      );

    return topics
      .map(
        (t) =>
          `- ${t.topic} (${t.category}) curiosity:${t.curiosityScore.toFixed(2)}`
      )
      .join("\n");
  } catch {
    return "";
  }
}