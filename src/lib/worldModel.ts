import { adminDb } from "@/lib/firebaseAdmin";

// =========================
// TYPES
// =========================
export type WorldKnowledge = {
  id?: string;

  topic: string;

  category: string;

  description: string;

  confidence: number;

  source?: string;

  importance?: number;

  createdAt: number;

  updatedAt: number;
};

// =========================
// CREATE KNOWLEDGE
// =========================
export async function addWorldKnowledge(
  input: Partial<WorldKnowledge>
) {
  try {
    if (!input.topic) return;

    const payload: WorldKnowledge = {
      topic: input.topic,

      category:
        input.category ||
        "general",

      description:
        input.description ||
        "",

      confidence:
        typeof input.confidence ===
        "number"
          ? input.confidence
          : 0.7,

      source:
        input.source ||
        "internal",

      importance:
        typeof input.importance ===
        "number"
          ? input.importance
          : 0.5,

      createdAt:
        Date.now(),

      updatedAt:
        Date.now(),
    };

    await adminDb
      .collection(
        "world_model"
      )
      .add(payload);

    return payload;
  } catch (err) {
    console.log(
      "add world knowledge error:",
      err
    );

    return null;
  }
}

// =========================
// GET WORLD KNOWLEDGE
// =========================
export async function getWorldKnowledge(
  limit = 30
) {
  try {
    const snapshot =
      await adminDb
        .collection(
          "world_model"
        )
        .orderBy(
          "importance",
          "desc"
        )
        .limit(limit)
        .get();

    return snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,

          ...(doc.data() as WorldKnowledge),
        }) as WorldKnowledge
    );
  } catch (err) {
    console.log(
      "get world knowledge error:",
      err
    );

    return [];
  }
}

// =========================
// SEARCH WORLD KNOWLEDGE
// =========================
export async function searchWorldKnowledge(
  query: string
) {
  try {
    const lower =
      query.toLowerCase();

    const data =
      await getWorldKnowledge(
        50
      );

    return data.filter((k) => {
      const text = `
${k.topic}
${k.category}
${k.description}
`
        .toLowerCase();

      return text.includes(
        lower
      );
    });
  } catch (err) {
    console.log(
      "search world knowledge error:",
      err
    );

    return [];
  }
}

// =========================
// GET WORLD CONTEXT
// =========================
export async function getWorldContext() {
  try {
    const data =
      await getWorldKnowledge(
        20
      );

    return data
      .map(
        (k) =>
          `- [${k.category}] ${k.topic}: ${k.description}`
      )
      .join("\n");
  } catch (err) {
    console.log(
      "world context error:",
      err
    );

    return "";
  }
}

// =========================
// AUTO LEARN FROM MESSAGE
// =========================
export async function learnFromMessage(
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
      await addWorldKnowledge(
        {
          topic:
            "Artificial Intelligence",

          category:
            "technology",

          description:
            "AI systems can reason, plan, and learn.",

          confidence: 0.8,

          importance: 0.7,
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
      await addWorldKnowledge(
        {
          topic: "Robotics",

          category:
            "engineering",

          description:
            "Robotics combines sensors, control systems, and AI.",

          confidence: 0.8,

          importance: 0.8,
        }
      );
    }

    // =========================
    // PROGRAMMING
    // =========================
    if (
      lower.includes(
        "next.js"
      ) ||
      lower.includes(
        "typescript"
      ) ||
      lower.includes(
        "firebase"
      )
    ) {
      await addWorldKnowledge(
        {
          topic:
            "Software Engineering",

          category:
            "programming",

          description:
            "Modern software systems use modular architectures.",

          confidence: 0.75,

          importance: 0.7,
        }
      );
    }
  } catch (err) {
    console.log(
      "learn world error:",
      err
    );
  }
}

// =========================
// UPDATE KNOWLEDGE
// =========================
export async function updateWorldKnowledge(
  id: string,
  updates: Partial<WorldKnowledge>
) {
  try {
    await adminDb
      .collection(
        "world_model"
      )
      .doc(id)
      .set(
        {
          ...updates,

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
      "update world knowledge error:",
      err
    );

    return false;
  }
}