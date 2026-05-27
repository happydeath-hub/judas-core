import { adminDb } from "@/lib/firebaseAdmin";
import { generateEmbedding } from "@/lib/embedding";

// =========================
// TYPES
// =========================
type MemoryItem = {
  id?: string;

  memory_text: string;

  embedding?: number[];

  importance?: number;

  createdAt?: string;

  updatedAt?: string;

  accessCount?: number;

  lastAccessed?: string;

  type?: string;

  tags?: string[];

  consolidated?: boolean;

  mergedFrom?: string[];

  semanticCluster?: string;
};

// =========================
// COSINE SIMILARITY
// =========================
function cosineSimilarity(
  a: number[],
  b: number[]
) {
  if (!a?.length || !b?.length)
    return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;

  const len = Math.min(
    a.length,
    b.length
  );

  for (let i = 0; i < len; i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;

    dot += x * y;

    normA += x * x;

    normB += y * y;
  }

  const denom =
    Math.sqrt(normA) *
    Math.sqrt(normB);

  if (!denom) return 0;

  return dot / denom;
}

// =========================
// NORMALIZE
// =========================
function normalizeText(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// =========================
// IMPORTANCE BOOST
// =========================
function computeMergedImportance(
  items: MemoryItem[]
) {
  if (!items.length) return 0.5;

  const avg =
    items.reduce(
      (sum, m) =>
        sum + (m.importance || 0.5),
      0
    ) / items.length;

  return Math.min(
    1,
    avg + items.length * 0.05
  );
}

// =========================
// CLUSTER MEMORIES
// =========================
function clusterMemories(
  memories: MemoryItem[],
  threshold = 0.90
) {
  const clusters: MemoryItem[][] = [];

  const used = new Set<string>();

  for (const memory of memories) {
    if (!memory.id) continue;

    if (used.has(memory.id))
      continue;

    const cluster: MemoryItem[] = [
      memory,
    ];

    used.add(memory.id);

    for (const other of memories) {
      if (!other.id) continue;

      if (
        memory.id === other.id
      )
        continue;

      if (used.has(other.id))
        continue;

      const sim =
        cosineSimilarity(
          memory.embedding || [],
          other.embedding || []
        );

      const normalizedA =
        normalizeText(
          memory.memory_text
        );

      const normalizedB =
        normalizeText(
          other.memory_text
        );

      const isTextNear =
        normalizedA.includes(
          normalizedB
        ) ||
        normalizedB.includes(
          normalizedA
        );

      if (
        sim >= threshold ||
        isTextNear
      ) {
        cluster.push(other);

        used.add(other.id);
      }
    }

    clusters.push(cluster);
  }

  return clusters;
}

// =========================
// BUILD CONSOLIDATED MEMORY
// =========================
function buildMergedMemory(
  cluster: MemoryItem[]
): MemoryItem {
  const base = cluster.sort(
    (a, b) =>
      (b.importance || 0) -
      (a.importance || 0)
  )[0];

  const mergedText = [
    ...new Set(
      cluster.map((m) =>
        m.memory_text.trim()
      )
    ),
  ].join(" | ");

  const mergedTags = [
    ...new Set(
      cluster.flatMap(
        (m) => m.tags || []
      )
    ),
  ];

  return {
    memory_text: mergedText,

    embedding: base.embedding || [],

    importance:
      computeMergedImportance(
        cluster
      ),

    createdAt:
      base.createdAt ||
      new Date().toISOString(),

    updatedAt:
      new Date().toISOString(),

    accessCount: cluster.reduce(
      (sum, m) =>
        sum + (m.accessCount || 0),
      0
    ),

    lastAccessed:
      new Date().toISOString(),

    type: base.type || "chat",

    tags: mergedTags,

    consolidated: true,

    mergedFrom: cluster
      .map((m) => m.id)
      .filter(Boolean) as string[],

    semanticCluster:
      base.semanticCluster ||
      "general",
  };
}

// =========================
// DELETE OLD MEMORIES
// =========================
async function deleteOldMemories(
  ids: string[]
) {
  const batch = adminDb.batch();

  for (const id of ids) {
    const ref = adminDb
      .collection("long_memory")
      .doc(id);

    batch.delete(ref);
  }

  await batch.commit();
}

// =========================
// SAVE MERGED MEMORY
// =========================
async function saveMergedMemory(
  memory: MemoryItem
) {
  await adminDb
    .collection("long_memory")
    .add(memory);
}

// =========================
// MAIN CONSOLIDATION
// =========================
export async function consolidateMemory() {
  try {
    // =========================
    // LOAD MEMORIES
    // =========================
    const snapshot =
      await adminDb
        .collection("long_memory")
        .limit(300)
        .get();

    const memories: MemoryItem[] =
      snapshot.docs
        .map((doc) => {
          const data =
            doc.data() as MemoryItem;

          return {
            ...data,

            id: doc.id,
          };
        })
        .filter(
          (m) =>
            m.memory_text &&
            Array.isArray(
              m.embedding
            )
        );

    if (memories.length < 5) {
      return {
        success: true,

        merged: 0,

        message:
          "not enough memories",
      };
    }

    // =========================
    // CLUSTER
    // =========================
    const clusters =
      clusterMemories(memories);

    let mergedCount = 0;

    // =========================
    // PROCESS CLUSTERS
    // =========================
    for (const cluster of clusters) {
      if (cluster.length < 2)
        continue;

      const mergedMemory =
        buildMergedMemory(
          cluster
        );

      await saveMergedMemory(
        mergedMemory
      );

      const ids = cluster
        .map((m) => m.id)
        .filter(Boolean) as string[];

      await deleteOldMemories(
        ids
      );

      mergedCount++;
    }

    return {
      success: true,

      merged: mergedCount,

      totalClusters:
        clusters.length,
    };
  } catch (err) {
    console.log(
      "memory consolidation error:",
      err
    );

    return {
      success: false,

      merged: 0,
    };
  }
}