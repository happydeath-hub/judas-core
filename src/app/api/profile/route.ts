import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebaseAdmin";

function analyzeProfile(text: string) {
  const lower = text.toLowerCase();

  const interests: string[] = [];
  const traits: string[] = [];

  // =========================
  // INTERESTS
  // =========================
  if (
    lower.includes("robot") ||
    lower.includes("esp32")
  ) {
    interests.push("robotics");
  }

  if (
    lower.includes("ai") ||
    lower.includes("assistant")
  ) {
    interests.push("artificial_intelligence");
  }

  if (
    lower.includes("firebase") ||
    lower.includes("next.js")
  ) {
    interests.push("software_engineering");
  }

  // =========================
  // TRAITS
  // =========================
  if (text.length > 100) {
    traits.push(
      "likes_detailed_discussion"
    );
  }

  if (
    lower.includes("lanjut") ||
    lower.includes("upgrade")
  ) {
    traits.push(
      "iterative_builder"
    );
  }

  if (
    lower.includes("full code")
  ) {
    traits.push(
      "prefers_complete_implementation"
    );
  }

  return {
    interests,
    traits,
  };
}

export async function POST(
  req: Request
) {
  try {
    const { message } =
      await req.json();

    const analysis =
      analyzeProfile(message);

    const profileRef = adminDb
      .collection("user_profile")
      .doc("main");

    const current =
      await profileRef.get();

    const oldData =
      current.data() || {};

    const interests = [
      ...new Set([
        ...(oldData.interests ||
          []),
        ...analysis.interests,
      ]),
    ];

    const traits = [
      ...new Set([
        ...(oldData.traits || []),
        ...analysis.traits,
      ]),
    ];

    await profileRef.set(
      {
        interests,
        traits,

        updatedAt: Date.now(),
      },
      { merge: true }
    );

    return NextResponse.json({
      success: true,
    });
  } catch (err) {
    console.error(
      "PROFILE ERROR:",
      err
    );

    return NextResponse.json({
      success: false,
    });
  }
}