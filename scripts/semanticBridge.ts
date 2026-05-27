import { adminDb } from "@/lib/firebaseAdmin";
import { generateEmbedding } from "@/lib/embedding";

type EpisodicItem = {
  id: string;
  event: string;
  type?: string;
  importance?: number;
  embedding?: number[];
  createdAt?: string;
};

// =========================
// COSINE SIMILARITY
// =========================
function cosineSimilarity(a: number[], b: number[]) {
  if (!a?.length || !b?.length) return 0;

  const len = Math.min(a.length, b.length);

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < len; i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;

    dot += x * y;
    normA += x * x;
    normB += y * y;
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (!denom) return 0;

  return dot / denom;
}

// =========================
// FETCH EPISODIC MEMORY (SAFE)
// =========================
async function fetchEpisodic(limit = 200): Promise<EpisodicItem[]> {
  const snap = await adminDb
    .collection("episodic_memory")
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();

  return snap.docs.map(doc => {
    const data = doc.data() as EpisodicItem;

    // ✅ FIX: prevent id overwrite warning
    const { id, ...safeData } = data;

    return {
      ...safeData,
      id: doc.id, // Firestore source of truth
    };
  });
}

// =========================
// MAIN SEMANTIC BRIDGE
// =========================
export async function runSemanticBridge() {
  try {
    console.log("START SEMANTIC BRIDGE V2");

    const episodic = await fetchEpisodic(200);

    if (!episodic.length || episodic.length < 10) return;

    const clusters: EpisodicItem[][] = [];
    const used = new Set<string>();

    // =========================
    // CLUSTERING
    // =========================
    for (let i = 0; i < episodic.length; i++) {
      const base = episodic[i];
      if (!base || used.has(base.id)) continue;

      const cluster: EpisodicItem[] = [base];
      used.add(base.id);

      for (let j = i + 1; j < episodic.length; j++) {
        const target = episodic[j];
        if (!target || used.has(target.id)) continue;

        const sim = cosineSimilarity(
          base.embedding || [],
          target.embedding || []
        );

        if (sim > 0.8) {
          cluster.push(target);
          used.add(target.id);
        }
      }

      clusters.push(cluster);
    }

    console.log("CLUSTERS FOUND:", clusters.length);

    let created = 0;

    // =========================
    // SEMANTIC GENERATION
    // =========================
    for (const cluster of clusters) {
      if (cluster.length < 2) continue;

      const textBlock = cluster.map(c => c.event).join("\n");

      const embedding = await generateEmbedding(textBlock);

      const representative = cluster[0];

      const insight =
        cluster.length >= 3
          ? generateInsight(cluster)
          : `User experienced: ${representative.event}`;

      await adminDb.collection("semantic_memory").add({
        insight,
        embedding,
        sourceCount: cluster.length,
        type: representative.type || "general",
        createdAt: new Date().toISOString(),
        tags: ["semantic_bridge"],
      });

      created++;
    }

    console.log("SEMANTIC BRIDGE DONE V2", {
      clusters: clusters.length,
      created,
    });

    return {
      clusters: clusters.length,
      created,
    };
  } catch (err) {
    console.log("semantic bridge error:", err);
  }
}

// =========================
// INSIGHT GENERATOR
// =========================
function generateInsight(cluster: EpisodicItem[]) {
  const types = cluster.map(c => c.type);

  if (types.includes("technical")) {
    return "User frequently encounters recurring technical issues.";
  }

  if (types.includes("goal")) {
    return "User shows consistent goal-oriented behavior across interactions.";
  }

  if (types.includes("emotion")) {
    return "User exhibits recurring emotional patterns over time.";
  }

  return "User shows repeated behavioral pattern across multiple interactions.";
}