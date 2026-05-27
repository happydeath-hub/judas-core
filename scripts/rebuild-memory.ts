import { adminDb } from "@/lib/firebaseAdmin";

async function debugLongMemory() {
  const snapshot = await adminDb
    .collection("long_memory")
    .get();

  console.log("TOTAL:", snapshot.size);

  for (const doc of snapshot.docs) {
    console.log("DOC ID:", doc.id);
    console.log(doc.data());
  }
}

debugLongMemory();