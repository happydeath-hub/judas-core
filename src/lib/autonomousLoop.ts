import { adminDb } from "@/lib/firebaseAdmin";

import { searchMemory } from "@/lib/memorySearch";

import { generateReflection } from "@/lib/reflection";

import { generateTasks } from "@/lib/taskPlanner";

import { generateThoughtStream } from "@/lib/thoughtStream";

import { recoveryInternalState } from "@/lib/internalState";

import { generateSelfGoals } from "@/lib/selfGeneratedGoals";

// =========================
// AUTONOMOUS LOOP
// =========================
export async function runAutonomousLoop() {
  try {
    const now = Date.now();

    // =========================
    // CHECK LAST RUN
    // =========================
    const stateRef =
      adminDb
        .collection(
          "system_state"
        )
        .doc(
          "autonomous"
        );

    const stateDoc =
      await stateRef.get();

    const state =
      stateDoc.data() || {};

    const lastRun =
      state.lastRun || 0;

    // =========================
    // RUN EVERY 5 MINUTES
    // =========================
    if (
      now - lastRun <
      5 * 60 * 1000
    ) {
      return;
    }

    // =========================
    // UPDATE LAST RUN
    // =========================
    await stateRef.set(
      {
        lastRun: now,
      },
      {
        merge: true,
      }
    );

    // =========================
    // LOAD MEMORY SIGNALS
    // =========================
    const memories =
      await searchMemory(
        "user behavior patterns"
      );

    const signals =
      (memories || [])
        .slice(0, 10)
        .map(
          (m: any) =>
            m.memory_text || ""
        )
        .join(" ");

    // =========================
    // REFLECTION
    // =========================
    try {
      await generateReflection();
    } catch (err) {
      console.log(
        "reflection error:",
        err
      );
    }

    // =========================
    // TASK GENERATION
    // =========================
    try {
      await generateTasks();
    } catch (err) {
      console.log(
        "task generation error:",
        err
      );
    }

    // =========================
    // THOUGHT STREAM
    // =========================
    try {
      await generateThoughtStream();
    } catch (err) {
      console.log(
        "thought stream error:",
        err
      );
    }

    // =========================
    // SELF GENERATED GOALS
    // =========================
    try {
      await generateSelfGoals();
    } catch (err) {
      console.log(
        "self goal error:",
        err
      );
    }

    // =========================
    // INTERNAL RECOVERY
    // =========================
    try {
      await recoveryInternalState();
    } catch (err) {
      console.log(
        "recovery error:",
        err
      );
    }

    // =========================
    // FUTURE SIGNAL DETECTION
    // =========================
    const needsUpgrade =
      signals.includes(
        "error"
      ) ||
      signals.includes(
        "robot"
      ) ||
      signals.includes(
        "build"
      ) ||
      signals.includes(
        "architecture"
      ) ||
      signals.includes(
        "agi"
      );

    if (needsUpgrade) {
      await adminDb
        .collection(
          "system_insights"
        )
        .add({
          insight:
            "User shows advanced autonomous AGI development behavior",

          timestamp:
            new Date().toISOString(),

          type:
            "behavior_pattern",
        });
    }

    // =========================
    // AUTONOMOUS LOG
    // =========================
    await adminDb
      .collection(
        "autonomous_logs"
      )
      .add({
        executedAt:
          new Date().toISOString(),

        generatedThought:
          true,

        generatedReflection:
          true,

        generatedTasks:
          true,

        generatedGoals:
          true,
      });
  } catch (err) {
    console.log(
      "autonomous loop error:",
      err
    );
  }
}