type MemoryItem = {
  id?: string;
  memory_text: string;
  embedding?: number[];
  importance?: number;
  createdAt?: string;
  type?: string;
  score?: number;
};

function getRecencyScore(createdAt?: string) {
  if (!createdAt) return 0.5;

  const now = Date.now();
  const time = new Date(createdAt).getTime();
  const diffDays = (now - time) / (1000 * 60 * 60 * 24);

  // decay: semakin lama semakin kecil
  return Math.exp(-diffDays / 30);
}

function normalize(value: number) {
  return Math.max(0, Math.min(1, value || 0));
}

export function rankMemories(
  memories: MemoryItem[],
  queryEmbedding?: number[]
) {
  if (!memories?.length) return [];

  return memories
    .map((m) => {
      const semanticScore = normalize(m.score || 0);
      const importanceScore = normalize(m.importance || 0.5);
      const recencyScore = getRecencyScore(m.createdAt);

      // episodic boost (technical/emotion lebih kuat)
      let episodicBoost = 0.5;

      if (m.type === "technical") episodicBoost += 0.2;
      if (m.type === "goal") episodicBoost += 0.15;
      if (m.type === "emotion") episodicBoost += 0.25;

      episodicBoost = normalize(episodicBoost);

      // final hybrid score
      const finalScore =
        semanticScore * 0.55 +
        importanceScore * 0.2 +
        recencyScore * 0.15 +
        episodicBoost * 0.1;

      return {
        ...m,
        finalScore,
      };
    })
    .sort((a, b) => (b.finalScore || 0) - (a.finalScore || 0));
}