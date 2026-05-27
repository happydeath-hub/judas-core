import { adminDb } from "@/lib/firebaseAdmin";

export async function generateTasks() {
  try {
    const goalDoc =
      await adminDb
        .collection("goals")
        .doc("main")
        .get();

    const goals =
      goalDoc.data()?.goals || [];

    const tasks: string[] =
      [];

    const joined =
      goals.join(" ").toLowerCase();

    // =========================
    // ROBOTICS ROADMAP
    // =========================
    if (
      joined.includes("robot")
    ) {
      tasks.push(
        "Setup ESP32 controller"
      );

      tasks.push(
        "Build robot movement system"
      );

      tasks.push(
        "Integrate sensors and camera"
      );
    }

    // =========================
    // AI ASSISTANT ROADMAP
    // =========================
    if (
      joined.includes("assistant")
    ) {
      tasks.push(
        "Build speech-to-text pipeline"
      );

      tasks.push(
        "Build text-to-speech pipeline"
      );

      tasks.push(
        "Integrate memory engine"
      );
    }

    // =========================
    // SOFTWARE STACK
    // =========================
    if (
      joined.includes("firebase")
    ) {
      tasks.push(
        "Setup Firebase backend"
      );
    }

    if (
      joined.includes("next.js")
    ) {
      tasks.push(
        "Build Next.js interface"
      );
    }

    const uniqueTasks = [
      ...new Set(tasks),
    ];

    await adminDb
      .collection("tasks")
      .doc("main")
      .set(
        {
          tasks: uniqueTasks,

          updatedAt:
            Date.now(),
        },
        { merge: true }
      );

    return uniqueTasks;
  } catch (err) {
    console.error(
      "TASK GENERATION ERROR:",
      err
    );

    return [];
  }
}

export async function getTasks() {
  try {
    const doc = await adminDb
      .collection("tasks")
      .doc("main")
      .get();

    return (
      doc.data()?.tasks || []
    );
  } catch {
    return [];
  }
}