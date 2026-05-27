import { adminDb } from "@/lib/firebaseAdmin";

const DOC_ID = "main";

export async function updatePersonality(
  message: string
) {
  try {
    const lower =
      message.toLowerCase();

    const ref = adminDb
      .collection(
        "personality_state"
      )
      .doc(DOC_ID);

    const snap =
      await ref.get();

    const old =
      snap.data() || {};

    let directness =
      old.directness || 0;

    let verbosity =
      old.verbosity || 0;

    let technicalDepth =
      old.technical_depth ||
      0;

    let humor =
      old.humor || 0;

    // =========================
    // DIRECTNESS
    // =========================
    if (
      lower.includes("langsung")
    ) {
      directness += 1;
    }

    if (
      lower.includes("singkat")
    ) {
      directness += 1;
    }

    // =========================
    // VERBOSITY
    // =========================
    if (
      message.length > 120
    ) {
      verbosity += 1;
    }

    if (
      lower.includes("detail")
    ) {
      verbosity += 1;
    }

    // =========================
    // TECHNICAL DEPTH
    // =========================
    if (
      lower.includes("full code")
    ) {
      technicalDepth += 2;
    }

    if (
      lower.includes(
        "architecture"
      )
    ) {
      technicalDepth += 1;
    }

    if (
      lower.includes(
        "firebase"
      ) ||
      lower.includes(
        "next.js"
      )
    ) {
      technicalDepth += 1;
    }

    // =========================
    // HUMOR
    // =========================
    if (
      lower.includes("wkwk") ||
      lower.includes("lol")
    ) {
      humor += 1;
    }

    await ref.set(
      {
        directness,

        verbosity,

        technical_depth:
          technicalDepth,

        humor,

        updatedAt:
          Date.now(),
      },
      { merge: true }
    );
  } catch (err) {
    console.log(
      "Personality update skipped"
    );
  }
}

export async function getPersonality() {
  try {
    const snap =
      await adminDb
        .collection(
          "personality_state"
        )
        .doc(DOC_ID)
        .get();

    return (
      snap.data() || {}
    );
  } catch (err) {
    return {};
  }
}