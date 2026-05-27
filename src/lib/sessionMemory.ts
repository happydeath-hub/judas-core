import { adminDb } from "@/lib/firebaseAdmin";

export async function getSessionMemory() {
  try {
    const doc = await adminDb
      .collection("sessions")
      .doc("main")
      .get();

    const data = doc.data();

    return data?.messages || [];
  } catch {
    return [];
  }
}

export async function addSessionMemory(
  role: string,
  content: string
) {
  try {
    const ref = adminDb
      .collection("sessions")
      .doc("main");

    const doc = await ref.get();

    const oldMessages =
      doc.data()?.messages || [];

    const updated = [
      ...oldMessages,
      {
        role,
        content,
        timestamp: Date.now(),
      },
    ].slice(-12);

    await ref.set(
      {
        messages: updated,
      },
      { merge: true }
    );
  } catch {}
}