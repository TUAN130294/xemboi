"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/stores/auth-store";
import { useReadingStore } from "@/stores/reading-store";
import type { ChatMessage } from "@/app/api/reading/chat/route";
import ReactMarkdown from "react-markdown";

const MAX_QUESTIONS = 5;

/** Follow-up chat panel — max 5 deep questions about the reading */
export function ReadingChat() {
  const { readingId } = useReadingStore();
  const session = useAuthStore((s) => s.session);

  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const userCount = history.filter((m) => m.role === "user").length;
  const remaining = MAX_QUESTIONS - userCount;
  const canAsk = remaining > 0 && !streaming && !!readingId;

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, streamingText]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || !canAsk) return;

    const userMsg: ChatMessage = { role: "user", content: trimmed };
    const nextHistory = [...history, userMsg];
    setHistory(nextHistory);
    setInput("");
    setStreaming(true);
    setStreamingText("");
    setError(null);

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (session?.access_token) headers["Authorization"] = `Bearer ${session.access_token}`;

    let res: Response;
    try {
      res = await fetch("/api/reading/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({
          reading_id: readingId,
          message: trimmed,
          history: nextHistory,
        }),
      });
    } catch {
      setError("Mất kết nối với cõi linh. Vui lòng thử lại.");
      setStreaming(false);
      return;
    }

    if (!res.ok || !res.body) {
      const data = await res.json().catch(() => ({}));
      setError((data as { error?: string }).error ?? `Lỗi nhiễu sóng: ${res.status}`);
      setStreaming(false);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let accumulated = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const chunk of lines) {
          if (!chunk.startsWith("data: ")) continue;
          const jsonStr = chunk.slice(6).trim();
          if (!jsonStr) continue;

          let parsed: { token?: string; done?: boolean };
          try {
            parsed = JSON.parse(jsonStr);
          } catch {
            continue;
          }

          if (parsed.token) {
            accumulated += parsed.token;
            setStreamingText(accumulated);
          }
          if (parsed.done) {
            setHistory((prev) => [
              ...prev,
              { role: "assistant", content: accumulated },
            ]);
            setStreamingText("");
            setStreaming(false);
          }
        }
      }
    } catch {
      setError("Năng lượng bị gián đoạn khi nhận thông điệp. Vui lòng thử lại.");
      setStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="w-full relative rounded-3xl p-[1px] overflow-hidden">
      {/* Outer Glow Ring */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "linear-gradient(135deg, rgba(139,92,246,0.2) 0%, rgba(212,168,83,0.1) 50%, rgba(139,92,246,0.2) 100%)",
        }}
      />

      <div
        className="relative w-full h-full rounded-[23px] flex flex-col overflow-hidden"
        style={{
          background: "linear-gradient(180deg, rgba(18,19,46,0.7) 0%, rgba(10,11,26,0.95) 100%)",
          backdropFilter: "blur(20px)",
        }}
      >
        {/* Deep background logo watermark */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[150px] opacity-[0.02] pointer-events-none" style={{ filter: "blur(4px)" }}>
          👁️
        </div>

        {/* Header */}
        <div
          className="px-6 py-4 border-b relative flex items-center justify-between z-10"
          style={{ borderColor: "rgba(139,92,246,0.15)" }}
        >
          {/* Header background glow */}
          <div className="absolute top-0 left-0 w-1/3 h-full bg-mystic-600/10 blur-xl pointer-events-none" />

          <div className="flex items-center gap-3">
            <span style={{ color: "var(--mystic-400)", filter: "drop-shadow(0 0 5px var(--mystic-500))" }}>✧</span>
            <span className="font-serif tracking-widest uppercase text-sm font-bold" style={{ color: "var(--star-100)" }}>
              Hỏi Thêm Về Sự Thật
            </span>
          </div>

          <span
            className="text-[10px] uppercase tracking-widest px-3 py-1 rounded-full font-bold"
            style={{
              background: remaining > 0 ? "rgba(139,92,246,0.15)" : "rgba(100,100,100,0.15)",
              color: remaining > 0 ? "var(--mystic-400)" : "var(--star-200)",
              border: `1px solid ${remaining > 0 ? "rgba(139,92,246,0.3)" : "rgba(255,255,255,0.1)"}`
            }}
          >
            {remaining}/{MAX_QUESTIONS} Nhịp Điệu
          </span>
        </div>

        {/* Message list */}
        <div className="flex flex-col gap-4 px-6 py-6 max-h-[400px] overflow-y-auto scroll-smooth z-10">
          {history.length === 0 && !streaming && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-6"
            >
              <span className="text-3xl mb-3 block opacity-50">🕯️</span>
              <p className="text-[14.5px] font-medium leading-relaxed italic max-w-sm mx-auto" style={{ color: "var(--star-200)", opacity: 0.6 }}>
                Luồng sáng chưa tỏ? Bạn có thể yêu cầu Tarot đào sâu hơn vào một khía cạnh cụ thể hoặc lá bài nhất định.
              </p>
            </motion.div>
          )}

          <AnimatePresence initial={false}>
            {history.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className={`flex w-full ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className="max-w-[85%] px-5 py-4 rounded-2xl text-[15px] leading-relaxed relative"
                  style={
                    msg.role === "user"
                      ? {
                        background: "linear-gradient(135deg, rgba(139,92,246,0.3) 0%, rgba(100,40,220,0.2) 100%)",
                        color: "var(--star-100)",
                        border: "1px solid rgba(139,92,246,0.3)",
                        boxShadow: "0 4px 20px rgba(139,92,246,0.1)",
                        borderBottomRightRadius: "4px"
                      }
                      : {
                        background: "rgba(18,19,46,0.6)",
                        backdropFilter: "blur(12px)",
                        color: "var(--star-200)",
                        border: "1px solid rgba(212,168,83,0.2)",
                        borderLeft: "3px solid var(--gold-400)",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                        borderTopLeftRadius: "4px"
                      }
                  }
                >
                  {msg.role === "user" ? (
                    <span className="whitespace-pre-wrap">{msg.content}</span>
                  ) : (
                    <div className="prose prose-invert prose-sm prose-p:my-2 prose-p:leading-[1.7] prose-headings:my-2 prose-headings:font-serif prose-headings:text-gold-400 prose-li:my-1 prose-ul:my-2 prose-strong:text-amber-200 prose-strong:-tracking-tight max-w-none">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}

            {/* Streaming block for assistant */}
            {streaming && (
              <motion.div
                key="streaming"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex w-full justify-start"
              >
                <div
                  className="max-w-[85%] px-5 py-4 rounded-2xl text-[15px] leading-relaxed relative"
                  style={{
                    background: "rgba(18,19,46,0.6)",
                    backdropFilter: "blur(12px)",
                    color: "var(--star-200)",
                    border: "1px solid rgba(212,168,83,0.2)",
                    borderLeft: "3px solid var(--gold-400)",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                    borderTopLeftRadius: "4px"
                  }}
                >
                  {streamingText ? (
                    <div className="prose prose-invert prose-sm prose-p:my-2 prose-p:leading-[1.7] prose-headings:my-2 prose-headings:font-serif prose-headings:text-gold-400 prose-li:my-1 prose-ul:my-2 prose-strong:text-amber-200 max-w-none break-words">
                      <ReactMarkdown>{streamingText}</ReactMarkdown>
                      <motion.span
                        animate={{ opacity: [1, 0] }}
                        transition={{ duration: 0.8, repeat: Infinity }}
                        className="inline-block w-2h-4 ml-1 align-middle"
                        style={{ background: "var(--gold-400)", height: "1.2em", width: "8px" }}
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-gold-400/80 italic text-sm py-1">
                      <span className="animate-spin text-lg">⊹</span> Đang kết nối ý niệm...
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {error && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center text-xs text-rose-400 bg-rose-400/10 py-2 px-4 rounded-full border border-rose-400/20 italic mx-auto">
              {error}
            </motion.div>
          )}

          <div ref={bottomRef} className="h-1 w-full" />
        </div>

        {/* Input area */}
        <div
          className="px-6 py-4 border-t relative z-10 flex gap-3 items-end bg-cosmic-900/40"
          style={{ borderColor: "rgba(139,92,246,0.15)" }}
        >
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={!canAsk}
              rows={input.split('\n').length > 1 ? 3 : 1}
              placeholder={
                remaining === 0
                  ? "Cửa sổ kết nối đã đóng"
                  : "Thầm thì câu hỏi của bạn... (Enter tịnh gửi)"
              }
              className="w-full resize-none rounded-2xl px-5 py-3.5 text-[15px] outline-none transition-all"
              style={{
                background: "rgba(18,19,46,0.6)",
                border: "1px solid rgba(139,92,246,0.3)",
                color: "var(--star-100)",
                opacity: canAsk ? 1 : 0.5,
                boxShadow: "inset 0 2px 10px rgba(0,0,0,0.3)"
              }}
            />
          </div>

          <button
            onClick={handleSend}
            disabled={!canAsk || !input.trim()}
            className="flex items-center justify-center p-3.5 rounded-2xl transition-all duration-300 shrink-0 outline-none"
            style={{
              background: canAsk && input.trim() ? "linear-gradient(135deg, var(--mystic-500), var(--mystic-600))" : "rgba(139,92,246,0.1)",
              border: canAsk && input.trim() ? "none" : "1px solid rgba(139,92,246,0.2)",
              color: canAsk && input.trim() ? "var(--star-100)" : "var(--star-200)",
              opacity: canAsk && input.trim() ? 1 : 0.4,
              cursor: canAsk && input.trim() ? "pointer" : "not-allowed",
              boxShadow: canAsk && input.trim() ? "0 4px 15px rgba(139,92,246,0.4)" : "none"
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 -rotate-45 ml-1 mr-[-2px]">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
