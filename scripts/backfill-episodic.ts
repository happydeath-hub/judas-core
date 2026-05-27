import { adminDb } from "@/lib/firebaseAdmin";
import { generateEmbedding } from "@/lib/embedding";

async function backfillEpisodic() {
  try {
    console.log("START BACKFILL EPISODIC MEMORY");

    const snapshot = await adminDb
      .collection("episodic_memory")
      .get();

    console.log("TOTAL:", snapshot.size);

    let updated = 0;
    let skipped = 0;

    for (const doc of snapshot.docs) {
      const data = doc.data();

      // skip kalau sudah ada embedding
      if (data.embedding && Array.isArray(data.embedding)) {
        skipped++;
        continue;
      }

      const text =
        data.event ||
        data.memory_text ||
        "";

      if (!text) {
        skipped++;
        continue;
      }

      try {
        console.log("embedding:", doc.id);

        const embedding = await generateEmbedding(text);

        await adminDb
          .collection("episodic_memory")
          .doc(doc.id)
          .update({
            embedding,
            embeddingModel: "bge-m3",
            embeddingUpdatedAt: new Date().toISOString(),
          });

        updated++;

        console.log("updated:", doc.id);

      } catch (err) {
        console.log("FAILED:", doc.id);
      }
    }

    console.log("DONE");
    console.log("UPDATED:", updated);
    console.log("SKIPPED:", skipped);

  } catch (err) {
    console.error("BACKFILL ERROR:", err);
  }
}

backfillEpisodic();