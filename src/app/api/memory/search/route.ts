import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebaseAdmin";
import { getEmbedding } from "@/lib/embedding";

// =========================
// COSINE SIMILARITY
// =========================
function cosineSimilarity(
  a: number[],
  b: number[]
) {
  if (!a.length || !b.length)
    return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];

    normA += a[i] * a[i];

    normB += b[i] * b[i];
  }

  return (
    dot /
    (Math.sqrt(normA) *
      Math.sqrt(normB))
  );
}

// =========================
// CONTEXT DETECTION
// =========================
function detectContext(
  query: string
) {
  const lower = query.toLowerCase();

  // identity
  if (
    lower.includes("siapa saya") ||
    lower.includes("nama saya")
  ) {
    return "identity";
  }

  // project
  if (
    lower.includes("robot") ||
    lower.includes("project")
  ) {
    return "project";
  }

  // preference
  if (
    lower.includes("suka") ||
    lower.includes("favorit")
  ) {
    return "preference";
  }

  // goal
  if (
    lower.includes("tujuan") ||
    lower.includes("ingin")
  ) {
    return "goal";
  }

  return "general";
}

// =========================
// TIMELINE QUERY
// =========================
function isTimelineQuery(
  query: string
) {
  const lower = query.toLowerCase();

  return (
    lower.includes("kemarin") ||
    lower.includes("tadi") ||
    lower.includes("terakhir") ||
    lower.includes(
      "apa yang terjadi"
    ) ||
    lower.includes("lanjut")
  );
}

// =========================
// RECENCY DECAY
// =========================
function calculateDecay(
  createdAt: number
) {
  const now = Date.now();

  const ageDays =
    (now - createdAt) /
    (1000 * 60 * 60 * 24);

  // decay perlahan
  return Math.exp(-ageDays / 30);
}

// =========================
// REINFORCEMENT
// =========================
function reinforcementScore(
  accessCount: number
) {
  return Math.min(
    accessCount / 10,
    1
  );
}

export async function POST(
  req: Request
) {
  try {
    const { message } =
      await req.json();

    if (!message) {
      return NextResponse.json({
        memories: [],
      });
    }

    // =========================
    // QUERY EMBEDDING
    // =========================
    const queryEmbedding =
      await getEmbedding(message);

    // =========================
    // DETECT CONTEXT
    // =========================
    const detectedContext =
      detectContext(message);

    // =========================
    // TIMELINE QUERY
    // =========================
    const timelineQuery =
      isTimelineQuery(message);

    // =========================
    // LOAD MEMORIES
    // =========================
    const snap = await adminDb
      .collection("memories")
      .get();

    const rankedMemories: any[] =
      [];

    for (const doc of snap.docs) {
      const data = doc.data();

      if (
        !data.embedding ||
        !data.memory_text
      ) {
        continue;
      }

      // =========================
      // SIMILARITY
      // =========================
      const similarity =
        cosineSimilarity(
          queryEmbedding,
          data.embedding
        );

      // =========================
      // IMPORTANCE
      // =========================
      const baseImportance =
        Number(
          data.importance || 0
        );

      // =========================
      // DECAY
      // =========================
      const decay =
        calculateDecay(
          Number(
            data.createdAt ||
              Date.now()
          )
        );

      // =========================
      // REINFORCEMENT
      // =========================
      const reinforcement =
        reinforcementScore(
          Number(
            data.accessCount || 0
          )
        );

      // =========================
      // EFFECTIVE IMPORTANCE
      // =========================
      const effectiveImportance =
        baseImportance *
        decay *
        (1 + reinforcement);

      // =========================
      // CONTEXT BOOST
      // =========================
      let contextBoost = 0;

      if (
        data.category ===
        detectedContext
      ) {
        contextBoost = 0.25;
      }

      // =========================
      // EPISODIC BOOST
      // =========================
      let episodicBoost = 0;

      if (
        timelineQuery &&
        data.memoryType ===
          "episodic"
      ) {
        episodicBoost = 0.25;
      }

      // =========================
      // FINAL SCORE
      // =========================
      const finalScore =
        similarity * 0.5 +
        effectiveImportance *
          0.25 +
        contextBoost * 0.15 +
        episodicBoost * 0.1;

      rankedMemories.push({
        id: doc.id,

        memory_text:
          data.memory_text,

        category:
          data.category ||
          "general",

        memoryType:
          data.memoryType ||
          "semantic",

        score: finalScore,

        similarity,

        effectiveImportance,

        decay,

        reinforcement,
      });
    }

    // =========================
    // SORT
    // =========================
    rankedMemories.sort(
      (a, b) => b.score - a.score
    );

    // =========================
    // TOP MEMORIES
    // =========================
    const topMemories =
      rankedMemories.slice(0, 5);

    // =========================
    // UPDATE ACCESS
    // =========================
    for (const mem of topMemories) {
      const ref = adminDb
        .collection("memories")
        .doc(mem.id);

      const currentDoc =
        await ref.get();

      const currentCount =
        currentDoc.data()
          ?.accessCount || 0;

      await ref.update({
        accessCount:
          currentCount + 1,

        lastAccess: Date.now(),
      });
    }

    return NextResponse.json({
      memories: topMemories,
    });
  } catch (err) {
    console.error(
      "MEMORY SEARCH ERROR:",
      err
    );

    return NextResponse.json({
      memories: [],
    });
  }
}