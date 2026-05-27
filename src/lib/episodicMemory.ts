import { adminDb } from "@/lib/firebaseAdmin";
import { generateEmbedding } from "@/lib/embedding";

export type EpisodicType =
  | "chat"
  | "technical"
  | "goal"
  | "emotion";

export async function storeEpisodicMemory(data: {
  event: string;
  type: EpisodicType;
  importance: number;
  tags?: string[];
  context?: string;
}) {
  try {
    const now = new Date().toISOString();

    // =========================
    // GENERATE EMBEDDING
    // =========================
    const embedding =
      await generateEmbedding(data.event);

    // =========================
    // SAVE MEMORY
    // =========================
    await adminDb
      .collection("episodic_memory")
      .add({
        userId: "main",

        event: data.event,
        type: data.type,

        importance: Math.max(
          0,
          Math.min(1, data.importance)
        ),

        tags: data.tags || [],

        context:
          data.context || "chat",

        embedding,

        timestamp: now,
        createdAt: now,
      });

  } catch (err) {
    console.log(
      "episodic memory save failed:",
      err
    );
  }
}