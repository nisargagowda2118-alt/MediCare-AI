import React, { useRef, useState } from "react";
import { Info, Send, Trash2 } from "lucide-react";
import type { AiMessage } from "../types";

interface AssistantViewProps {
  messages: AiMessage[];
  onSendMessage: (message: string, topic: string) => Promise<void>;
  onClearChat: () => Promise<void>;
}

const TOPICS = [
  "General Health",
  "Nutrition & Hydration",
  "Sleep & Stress",
  "Preventive Screening",
  "Medication Questions",
];

const SUGGESTED_PROMPTS = [
  "What lifestyle habits help support healthy blood pressure?",
  "How should I prepare for an annual wellness checkup?",
  "What are practical tips for improving sleep quality?",
  "How much water should an average adult drink daily?",
];

export const AssistantView: React.FC<AssistantViewProps> = ({
  messages,
  onSendMessage,
  onClearChat,
}) => {
  const [input, setInput] = useState("");
  const [topic, setTopic] = useState("General Health");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput("");
    setError(null);
    setLoading(true);
    try {
      await onSendMessage(text, topic);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 80);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not reach the AI assistant.");
      setInput(text);
    } finally {
      setLoading(false);
    }
  };

  const handleUsePrompt = (prompt: string) => {
    setInput(prompt);
  };

  return (
    <div className="space-y-6">
      {/* Header & Disclaimer */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 sm:p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="text-xs sm:text-sm text-blue-950 leading-relaxed">
          <span className="font-semibold">Educational Health Guidance Only:</span>{" "}
          This assistant shares general wellness and health education information. It does not provide medical diagnoses, prescriptions, or emergency triage. For urgent symptoms, call <span className="font-mono-tabular font-semibold">911</span> immediately.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Conversation Panel */}
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col min-h-[540px] max-h-[680px]">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-lg font-semibold text-slate-900">AI Health Assistant</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Topic: {topic} · Saved privately to your local clinical workspace
              </p>
            </div>
            <button
              type="button"
              onClick={onClearChat}
              className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear Chat</span>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="font-medium text-slate-700">
                      {isUser ? "You" : "Care Assistant"}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{msg.topic}</span>
                  </div>
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      isUser
                        ? "bg-blue-700 text-white"
                        : "bg-slate-50 border border-slate-200 text-slate-800"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex flex-col items-start">
                <span className="text-xs font-medium text-slate-700 mb-1">Care Assistant</span>
                <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-500">
                  Reviewing general health guidance...
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {error && (
            <div className="mx-6 mb-3 px-4 py-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-800">
              {error}
            </div>
          )}

          {/* Input Bar */}
          <form onSubmit={handleSubmit} className="p-4 border-t border-slate-100 bg-white rounded-b-xl">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a general health, nutrition, or wellness question..."
                aria-label="Health question input"
                className="flex-1 min-h-[44px] px-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/20"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="min-h-[44px] px-5 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Send</span>
              </button>
            </div>
          </form>
        </section>

        {/* Topic & Starter Prompts */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Conversation Focus</h2>
            <div className="flex flex-wrap gap-2">
              {TOPICS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTopic(t)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    topic === t
                      ? "bg-blue-700 text-white border-blue-700"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-900 mb-3">Suggested Questions</h2>
            <div className="divide-y divide-slate-100">
              {SUGGESTED_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleUsePrompt(q)}
                  className="w-full py-3 text-left text-xs text-slate-700 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
