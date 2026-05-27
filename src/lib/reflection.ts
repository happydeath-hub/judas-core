import { adminDb } from "@/lib/firebaseAdmin";

export async function generateReflection() {
  try {
    const memorySnap =
      await adminDb
        .collection("memories")
        .get();

    const memories: string[] =
      [];

    memorySnap.forEach((doc) => {
      const data = doc.data();

      if (data?.memory_text) {
        memories.push(
          data.memory_text
        );
      }
    });

    // =========================
    // SIMPLE PATTERN ENGINE
    // =========================
    const joined =
      memories.join(" ").toLowerCase();

    const reflections: string[] =
      [];

    // =========================
    // ROBOTICS + AI
    // =========================
    if (
      joined.includes("robot") &&
      joined.includes("ai")
    ) {
      reflections.push(
        "User is building an AI robotics project."
      );
    }

    // =========================
    // SOFTWARE + FIREBASE
    // =========================
    if (
      joined.includes("firebase") &&
      joined.includes("next.js")
    ) {
      reflections.push(
        "User is developing a modern AI software stack."
      );
    }

    // =========================
    // ITERATIVE BUILDER
    // =========================
    if (
      joined.includes("upgrade") ||
      joined.includes("lanjut")
    ) {
      reflections.push(
        "User prefers iterative development."
      );
    }

    await adminDb
      .collection("reflections")
      .doc("main")
      .set(
        {
          reflections,

          updatedAt:
            Date.now(),
        },
        { merge: true }
      );

    return reflections;
  } catch (err) {
    console.error(
      "REFLECTION ERROR:",
      err
    );

    return [];
  }
}

export async function getReflections() {
  try {
    const doc = await adminDb
      .collection("reflections")
      .doc("main")
      .get();

    return (
      doc.data()
        ?.reflections || []
    );
  } catch {
    return [];
  }
}