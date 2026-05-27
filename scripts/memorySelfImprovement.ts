import { adminDb } from "@/lib/firebaseAdmin";

// =========================
// MEMORY SCORE SYSTEM
// =========================

type Memory = {
  id: string;
  memory_text?: string;
  importance?: number;
  lastAccessed?: string;
  accessCount?: number;
  score?: number;
};

// =========================
// DECAY FUNCTION
// =========================
function decayScore(lastAccessed?: string, accessCount = 0) {
  if (!lastAccessed) return 0.5;

  const now = Date.now();
  const time = new Date(lastAccessed).getTime();

  const days = (now - time) / (1000 * 60 * 60 * 24);

  // semakin lama tidak dipakai → turun
  const timeDecay = Math.exp(-days / 30);

  // semakin sering dipakai → naik
  const usageBoost = Math.log(1 + accessCount) / 3;

  return Math.min(1, Math.max(0, timeDecay + usageBoost));
}

// =========================
// MAIN SELF IMPROVEMENT LOOP
// =========================
export async function runMemorySelfImprovement() {
  try {
    console.log("START MEMORY SELF IMPROVEMENT");

    const snap = await adminDb
      .collection("long_memory")
      .limit(300)
      .get();

    let updated = 0;
    let deleted = 0;

    for (const doc of snap.docs) {
      const data = doc.data() as Memory;

      const score = decayScore(
        data.lastAccessed,
        data.accessCount || 0
      );

      // =========================
      // UPDATE MEMORY SCORE
      // =========================
      const finalScore =
        (data.importance || 0.3) * 0.5 + score * 0.5;

      // =========================
      // DELETE LOW VALUE MEMORY
      // =========================
      if (finalScore < 0.15) {
        await adminDb
          .collection("long_memory")
          .doc(doc.id)
          .delete();

        deleted++;
        continue;
      }

      // =========================
      // UPDATE MEMORY
      // =========================
      await adminDb
        .collection("long_memory")
        .doc(doc.id)
        .set(
          {
            score: finalScore,
            lastImprovedAt: new Date().toISOString(),
          },
          { merge: true }
        );

      updated++;
    }

    console.log("MEMORY SELF IMPROVEMENT DONE", {
      updated,
      deleted,
    });

    return { updated, deleted };
  } catch (err) {
    console.log("self improvement error:", err);
  }
}