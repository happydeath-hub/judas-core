export async function decideAction(message: string) {
  const lower = message.toLowerCase();

  let action = "general";
  let priority = 0.3;

  let steps: string[] = ["understand"];

  if (lower.includes("error") || lower.includes("bug")) {
    action = "debugging";
    priority = 0.9;
    steps = ["analyze error", "find root cause", "fix code"];
  }

  if (lower.includes("buat") || lower.includes("build")) {
    action = "building";
    priority = 0.8;
    steps = ["plan system", "design architecture", "implement"];
  }

  if (lower.includes("robot") || lower.includes("esp32")) {
    action = "robotics";
    priority = 0.9;
    steps = ["hardware analysis", "sensor mapping", "firmware logic"];
  }

  if (lower.includes("belajar") || lower.includes("explain")) {
    action = "learning";
    priority = 0.6;
    steps = ["explain concept", "give example", "summarize"];
  }

  return {
    action,
    priority,
    steps,
  };
}