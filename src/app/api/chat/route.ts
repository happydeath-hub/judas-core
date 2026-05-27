import { NextResponse } from "next/server";

import { adminDb } from "@/lib/firebaseAdmin";

import { addSessionMemory } from "@/lib/sessionMemory";
import { storeEpisodicMemory } from "@/lib/episodicMemory";
import { consolidateMemory } from "@/lib/memoryConsolidation";
import { criticResponse } from "@/lib/responseCritic";

import { mindOrchestrator } from "@/lib/mindOrchestrator";

import { initCognitiveSystem } from "@/lib/cognitiveBootstrap";

// =========================
// INIT ON MODULE LOAD (SAFE)
// =========================
initCognitiveSystem();

// =========================
// CHAT ROUTE
// =========================
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const message = body?.message?.trim();

    if (!message || typeof message !== "string") {
      return NextResponse.json({ reply: "..." });
    }

    const lower = message.toLowerCase();

    // =========================
    // ORCHESTRATOR
    // =========================
    const brain = await mindOrchestrator(message);

    const finalPrompt = brain.finalPrompt;
    const stages = brain.stages;

    const executive = stages?.executive?.executive ?? {};
    const reasoning = stages?.reasoning ?? {};
    const tools = stages?.tools ?? {};
    const attention = stages?.perception?.attention ?? {};

    // =========================
    // EPISODIC MEMORY
    // =========================
    try {
      let importance = 0.5;
      let type: "chat" | "technical" | "goal" | "emotion" = "chat";

      if (lower.includes("error") || lower.includes("bug")) {
        importance = 0.9;
        type = "technical";
      }

      if (lower.includes("robot") || lower.includes("esp32")) {
        importance = 0.9;
        type = "technical";
      }

      if (lower.includes("goal") || lower.includes("target")) {
        importance = 0.7;
        type = "goal";
      }

      await storeEpisodicMemory({
        event: message,
        type,
        importance,
        tags: [
          executive?.executiveMode ?? "balanced",
          reasoning?.strategy ?? "basic",
        ],
        context: attention?.focusMode ?? "balanced",
      });
    } catch (err) {
      console.log("episodic error:", err);
    }

    // =========================
    // MEMORY CONSOLIDATION
    // =========================
    try {
      if (Math.random() < 0.15) {
        await consolidateMemory();
      }
    } catch (err) {
      console.log("consolidation error:", err);
    }

    // =========================
    // HF CALL
    // =========================
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);

    const res = await fetch(
      "https://happydeath-lab-judas-core.hf.space/gradio_api/call/predict",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: [finalPrompt] }),
        signal: controller.signal,
      }
    );

    clearTimeout(timeout);

    const start = await res.json();
    const eventId = start?.event_id;

    if (!eventId) {
      return NextResponse.json({ reply: "..." });
    }

    const result = await fetch(
      `https://happydeath-lab-judas-core.hf.space/gradio_api/call/predict/${eventId}`
    );

    const text = await result.text();

    let reply = "";

    for (const line of text.split("\n")) {
      if (line.startsWith("data: ")) {
        try {
          const json = JSON.parse(line.replace("data: ", ""));
          if (typeof json?.[0] === "string") {
            reply = json[0];
          }
        } catch {}
      }
    }

    if (!reply?.trim()) reply = "...";

    // =========================
    // CRITIC SYSTEM
    // =========================
    try {
      const critic = await criticResponse({
        userMessage: message,
        reply,
        reasoningText:
          reasoning?.thoughts?.map((t: any) => t.thought).join("\n") || "",
        memoryContext:
          stages?.memory?.memories
            ?.map((m: any) => m.memory_text)
            .join("\n") || "",
        toolNames:
          tools?.selectedTools?.map((t: any) => t.name) || [],
        actionLoopText: stages?.action?.observations?.join("\n") || "",
      });

      if (critic.shouldRetry) {
        reply += "\n\n[Self Review]\n" + critic.suggestions.join(", ");
      }

      await adminDb.collection("response_critic").add({
        userMessage: message,
        reply,
        score: critic.score,
        issues: critic.issues,
        suggestions: critic.suggestions,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      console.log("critic error:", err);
    }

    // =========================
    // SESSION MEMORY
    // =========================
    addSessionMemory("user", message).catch(() => {});
    addSessionMemory("assistant", reply).catch(() => {});

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("CHAT ERROR:", err);
    return NextResponse.json({ reply: "..." });
  }
}