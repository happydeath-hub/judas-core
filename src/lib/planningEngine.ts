export type PlanStep = {
  id: number;
  task: string;
  type: "setup" | "logic" | "data" | "hardware" | "debug";
  priority: number;
  dependsOn?: number[];
  hint?: string;
};

export type PlanResult = {
  goal: string;
  intent: "robotics" | "ai" | "software" | "general";
  steps: PlanStep[];
};

function detectIntent(message: string): PlanResult["intent"] {
  const lower = message.toLowerCase();

  if (lower.includes("robot") || lower.includes("esp32")) return "robotics";
  if (lower.includes("ai") || lower.includes("model")) return "ai";
  if (lower.includes("firebase") || lower.includes("next")) return "software";
  return "general";
}

export function generatePlan(message: string): PlanResult {
  const lower = message.toLowerCase();
  const intent = detectIntent(message);

  const steps: PlanStep[] = [];

  // =========================
  // ROBOTICS DOMAIN (ENHANCED)
  // =========================
  if (intent === "robotics") {
    steps.push(
      {
        id: 1,
        task: "Define hardware setup (ESP32 + peripherals)",
        type: "hardware",
        priority: 1,
        hint: "check pin mapping + power stability",
      },
      {
        id: 2,
        task: "Setup sensor/camera input pipeline",
        type: "hardware",
        priority: 2,
        dependsOn: [1],
        hint: "validate signal noise first",
      },
      {
        id: 3,
        task: "Process input data stream",
        type: "data",
        priority: 3,
        dependsOn: [2],
        hint: "normalize input for model/controller",
      },
      {
        id: 4,
        task: "Run detection/control logic",
        type: "logic",
        priority: 4,
        dependsOn: [3],
        hint: "optimize latency path",
      },
      {
        id: 5,
        task: "Map output to actuator",
        type: "hardware",
        priority: 5,
        dependsOn: [4],
        hint: "servo calibration required",
      },
      {
        id: 6,
        task: "Test real-world behavior",
        type: "debug",
        priority: 6,
        dependsOn: [5],
        hint: "watch drift + delay",
      }
    );
  }

  // =========================
  // AI DOMAIN (ENHANCED)
  // =========================
  else if (intent === "ai") {
    steps.push(
      {
        id: 1,
        task: "Define problem statement clearly",
        type: "setup",
        priority: 1,
      },
      {
        id: 2,
        task: "Select model architecture",
        type: "logic",
        priority: 2,
        dependsOn: [1],
      },
      {
        id: 3,
        task: "Prepare dataset/input format",
        type: "data",
        priority: 3,
        dependsOn: [1],
      },
      {
        id: 4,
        task: "Train or load model",
        type: "logic",
        priority: 4,
        dependsOn: [2, 3],
      },
      {
        id: 5,
        task: "Evaluate performance & error cases",
        type: "debug",
        priority: 5,
        dependsOn: [4],
      }
    );
  }

  // =========================
  // SOFTWARE ENGINEERING
  // =========================
  else if (intent === "software") {
    steps.push(
      {
        id: 1,
        task: "Define system architecture",
        type: "setup",
        priority: 1,
      },
      {
        id: 2,
        task: "Design database structure",
        type: "data",
        priority: 2,
        dependsOn: [1],
      },
      {
        id: 3,
        task: "Implement API routes",
        type: "logic",
        priority: 3,
        dependsOn: [1],
      },
      {
        id: 4,
        task: "Connect frontend-backend flow",
        type: "logic",
        priority: 4,
        dependsOn: [3],
      },
      {
        id: 5,
        task: "System integration testing",
        type: "debug",
        priority: 5,
        dependsOn: [4],
      }
    );
  }

  // =========================
  // DEFAULT (UPGRADED THINKING FLOW)
  // =========================
  else {
    steps.push(
      {
        id: 1,
        task: "Understand user intent deeply",
        type: "setup",
        priority: 1,
      },
      {
        id: 2,
        task: "Break problem into logical components",
        type: "logic",
        priority: 2,
        dependsOn: [1],
      },
      {
        id: 3,
        task: "Design structured solution",
        type: "logic",
        priority: 3,
        dependsOn: [2],
      },
      {
        id: 4,
        task: "Execute step-by-step reasoning",
        type: "logic",
        priority: 4,
        dependsOn: [3],
      },
      {
        id: 5,
        task: "Validate correctness & edge cases",
        type: "debug",
        priority: 5,
        dependsOn: [4],
      }
    );
  }

  return {
    goal: message,
    intent,
    steps,
  };
}