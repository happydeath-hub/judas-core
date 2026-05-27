import { adminDb } from "@/lib/firebaseAdmin";

export async function updateGoals(
  message: string
) {
  try {
    const lower =
      message.toLowerCase();

    const detectedGoals: string[] =
      [];

    // =========================
    // GOAL DETECTION
    // =========================
    if (
      lower.includes("ingin") ||
      lower.includes("mau") ||
      lower.includes("target") ||
      lower.includes("tujuan")
    ) {
      detectedGoals.push(message);
    }

    if (
      lower.includes("membuat robot")
    ) {
      detectedGoals.push(
        "Build AI robot project"
      );
    }

    if (
      lower.includes("ai assistant")
    ) {
      detectedGoals.push(
        "Develop AI assistant"
      );
    }

    if (
      lower.includes("esp32")
    ) {
      detectedGoals.push(
        "Use ESP32 hardware"
      );
    }

    const ref = adminDb
      .collection("goals")
      .doc("main");

    const current =
      await ref.get();

    const oldGoals =
      current.data()?.goals || [];

    const merged = [
      ...new Set([
        ...oldGoals,
        ...detectedGoals,
      ]),
    ];

    await ref.set(
      {
        goals: merged,

        updatedAt:
          Date.now(),
      },
      { merge: true }
    );
  } catch (err) {
    console.error(
      "GOAL UPDATE ERROR:",
      err
    );
  }
}

export async function getGoals() {
  try {
    const doc = await adminDb
      .collection("goals")
      .doc("main")
      .get();

    return (
      doc.data()?.goals || []
    );
  } catch {
    return [];
  }
}