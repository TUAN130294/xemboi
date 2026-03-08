"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type Transition } from "framer-motion";
import { useNumerologyStore } from "@/stores/numerology-store";
import { useAuthStore } from "@/stores/auth-store";
import { useSseStream } from "@/hooks/use-sse-stream";
import { NumerologyInputForm } from "@/components/numerology/numerology-input-form";
import { NumerologyResultsGrid } from "@/components/numerology/numerology-results-grid";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { toJpeg } from "html-to-image";

const FADE_TRANSITION: Transition = { duration: 0.35, ease: "easeInOut" };
const FADE_INITIAL = { opacity: 0, y: 20 };
const FADE_ANIMATE = { opacity: 1, y: 0 };
const FADE_EXIT = { opacity: 0, y: -20 };

/** Numerology feature page — phase-based rendering */
export default function NumerologyPage() {
  const { phase, numbers, readingId, send, setInterpretation, reset } = useNumerologyStore();
  const session = useAuthStore((s) => s.session);
  const { start: startSse, text: sseText, isDone: sseIsDone } = useSseStream();

  // Kick off SSE stream when entering interpreting phase
  useEffect(() => {
    if (phase !== "interpreting" || !readingId) return;
    const token = session?.access_token;
    startSse("/api/numerology/interpret", { numerology_reading_id: readingId }, token);
  }, [phase, readingId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Persist interpretation and move to complete when stream finishes
  useEffect(() => {
    if (sseIsDone && sseText) {
      setInterpretation(sseText);
      send("INTERPRET_DONE");
    }
  }, [sseIsDone, sseText, setInterpretation, send]);

  const isStreaming = phase === "interpreting";

  // Auto-scroll to top when results appear
  useEffect(() => {
    if (phase === 'interpreting') {
      const timer = setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [phase]);
  const resultRef = useRef<HTMLDivElement>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  const handleDownload = async () => {
    if (!resultRef.current) return;
    try {
      setIsCapturing(true);
      const element = resultRef.current;

      const watermark = element.querySelector('.watermark') as HTMLElement | null;
      if (watermark) watermark.style.display = 'block';

      await new Promise(resolve => setTimeout(resolve, 100)); // wait for dom update

      const dataUrl = await toJpeg(element, {
        quality: 0.9,
        backgroundColor: '#05051a',
        pixelRatio: 2,
      });

      if (watermark) watermark.style.display = 'none';

      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `than-so-hoc-${new Date().toISOString().split('T')[0]}.jpg`;
      link.click();
    } catch (error) {
      console.error("Failed to capture image:", error);
      alert("Đã xảy ra lỗi khi tạo ảnh. Vui lòng thử lại.");
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <main
      className="min-h-screen flex flex-col items-center py-12 px-4"
      style={{ background: "var(--cosmic-900)" }}
    >
      {/* Background glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 20%, rgba(139,92,246,0.08) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      {/* Header */}
      <div className="relative z-10 flex flex-col items-center gap-2 mb-10">
        <h1
          className="font-serif text-4xl font-bold tracking-wide"
          style={{ color: "var(--gold-400)" }}
        >
          Thần Số Học
        </h1>
        <p className="text-sm text-center max-w-xs" style={{ color: "var(--star-200)" }}>
          Khám phá ý nghĩa ẩn sau những con số trong cuộc đời bạn
        </p>
      </div>

      <div className="relative z-10 w-full flex justify-center">
        <AnimatePresence mode="wait">
          {phase === "input" && (
            <motion.div
              key="input"
              className="w-full"
              initial={FADE_INITIAL}
              animate={FADE_ANIMATE}
              exit={FADE_EXIT}
              transition={FADE_TRANSITION}
            >
              <NumerologyInputForm />
            </motion.div>
          )}

          {phase === "calculating" && (
            <motion.div
              key="calculating"
              className="flex flex-col items-center gap-4"
              initial={FADE_INITIAL}
              animate={FADE_ANIMATE}
              exit={FADE_EXIT}
              transition={FADE_TRANSITION}
            >
              <LoadingSpinner size="lg" />
              <p className="font-serif text-lg" style={{ color: "var(--gold-400)" }}>
                Đang tính toán...
              </p>
            </motion.div>
          )}

          {(phase === "interpreting" || phase === "complete") && numbers && (
            <motion.div
              key="results"
              className="w-full flex flex-col gap-8"
              initial={FADE_INITIAL}
              animate={FADE_ANIMATE}
              exit={FADE_EXIT}
              transition={FADE_TRANSITION}
            >
              <div ref={resultRef} className="w-full capture-container pb-4">
                {/* Watermark (Hidden by default, shown during capture) */}
                <div className="watermark hidden pb-8 pt-4 w-full text-center">
                  <h2 className="font-serif text-3xl font-bold tracking-widest text-gold-400 opacity-80 mb-2">THẦN SỐ HỌC VN</h2>
                  <p className="text-sm text-star-200 opacity-60">tarot-vn.com</p>
                </div>

                <NumerologyResultsGrid
                  numbers={numbers}
                  interpretation={sseText}
                  isStreaming={isStreaming}
                />
              </div>

              {/* Action buttons once complete */}
              {phase === 'complete' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 1, delay: 0.5 }}
                  className="flex justify-center gap-4 mt-4 pb-12"
                >
                  <button
                    onClick={handleDownload}
                    disabled={isCapturing}
                    className="group relative px-8 py-3 rounded-full font-serif text-base font-bold tracking-widest uppercase overflow-hidden transition-all duration-300"
                    style={{
                      background: "rgba(139,92,246,0.2)",
                      border: "1px solid rgba(139,92,246,0.4)",
                      color: "var(--mystic-300)",
                    }}
                  >
                    {isCapturing ? "Đang tạo ảnh..." : "Tải Chiếu Thư"}
                  </button>

                  <button
                    onClick={reset}
                    className="group relative px-10 py-4 rounded-full font-serif text-lg font-bold tracking-widest uppercase overflow-hidden transition-all duration-300"
                    style={{
                      background: "rgba(18,19,46,0.8)",
                      border: "1px solid rgba(212,168,83,0.4)",
                      color: "var(--gold-400)",
                      boxShadow: "0 4px 20px rgba(212,168,83,0.15)"
                    }}
                  >
                    <div className="absolute inset-0 bg-gold-400/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300 pointer-events-none" />
                    Lập Bản Đồ Mới
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main >
  );
}
