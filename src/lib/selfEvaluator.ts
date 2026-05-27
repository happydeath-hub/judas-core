export async function evaluateResponse(input: {
  message: string;
  reply: string;
}) {
  const { message, reply } = input;

  let score = 0.5;

  if (reply.length > 200) score += 0.1;
  if (reply.includes("error")) score -= 0.2;
  if (message.toLowerCase().includes("jelaskan")) score += 0.2;
  if (reply.includes("step")) score += 0.1;

  return {
    score: Math.max(0, Math.min(1, score)),
    feedback:
      score > 0.7
        ? "good"
        : score > 0.4
        ? "average"
        : "weak",
  };
}