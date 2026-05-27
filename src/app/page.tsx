"use client";

import { useState } from "react";

let currentAbortController: AbortController | null = null;

// =========================
// SAFE JSON PARSER (ROBUST)
// =========================
function parseSafe(raw: any) {
  try {
    if (!raw) return null;

    let data = raw;

    if (Array.isArray(data)) {
      data = data[0];
    }

    if (typeof data === "string") {
      data = data
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
    }

    // ambil JSON pertama yang valid (ANTI noise HF)
    const start = data.indexOf("{");
    const end = data.lastIndexOf("}");

    if (start === -1 || end === -1) return null;

    const clean = data.slice(start, end + 1);

    return JSON.parse(clean);
  } catch (err) {
    console.error("PARSE FAILED:", raw);
    return null;
  }
}

export default function Home() {
  const [messages, setMessages] = useState([
    { sender: "judas", text: "...kamu masih bangun." },
  ]);

  const [input, setInput] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // =========================
  // TTS (SAFE + NON-BLOCK)
  // =========================
  const handleSpeak = async (text: string) => {
    try {
      if (!text || text === "...") return;

      currentAbortController?.abort();
      currentAbortController = new AbortController();

      setIsSpeaking(true);

      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
        signal: currentAbortController.signal,
      });

      const raw = await res.text();
      const data = parseSafe(raw);

      let audioSrc = data?.audio || data?.audioUrl;

      if (audioSrc?.startsWith("/")) {
        audioSrc = `https://huggingface.co/spaces/happydeath-lab/judas-tts-piper${audioSrc}`;
      }

      if (!audioSrc) {
        setIsSpeaking(false);
        return;
      }

      const audio = new Audio(audioSrc);

      audio.onended = () => setIsSpeaking(false);
      audio.onerror = () => setIsSpeaking(false);

      await audio.play();
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        console.error("TTS error:", err);
      }
      setIsSpeaking(false);
    }
  };

  // =========================
  // CHAT + MEMORY
  // =========================
  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input;

    setMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setInput("");
    setIsLoading(true);

    try {
      // =========================
      // CHAT AI
      // =========================
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText }),
      });

      const raw = await res.text();
      const data = parseSafe(raw) || { reply: "..." };

      const reply = data.reply || "...";

      setMessages((prev) => [
        ...prev,
        { sender: "judas", text: reply },
      ]);

      // =========================
      // MEMORY (TRUE FIRE & FORGET)
      // =========================
      void fetch("/api/memory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText }),
      }).catch(() => {});

      // =========================
      // TTS
      // =========================
      handleSpeak(reply);
    } catch (err) {
      console.error("Chat error:", err);

      setMessages((prev) => [
        ...prev,
        { sender: "judas", text: "..." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white flex flex-col">
      {/* HEADER */}
      <div className="border-b border-zinc-800 p-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">JUDAS</h1>
          <p className="text-sm text-zinc-500">
            digital presence initialized
          </p>
        </div>

        {(isLoading || isSpeaking) && (
          <span className="text-xs bg-zinc-800 px-3 py-1 rounded-full text-zinc-400 animate-pulse">
            {isLoading ? "Judas is thinking..." : "Judas is speaking..."}
          </span>
        )}
      </div>

      {/* CHAT */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-2xl mx-auto space-y-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`p-4 rounded-2xl max-w-[80%] w-fit ${
                msg.sender === "user"
                  ? "bg-white text-black ml-auto"
                  : "bg-zinc-900 border border-zinc-800"
              }`}
            >
              {msg.text}
            </div>
          ))}
        </div>
      </div>

      {/* INPUT */}
      <div className="border-t border-zinc-800 p-4">
        <div className="max-w-2xl mx-auto flex gap-2">
          <input
            type="text"
            placeholder="message Judas..."
            value={input}
            disabled={isLoading}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 outline-none disabled:opacity-50"
          />

          <button
            onClick={sendMessage}
            disabled={isLoading}
            className="bg-white text-black px-5 rounded-xl font-medium disabled:opacity-50"
          >
            {isLoading ? "..." : "Send"}
          </button>
        </div>
      </div>
    </main>
  );
}