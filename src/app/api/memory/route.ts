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
// MEMORY ANALYZER
// =========================
function analyzeMemory(text: string) {
  const lower = text.toLowerCase();

  let importance = 0.3;
  let category = "general";

  // =========================
  // PROJECT
  // =========================
  if (
    lower.includes("robot") ||
    lower.includes("esp32") ||
    lower.includes("judas") ||
    lower.includes("project")
  ) {
    importance += 0.4;
    category = "project";
  }

  // =========================
  // IDENTITY
  // =========================
  if (
    lower.includes("nama saya") ||
    lower.includes("aku ") ||
    lower.includes("saya ")
  ) {
    importance += 0.2;
    category = "identity";
  }

  // =========================
  // PREFERENCE
  // =========================
  if (
    lower.includes("suka") ||
    lower.includes("favorit") ||
    lower.includes("lebih suka")
  ) {
    importance += 0.15;
    category = "preference";
  }

  // =========================
  // GOAL
  // =========================
  if (
    lower.includes("ingin") ||
    lower.includes("tujuan") ||
    lower.includes("mau membuat")
  ) {
    importance += 0.3;
    category = "goal";
  }

  // =========================
  // TECHNICAL
  // =========================
  if (
    lower.includes("next.js") ||
    lower.includes("firebase") ||
    lower.includes("typescript") ||
    lower.includes("coding")
  ) {
    importance += 0.25;
    category = "technical";
  }

  return {
    importance: Math.min(
      importance,
      1
    ),
    category,
  };
}

// =========================
// EPISODIC DETECTOR
// =========================
function detectEpisode(
  text: string
) {
  const lower = text.toLowerCase();

  const triggers = [
    "kemarin",
    "tadi",
    "barusan",
    "hari ini",
    "sempat",
    "sedang",
    "lagi",
    "baru saja",
    "error",
    "berhasil",
    "gagal",
    "debug",
  ];

  return triggers.some((t) =>
    lower.includes(t)
  );
}

export async function POST(
  req: Request
) {
  try {
    const { message } =
      await req.json();

    // =========================
    // VALIDATION
    // =========================
    if (
      !message ||
      typeof message !==
        "string" ||
      message.trim().length < 3
    ) {
      return NextResponse.json({
        success: false,
      });
    }

    // =========================
    // ANALYSIS
    // =========================
    const analysis =
      analyzeMemory(message);

    const importance =
      analysis.importance;

    const category =
      analysis.category;

    // =========================
    // EPISODIC
    // =========================
    const isEpisode =
      detectEpisode(message);

    // =========================
    // EMBEDDING
    // =========================
    const embedding =
      await getEmbedding(message);

    // =========================
    // TIMESTAMP
    // =========================
    const now = Date.now();

    // =========================
    // LOAD MEMORIES
    // =========================
    const snap = await adminDb
      .collection("memories")
      .get();

    let merged = false;

    let memoryId = "";

    // =========================
    // CONSOLIDATION
    // =========================
    for (const doc of snap.docs) {
      const data = doc.data();

      if (!data.embedding)
        continue;

      const similarity =
        cosineSimilarity(
          embedding,
          data.embedding
        );

      // =========================
      // MERGE IF VERY SIMILAR
      // =========================
      if (similarity > 0.92) {
        merged = true;

        memoryId = doc.id;

        await adminDb
          .collection("memories")
          .doc(doc.id)
          .update({
            memory_text: message,

            embedding,

            importance: Math.max(
              importance,
              data.importance || 0
            ),

            updatedAt: now,

            accessCount:
              (data.accessCount ||
                0) + 1,
          });

        break;
      }
    }

    // =========================
    // CREATE NEW MEMORY
    // =========================
    if (!merged) {
      const docRef =
        await adminDb
          .collection("memories")
          .add({
            memory_text: message,

            embedding,

            importance,

            category,

            createdAt: now,

            updatedAt: now,

            lastAccess: now,

            accessCount: 0,

            source: "chat",

            version: 4,

            memoryType:
              isEpisode
                ? "episodic"
                : "semantic",
          });

      memoryId = docRef.id;
    }

    return NextResponse.json({
      success: true,

      id: memoryId,

      merged,

      memory: {
        memory_text: message,

        importance,

        category,

        memoryType: isEpisode
          ? "episodic"
          : "semantic",
      },
    });
  } catch (err) {
    console.error(
      "MEMORY SAVE ERROR:",
      err
    );

    return NextResponse.json(
      {
        success: false,
      },
      { status: 500 }
    );
  }
}