"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuthStore } from "@/stores/auth-store";
import { useTuViStore } from "@/stores/tuvi-store";
import type { ChatMessage } from "@/app/api/tu-vi/chat/route";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { fixMarkdownTables } from "@/lib/utils/fix-markdown-tables";

const MAX_QUESTIONS = 5;

/** Follow-up chat panel for Tu Vi */
export function TuViChat() {
    const { readingId, phase } = useTuViStore();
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

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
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
            res = await fetch("/api/tu-vi/chat", {
                method: "POST",
                headers,
                body: JSON.stringify({
                    tuvi_reading_id: readingId,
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
            setError("Năng lượng bị gián đoạn. Vui lòng thử lại.");
            setStreaming(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    if (!readingId || phase !== 'complete') return null;

    return (
        <div className="w-full relative mt-8 rounded-3xl p-[1px] overflow-hidden">
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background: "linear-gradient(135deg, rgba(212,168,83,0.3) 0%, rgba(139,92,246,0.1) 50%, rgba(212,168,83,0.3) 100%)",
                }}
            />

            <div
                className="relative w-full h-full rounded-[23px] flex flex-col overflow-hidden"
                style={{
                    background: "linear-gradient(180deg, rgba(18,19,46,0.7) 0%, rgba(10,11,26,0.95) 100%)",
                    backdropFilter: "blur(20px)",
                }}
            >
                <div className="px-6 py-4 border-b relative flex items-center justify-between z-10" style={{ borderColor: "rgba(212,168,83,0.15)" }}>
                    <div className="absolute top-0 left-0 w-1/3 h-full bg-gold-600/10 blur-xl pointer-events-none" />
                    <div className="flex items-center gap-3">
                        <span style={{ color: "var(--gold-400)", filter: "drop-shadow(0 0 5px var(--gold-500))" }}>☯</span>
                        <span className="font-serif tracking-widest uppercase text-sm font-bold" style={{ color: "var(--star-100)" }}>
                            Đàm Đạo Cùng Đại Sư
                        </span>
                    </div>

                    <span
                        className="text-[10px] uppercase tracking-widest px-3 py-1 rounded-full font-bold"
                        style={{
                            background: remaining > 0 ? "rgba(212,168,83,0.15)" : "rgba(100,100,100,0.15)",
                            color: remaining > 0 ? "var(--gold-400)" : "var(--star-200)",
                            border: `1px solid ${remaining > 0 ? "rgba(212,168,83,0.3)" : "rgba(255,255,255,0.1)"}`
                        }}
                    >
                        {remaining}/{MAX_QUESTIONS} Lần Tương Tác
                    </span>
                </div>

                <div className="flex flex-col gap-4 px-6 py-6 max-h-[400px] overflow-y-auto scroll-smooth z-10">
                    {history.length === 0 && !streaming && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center py-6">
                            <span className="text-3xl mb-3 block opacity-50">📜</span>
                            <p className="text-[14.5px] font-medium leading-relaxed italic max-w-sm mx-auto" style={{ color: "var(--star-200)", opacity: 0.6 }}>
                                Đương số có điểm nào trong Mệnh Bàn và Vận Hạn chưa tỏ tường? Hãy nhẩm nghĩ rồi hỏi để Đại Sư chỉ điểm.
                            </p>
                        </motion.div>
                    )}

                    <AnimatePresence initial={false}>
                        {history.map((msg, i) => (
                            <motion.div key={i} initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={`flex w-full ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                                <div className="max-w-[85%] px-5 py-4 rounded-2xl text-[15px] leading-relaxed relative"
                                    style={
                                        msg.role === "user"
                                            ? {
                                                background: "linear-gradient(135deg, rgba(212,168,83,0.2) 0%, rgba(139,92,246,0.1) 100%)",
                                                color: "var(--star-100)",
                                                border: "1px solid rgba(212,168,83,0.3)",
                                                borderBottomRightRadius: "4px"
                                            }
                                            : {
                                                background: "rgba(18,19,46,0.6)",
                                                color: "var(--star-200)",
                                                border: "1px solid rgba(139,92,246,0.2)",
                                                borderLeft: "3px solid var(--mystic-400)",
                                                borderTopLeftRadius: "4px"
                                            }
                                    }>
                                    {msg.role === "user" ? (
                                        <span className="whitespace-pre-wrap">{msg.content}</span>
                                    ) : (
                                        <div className="prose prose-invert prose-sm max-w-none
                                            prose-p:my-3 prose-p:leading-[1.85] prose-p:text-[15px]
                                            prose-headings:text-gold-400 prose-headings:font-serif prose-headings:font-bold prose-headings:mt-5 prose-headings:mb-2
                                            prose-h3:text-mystic-300 prose-h3:text-base
                                            prose-strong:text-amber-200 prose-strong:font-semibold
                                            prose-li:my-1.5 prose-ul:my-3 prose-ul:pl-5 prose-ul:list-disc
                                            prose-ol:my-3 prose-ol:pl-5
                                            prose-blockquote:border-l-2 prose-blockquote:border-gold-400/40 prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-star-200/80">
                                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{fixMarkdownTables(msg.content)}</ReactMarkdown>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}

                        {streaming && (
                            <motion.div key="streaming" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex w-full justify-start">
                                <div className="max-w-[85%] px-5 py-4 rounded-2xl text-[15px] leading-relaxed relative" style={{ background: "rgba(18,19,46,0.6)", color: "var(--star-200)", border: "1px solid rgba(139,92,246,0.2)", borderLeft: "3px solid var(--mystic-400)", borderTopLeftRadius: "4px" }}>
                                    {streamingText ? (
                                        <div className="prose prose-invert prose-sm max-w-none
                                            prose-p:my-3 prose-p:leading-[1.85] prose-p:text-[15px]
                                            prose-headings:text-gold-400 prose-headings:font-serif prose-headings:font-bold
                                            prose-strong:text-amber-200
                                            prose-li:my-1.5 prose-ul:my-3 prose-ul:pl-5 prose-ul:list-disc
                                            prose-blockquote:border-l-2 prose-blockquote:border-gold-400/40 prose-blockquote:pl-4 prose-blockquote:italic break-words">
                                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{fixMarkdownTables(streamingText)}</ReactMarkdown>
                                            <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.8, repeat: Infinity }} className="inline-block w-2h-4 ml-1 align-middle" style={{ background: "var(--mystic-400)", height: "1.2em", width: "8px" }} />
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2 text-mystic-400/80 italic text-sm py-1">
                                            <span className="animate-spin text-lg">☯</span> Đang quán chiếu thiên cơ...
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    {error && <div className="text-center text-rose-400 text-sm">{error}</div>}
                    <div ref={bottomRef} className="h-1 w-full" />
                </div>

                <div className="px-6 py-4 border-t relative z-10 flex gap-3 items-end bg-cosmic-900/40" style={{ borderColor: "rgba(212,168,83,0.15)" }}>
                    <div className="flex-1 relative">
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={!canAsk}
                            rows={input.split('\n').length > 1 ? 3 : 1}
                            placeholder={remaining === 0 ? "Buổi đàm đạo đã kết thúc" : "Thỉnh giáo Đại Sư... (Enter tịnh gửi)"}
                            className="w-full resize-none rounded-2xl px-5 py-3.5 text-[15px] outline-none transition-all"
                            style={{ background: "rgba(18,19,46,0.6)", border: "1px solid rgba(212,168,83,0.3)", color: "var(--star-100)", opacity: canAsk ? 1 : 0.5 }}
                        />
                    </div>
                    <button
                        onClick={handleSend}
                        disabled={!canAsk || !input.trim()}
                        className="flex items-center justify-center p-3.5 rounded-2xl transition-all duration-300 shrink-0 outline-none"
                        style={{ background: canAsk && input.trim() ? "linear-gradient(135deg, var(--gold-500), var(--gold-600))" : "rgba(212,168,83,0.1)", color: canAsk && input.trim() ? "var(--cosmic-900)" : "var(--star-200)", opacity: canAsk && input.trim() ? 1 : 0.4 }}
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
