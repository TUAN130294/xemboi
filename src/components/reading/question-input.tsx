"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useReadingStore } from "@/stores/reading-store";

const MAX_CHARS = 500;

const CATEGORIES = [
  { label: "Tình yêu", prefix: "Chuyện tình cảm của tôi ", icon: "💖" },
  { label: "Sự nghiệp", prefix: "Sự nghiệp của tôi sắp tới ", icon: "💼" },
  { label: "Tài chính", prefix: "Về tài chính của tôi ", icon: "💰" },
  { label: "Tổng quát", prefix: "Tôi muốn biết về ", icon: "🔮" },
];

/** Step 1 of reading flow — user enters question and optionally picks a category */
export function QuestionInput() {
  const { setQuestion, send } = useReadingStore();
  const [text, setText] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const handleCategoryClick = (prefix: string) => {
    if (prefix && !text.startsWith(prefix)) {
      setText((prev) => {
        const stripped = CATEGORIES.reduce((t, c) => {
          if (c.prefix && t.startsWith(c.prefix)) return t.slice(c.prefix.length);
          return t;
        }, prev);
        return (prefix + stripped.trimStart()).slice(0, MAX_CHARS);
      });
    }
  };

  const handleContinue = () => {
    setQuestion(text.trim());
    send("SUBMIT_QUESTION");
  };

  const remaining = MAX_CHARS - text.length;
  const isEnabled = text.trim().length > 3;

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-2xl mx-auto px-4 relative z-10">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <span className="inline-block text-3xl mb-4" style={{ filter: "drop-shadow(0 0 10px var(--gold-400))" }}>
          ✒️
        </span>
        <h1 className="font-serif text-4xl mb-3" style={{ color: "var(--gold-400)", textShadow: "0 2px 20px rgba(212,168,83,0.3)" }}>
          Lời Thỉnh Cầu Vũ Trụ
        </h1>
        <p className="text-[15px] font-medium tracking-wide" style={{ color: "var(--star-200)", opacity: 0.8 }}>
          Nhắm mắt lại, hít một hơi sâu và đặt câu hỏi bạn đang trăn trở...
        </p>
      </motion.div>

      {/* Category Suggestion Pills */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="flex flex-wrap gap-3 justify-center max-w-lg"
      >
        {CATEGORIES.map((cat, i) => (
          <motion.button
            key={cat.label}
            whileHover={{ scale: 1.05, background: "rgba(139,92,246,0.25)" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleCategoryClick(cat.prefix)}
            className="px-4 py-2 text-sm rounded-full transition-colors duration-300 flex items-center gap-2"
            style={{
              background: "rgba(18,19,46,0.6)",
              border: "1px solid rgba(139,92,246,0.4)",
              color: "var(--star-100)",
              backdropFilter: "blur(8px)",
              boxShadow: "0 4px 15px rgba(0,0,0,0.2)"
            }}
          >
            <span>{cat.icon}</span>
            {cat.label}
          </motion.button>
        ))}
      </motion.div>

      {/* Mystical Text Input Container */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.6 }}
        className="w-full relative group"
      >
        {/* Glow border on focus */}
        <div
          className="absolute -inset-1 rounded-[2rem] opacity-30 blur-lg transition-all duration-700 pointer-events-none"
          style={{
            background: isFocused
              ? "radial-gradient(circle, rgba(212,168,83,0.8) 0%, rgba(139,92,246,0.5) 100%)"
              : "radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 100%)"
          }}
        />

        <div
          className="relative w-full rounded-[1.5rem] p-6 transition-all duration-500 overflow-hidden"
          style={{
            background: "linear-gradient(180deg, rgba(18,19,46,0.8), rgba(10,11,26,0.9))",
            border: isFocused ? "1px solid rgba(212,168,83,0.5)" : "1px solid rgba(139,92,246,0.3)",
            backdropFilter: "blur(16px)",
            boxShadow: "0 10px 40px rgba(0,0,0,0.5), inset 0 2px 20px rgba(139,92,246,0.05)"
          }}
        >
          {/* Subtle star overlay inside textarea */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)", backgroundSize: "20px 20px" }} />

          <textarea
            value={text}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
            placeholder="Ví dụ: Công việc của tôi trong 3 tháng tới sẽ như thế nào?"
            rows={5}
            className="w-full bg-transparent resize-none text-[17px] leading-relaxed outline-none relative z-10 placeholder-mystic-400"
            style={{ color: "var(--star-100)" }}
          />

          <div className="flex justify-between items-center mt-4">
            <p
              className="text-xs font-mono transition-colors"
              style={{ color: remaining < 50 ? "var(--rose-400)" : "var(--star-200)", opacity: 0.6 }}
            >
              [ {text.length} / {MAX_CHARS} ]
            </p>
          </div>
        </div>
      </motion.div>

      {/* Magical Continue Button */}
      <motion.button
        whileHover={isEnabled ? { scale: 1.05, boxShadow: "0 0 30px rgba(212,168,83,0.4)" } : {}}
        whileTap={isEnabled ? { scale: 0.95 } : {}}
        onClick={handleContinue}
        disabled={!isEnabled}
        className="relative w-full md:w-auto px-12 py-4 rounded-full font-serif text-lg tracking-widest uppercase font-bold transition-all duration-500 overflow-hidden group"
        style={{
          background: isEnabled ? "linear-gradient(135deg, var(--gold-600), var(--gold-400))" : "rgba(18,19,46,0.8)",
          color: isEnabled ? "var(--cosmic-900)" : "rgba(255,255,255,0.3)",
          border: isEnabled ? "none" : "1px solid rgba(255,255,255,0.1)",
          boxShadow: isEnabled ? "0 4px 20px rgba(212,168,83,0.3)" : "none",
          cursor: isEnabled ? "pointer" : "not-allowed"
        }}
      >
        {isEnabled && (
          <div className="absolute inset-0 w-[200%] h-full opacity-30 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-1000 bg-gradient-to-r from-transparent via-white to-transparent" />
        )}
        Kết nối Vũ trụ
      </motion.button>
    </div>
  );
}
