import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebaseAdmin";

export async function GET() {
  try {
    const doc = await adminDb
      .collection("user_profile")
      .doc("main")
      .get();

    const data =
      doc.data() || {};

    return NextResponse.json({
      interests:
        data.interests || [],

      traits:
        data.traits || [],
    });
  } catch {
    return NextResponse.json({
      interests: [],
      traits: [],
    });
  }
}