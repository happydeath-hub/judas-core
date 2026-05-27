// src/lib/embedding.ts

const HF_EMBEDDING_URL =
  "https://happydeath-lab-judas-memory-vector.hf.space/embed";

export async function generateEmbedding(
  text: string
): Promise<number[]> {
  try {
    const res = await fetch(HF_EMBEDDING_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
      }),
    });

    const data = await res.json();

    // support multiple response format
    if (Array.isArray(data)) {
      return data;
    }

    if (Array.isArray(data.embedding)) {
      return data.embedding;
    }

    if (Array.isArray(data.vector)) {
      return data.vector;
    }

    return [];
  } catch (err) {
    console.log("embedding error:", err);
    return [];
  }
}

/**
 * BACKWARD COMPATIBILITY
 * old files still use getEmbedding()
 */
export async function getEmbedding(
  text: string
): Promise<number[]> {
  return generateEmbedding(text);
}