"use client";

import { useEffect, useRef, useState } from "react";
import Header from "@/components/layout/Header";
import { chatWithMisha } from "@/lib/api";
import type { ChatMessage } from "@/types";
import { Bot, Loader2, Send, Sparkles, User } from "lucide-react";

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi, I'm Misha — your SentinelAI security assistant. Ask me about threats, log analysis, URL scanning, password hygiene, or incident response best practices.",
  timestamp: new Date().toISOString(),
};

export default function MishaPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const history = messages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }));

      const { reply } = await chatWithMisha(text, history);

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: reply,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            "I'm having trouble reaching the analysis engine. Make sure the backend is running on port 8000, then try again.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const suggestions = [
    "What is a brute force attack?",
    "How do I analyze auth logs?",
    "What makes a URL suspicious?",
    "Password best practices?",
  ];

  return (
    <>
      <Header
        title="Misha AI Assistant"
        subtitle="Your intelligent SOC copilot for threat analysis and security guidance"
      />

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="cyber-card p-5 lg:col-span-1">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-cyber-cyan/20 to-cyber-purple/20">
              <Bot className="h-6 w-6 text-cyber-cyan" />
            </div>
            <div>
              <p className="font-semibold text-white">Misha</p>
              <p className="text-xs text-cyber-green">Online</p>
            </div>
          </div>

          <p className="mb-4 text-xs text-cyber-muted">
            Powered by SentinelAI XDR. Misha provides security guidance based on
            platform capabilities and industry best practices.
          </p>

          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-cyber-muted">
            Quick Prompts
          </p>
          <div className="space-y-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setInput(s)}
                className="w-full rounded-lg border border-cyber-border bg-cyber-panel px-3 py-2 text-left text-xs text-slate-400 transition hover:border-cyber-cyan/30 hover:text-cyber-cyan"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="cyber-card flex h-[calc(100vh-12rem)] flex-col lg:col-span-3">
          <div className="flex items-center gap-2 border-b border-cyber-border px-5 py-3">
            <Sparkles className="h-4 w-4 text-cyber-purple" />
            <span className="text-sm font-medium text-white">Security Chat</span>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    msg.role === "user"
                      ? "bg-cyber-cyan/20"
                      : "bg-cyber-purple/20"
                  }`}
                >
                  {msg.role === "user" ? (
                    <User className="h-4 w-4 text-cyber-cyan" />
                  ) : (
                    <Bot className="h-4 w-4 text-cyber-purple" />
                  )}
                </div>
                <div
                  className={`max-w-[80%] rounded-xl px-4 py-3 text-sm ${
                    msg.role === "user"
                      ? "bg-cyber-cyan/10 text-slate-200"
                      : "border border-cyber-border bg-cyber-panel text-slate-300"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyber-purple/20">
                  <Loader2 className="h-4 w-4 animate-spin text-cyber-purple" />
                </div>
                <div className="rounded-xl border border-cyber-border bg-cyber-panel px-4 py-3 text-sm text-cyber-muted">
                  Misha is thinking...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="flex gap-2 border-t border-cyber-border p-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Misha about security threats..."
              className="cyber-input flex-1"
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()} className="cyber-btn">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
