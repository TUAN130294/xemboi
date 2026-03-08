"use client";

import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { fixMarkdownTables } from "@/lib/utils/fix-markdown-tables";
import { motion } from "framer-motion";

interface AiStreamDisplayProps {
  text: string;
  isDone: boolean;
  error: string | null;
}

/** Displays streaming AI interpretation with mystical glow and auto-scroll */
export function AiStreamDisplay({ text, isDone, error }: AiStreamDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll into view on mount
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  // Auto-scroll as text grows
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [text]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="w-full max-w-2xl mx-auto relative rounded-3xl p-[1px] overflow-hidden"
    >
      {/* Animated Glowing Border */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "conic-gradient(from 0deg, transparent 0%, rgba(139,92,246,0.3) 20%, rgba(212,168,83,0.5) 50%, rgba(139,92,246,0.3) 80%, transparent 100%)",
          animation: "spin 10s linear infinite"
        }}
      />

      <div
        className="relative w-full h-full rounded-[23px] flex flex-col"
        style={{
          background: "linear-gradient(135deg, rgba(18,19,46,0.8) 0%, rgba(10,11,26,0.95) 100%)",
          backdropFilter: "blur(16px)"
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4 border-b border-white/5 relative overflow-hidden"
        >
          {/* Header background glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-mystic-500/10 blur-xl pointer-events-none" />

          <div className="flex items-center gap-3 relative z-10">
            <span className="text-xl" style={{ color: "var(--gold-400)", filter: "drop-shadow(0 0 5px var(--gold-400))" }}>✧</span>
            <span className="font-serif tracking-widest uppercase text-sm font-bold" style={{ color: "var(--star-100)" }}>
              Vũ Trụ Giải Mã
            </span>
          </div>

          <div className="relative z-10">
            {isDone ? (
              <span
                className="text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-full"
                style={{ background: "rgba(212,168,83,0.1)", border: "1px solid rgba(212,168,83,0.3)", color: "var(--gold-400)", boxShadow: "0 0 10px rgba(212,168,83,0.2)" }}
              >
                Hoàn tất
              </span>
            ) : error ? null : (
              <span
                className="flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-full"
                style={{ background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.3)", color: "var(--mystic-400)" }}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                Đang cảm nhận...
              </span>
            )}
          </div>
        </div>

        {/* Scrollable text body */}
        <div
          ref={containerRef}
          className="px-4 sm:px-6 py-6 max-h-96 overflow-y-auto text-sm sm:text-base leading-relaxed scroll-smooth"
          style={{ color: "var(--star-200)" }}
        >
          {error ? (
            <div className="flex items-center gap-3 text-rose-400 bg-rose-400/10 p-4 rounded-xl border border-rose-400/20">
              <span>⚠️</span>
              <p className="text-sm">Liên kết tâm linh gián đoạn: {error}. Thử lại ngay.</p>
            </div>
          ) : (
            <div className="prose prose-invert max-w-none 
              prose-p:my-4 prose-p:leading-[1.8] prose-p:text-[15px]
              prose-headings:my-6 prose-headings:font-serif prose-headings:font-bold prose-headings:text-gold-400 prose-headings:border-b prose-headings:border-white/5 prose-headings:pb-2
              prose-li:my-2 prose-ul:my-4
              prose-strong:text-amber-200 prose-strong:font-bold prose-strong:-tracking-wide"
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{fixMarkdownTables(text)}</ReactMarkdown>
              {!isDone && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                  className="inline-block w-2h-5 ml-1 align-middle"
                  style={{ background: "var(--gold-400)", boxShadow: "0 0 8px var(--gold-400)", height: "1.2em", width: "10px" }}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
