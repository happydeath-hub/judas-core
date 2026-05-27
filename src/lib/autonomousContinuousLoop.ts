import { getEmotionState } from "@/lib/emotionalCore";
import { cognitiveEventBus, createEvent } from "@/lib/cognitiveEventBus";

// =========================
// NORMALIZER
// =========================
function normalizeEmotion(emotion: any) {
  return {
    ...emotion,

    // FIX: ensure intensity always exists
    intensity:
      emotion?.intensity ??
      emotion?.valence ??
      emotion?.arousal ??
      0.5,
  };
}

// =========================
// LOOP CORE
// =========================
export async function runAutonomousContinuousLoop() {
  const emotionRaw = await getEmotionState();

  const emotion = normalizeEmotion(emotionRaw);

  // =========================
  // SAFE EMIT
  // =========================
  cognitiveEventBus.emit(
    createEvent("emotion", emotion, "continuous_loop")
  );

  // =========================
  // LOOP DECISION LOGIC
  // =========================
  const intensity = emotion.intensity;

  let nextTickDelay = 5000; // default 5 detik (stable)

  // 🧠 adaptive mode (recommended)
  if (intensity > 0.8) {
    nextTickDelay = 2000; // ⚡ aggressive
  } else if (intensity < 0.3) {
    nextTickDelay = 5000; // 🐢 stable
  } else {
    nextTickDelay = 3000; // adaptive middle
  }

  setTimeout(() => {
    runAutonomousContinuousLoop();
  }, nextTickDelay);
}