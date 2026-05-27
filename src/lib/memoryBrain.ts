import { getAttentionMemory } from "@/lib/memoryAttention";
import { adminDb } from "@/lib/firebaseAdmin";

// =========================
// MEMORY BRAIN CONFIG
// =========================
type Memory = {
  id?: string;
  memory_text?: string;
  event?: string;
  type?: string;
  importance?: number;
  attention?: number;
  score?: number;
};

// =========================
// NORMALIZER
// =========================
function normalize(mem: Memory[]) {
  return mem
    .filter(m => m && (m.memory_text || m.event))
    .map(m => ({
      text: m.memory_text || m.event,
      type: m.type || "chat",
      importance: m.importance || 0.3,
      attention: m.attention || 0,
    }));
}

// =========================
// MEMORY BRAIN CORE
// =========================
export async function getMemoryBrain(query: string) {
  try {
    // =========================
    // STEP 1: ATTENTION MEMORY
    // =========================
    const attentionMemories = await getAttentionMemory(query);

    const memories = normalize(attentionMemories);

    // =========================
    // STEP 2: CONTEXT RE-RANKING
    // =========================
    const q = query.toLowerCase();

    const reranked = memories.map(m => {
      let boost = 0;

      // technical boost
      if (q.includes("error") && m.type === "technical") boost += 0.2;

      if (q.includes("robot") && m.type === "technical") boost += 0.15;

      if (q.includes("goal") && m.type === "goal") boost += 0.15;

      if (q.includes("feel") && m.type === "emotion") boost += 0.2;

      return {
        ...m,
        finalScore:
          m.attention * 0.6 +
          m.importance * 0.25 +
          boost,
      };
    });

    reranked.sort((a, b) => b.finalScore - a.finalScore);

    // =========================
    // STEP 3: DYNAMIC MEMORY WINDOW
    // =========================
    let limit = 6;

    if (q.length > 120) limit = 10;
    if (q.includes("architecture")) limit = 12;
    if (q.includes("debug")) limit = 8;

    const selected = reranked.slice(0, limit);

    // =========================
    // STEP 4: PROMPT FORMAT
    // =========================
    const formatted = selected
      .map((m, i) =>
        `[#${i + 1}] (${m.type}) ${m.text}`
      )
      .join("\n");

    // =========================
    // STEP 5: REINFORCEMENT UPDATE
    // =========================
    for (const m of selected) {
      if (!m.text) continue;

      const snap = await adminDb
        .collection("long_memory")
        .where("memory_text", "==", m.text)
        .limit(1)
        .get();

      snap.forEach(doc => {
        const data = doc.data();

        adminDb
          .collection("long_memory")
          .doc(doc.id)
          .set(
            {
              accessCount: (data.accessCount || 0) + 1,
              lastAccessed: new Date().toISOString(),
              reinforcementScore:
                (data.reinforcementScore || 0) + 0.05,
            },
            { merge: true }
          );
      });
    }

    // =========================
    // STEP 6: OPTIONAL SELF HEALING TRIGGER
    // =========================
    if (Math.random() < 0.1) {
      console.log("Memory Brain: triggering light cleanup cycle");

      const weakMemories = await adminDb
        .collection("long_memory")
        .where("importance", "<", 0.2)
        .limit(10)
        .get();

      for (const doc of weakMemories.docs) {
        await doc.ref.delete();
      }
    }

    return {
      memories: selected,
      formatted,
    };
  } catch (err) {
    console.log("memory brain error:", err);
    return {
      memories: [],
      formatted: "",
    };
  }
}