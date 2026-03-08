'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, type Transition } from 'framer-motion';
import { useTuViStore } from '@/stores/tuvi-store';
import { TuViInputForm } from '@/components/tuvi/tuvi-input-form';
import { TuViChartGrid } from '@/components/tuvi/tuvi-chart-grid';
import { TuViAiTabs } from '@/components/tuvi/tuvi-ai-tabs';
import { TuViChat } from '@/components/tuvi/tuvi-chat';
import { toJpeg } from 'html-to-image';

const FADE_TRANSITION: Transition = { duration: 0.5, ease: "easeInOut" };
const FADE_INITIAL = { opacity: 0, y: 20, scale: 0.98 };
const FADE_ANIMATE = { opacity: 1, y: 0, scale: 1 };
const FADE_EXIT = { opacity: 0, y: -20, scale: 0.98 };

/** Animates a giant mystical astrology/alchemy wheel behind the main content */
function MysticalBackground() {
  return (
    <div className="fixed inset-0 z-0 flex items-center justify-center overflow-hidden pointer-events-none opacity-[0.2]">
      {/* Outer rotating wheel */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
        className="absolute w-[800px] h-[800px] md:w-[1200px] md:h-[1200px] rounded-full border border-rose-500/10"
        style={{ backgroundImage: `repeating-conic-gradient(from 0deg, transparent 0deg 10deg, rgba(212,168,83,0.05) 10deg 20deg)` }}
      >
        <div className="absolute inset-0 border-[4px] border-dashed border-gold-500/10 rounded-full" />
      </motion.div>

      {/* Inner counter-rotating wheel */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
        className="absolute w-[600px] h-[600px] md:w-[900px] md:h-[900px] rounded-full border border-gold-500/20 flex items-center justify-center"
      >
        <div className="w-full h-full rotate-45 border border-rose-500/20 absolute" />
        <div className="w-full h-full rotate-12 border border-mystic-500/20 absolute" />
        <div className="w-3/4 h-3/4 rounded-full border border-gold-400/20 absolute" />
      </motion.div>

      {/* Center intense glow */}
      <div
        className="absolute w-96 h-96 rounded-full blur-[120px]"
        style={{ background: "radial-gradient(circle, rgba(251,113,133,0.3) 0%, rgba(212,168,83,0.15) 100%)" }}
      />
    </div>
  );
}

/** Tử Vi Đẩu Số main page — phase-based rendering with SSE AI interpretation */
export default function TuViPage() {
  const {
    phase,
    readingId,
    dateOfBirth,
    birthHourIndex,
    gender,
    tuviMode,
    chartData,
    interpretation,
    send,
    setInterpretation,
    reset,
  } = useTuViStore();

  const interpretationRef = useRef('');
  const sseRef = useRef<(() => void) | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const [isCapturing, setIsCapturing] = useState(false);

  // Kick off SSE stream when we enter 'interpreting' phase
  useEffect(() => {
    if (phase !== 'interpreting' || !readingId) return;

    interpretationRef.current = '';
    setInterpretation('');

    const controller = new AbortController();

    async function streamInterpretation() {
      try {
        const res = await fetch('/api/tu-vi/interpret', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tuvi_reading_id: readingId, mode: tuviMode }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          send("INTERPRET_DONE");
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          for (const line of chunk.split('\n')) {
            if (!line.startsWith('data: ')) continue;
            try {
              const payload = JSON.parse(line.slice(6));
              if (payload.token) {
                interpretationRef.current += payload.token;
                setInterpretation(interpretationRef.current);
              }
              if (payload.done) {
                send("INTERPRET_DONE");
              }
            } catch {
              // skip malformed SSE line
            }
          }
        }
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          send("INTERPRET_DONE");
        }
      }
    }

    streamInterpretation();
    sseRef.current = () => controller.abort();

    return () => controller.abort();
  }, [phase, readingId, setInterpretation, send]);

  // Auto-scroll to top when results appear
  useEffect(() => {
    if (phase === 'interpreting') {
      const timer = setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [phase]);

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
      link.download = `tu-vi-${new Date().toISOString().split('T')[0]}.jpg`;
      link.click();
    } catch (error) {
      console.error("Failed to capture image:", error);
      alert("Đã xảy ra lỗi khi tạo ảnh. Vui lòng thử lại.");
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center py-12 px-4 relative overflow-x-hidden" style={{ background: "var(--cosmic-900)" }}>
      <MysticalBackground />

      <div className="w-full max-w-5xl relative z-10 flex flex-col items-center">
        {/* Mystical Header Title */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="text-center mb-10 w-full"
        >
          <motion.div
            animate={{ scale: [1, 1.05, 1], filter: ["brightness(1)", "brightness(1.2)", "brightness(1)"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="mb-8 relative flex justify-center"
          >
            <div className="absolute w-20 h-20 border border-gold-400/50 rotate-45" />
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border border-gold-400/80 bg-cosmic-900 relative z-10 shadow-[0_0_30px_rgba(212,168,83,0.3)]">
              <span className="text-4xl text-rose-400" style={{ textShadow: "0 0 20px var(--rose-400)" }}>☯</span>
            </div>
          </motion.div>

          <h1 className="font-serif text-5xl md:text-6xl font-bold mb-4 tracking-tighter" style={{ color: "var(--gold-400)", textShadow: "0 4px 40px rgba(212,168,83,0.4)" }}>
            Tử Vi Đẩu Số
          </h1>
          <p className="font-serif italic text-lg md:text-xl" style={{ color: "var(--star-200)", letterSpacing: "0.1em", opacity: 0.8 }}>
            "Mệnh do trời định, Vận do mình nắm"
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {/* Phase: input */}
          {phase === 'input' && (
            <motion.div
              key="input"
              initial={FADE_INITIAL}
              animate={FADE_ANIMATE}
              exit={FADE_EXIT}
              transition={FADE_TRANSITION}
              className="w-full max-w-sm"
            >
              <div
                className="w-full rounded-[2rem] p-8 relative overflow-hidden text-center"
                style={{
                  background: "linear-gradient(180deg, rgba(18,19,46,0.6), rgba(10,11,26,0.8))",
                  border: "1px solid rgba(212,168,83,0.2)",
                  backdropFilter: "blur(16px)",
                  boxShadow: "0 10px 40px rgba(0,0,0,0.5), inset 0 2px 20px rgba(212,168,83,0.05)"
                }}
              >
                <TuViInputForm />
              </div>
            </motion.div>
          )}

          {/* Phase: generating */}
          {phase === 'generating' && (
            <motion.div
              key="generating"
              initial={FADE_INITIAL}
              animate={FADE_ANIMATE}
              exit={FADE_EXIT}
              transition={FADE_TRANSITION}
              className="flex flex-col items-center justify-center gap-6 py-20"
            >
              <motion.div
                animate={{ rotate: 360, scale: [1, 1.1, 1] }}
                transition={{ rotate: { duration: 8, repeat: Infinity, ease: "linear" }, scale: { duration: 2, repeat: Infinity, ease: "easeInOut" } }}
                className="w-32 h-32 rounded-full border-2 border-dashed border-rose-500/40 flex items-center justify-center relative"
              >
                <div className="absolute inset-0 border border-gold-400/40 rounded-full animate-ping opacity-20" />
                <span className="text-5xl opacity-80" style={{ color: "var(--gold-400)", filter: "drop-shadow(0 0 15px var(--gold-400))" }}>☰</span>
              </motion.div>
              <p className="font-serif text-2xl tracking-widest uppercase font-bold text-center" style={{ color: "var(--gold-400)", textShadow: "0 0 20px rgba(212,168,83,0.5)" }}>
                Đang lập tinh bàn...
              </p>
              <p className="text-[15px] font-medium" style={{ color: "var(--star-200)", opacity: 0.7 }}>
                Giao hội thiên thời địa lợi nhân hòa
              </p>
            </motion.div>
          )}

          {/* Phase: chart_ready — Show chart, user verifies before AI starts */}
          {phase === 'chart_ready' && chartData && (
            <motion.div
              key="chart_ready"
              initial={FADE_INITIAL}
              animate={FADE_ANIMATE}
              exit={FADE_EXIT}
              transition={FADE_TRANSITION}
              className="w-full flex flex-col gap-8"
            >
              <div
                className="w-full rounded-[2rem] p-1 md:p-6 relative overflow-hidden"
                style={{
                  background: "linear-gradient(180deg, rgba(18,19,46,0.3), rgba(10,11,26,0.5))",
                  border: "1px solid rgba(212,168,83,0.1)",
                  backdropFilter: "blur(12px)",
                }}
              >
                <TuViChartGrid
                  chart={chartData}
                  dateOfBirth={dateOfBirth}
                  hourIndex={birthHourIndex}
                  gender={gender}
                />
              </div>

              {/* AI Interpretation CTA */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                className="flex flex-col items-center gap-4"
              >
                <p className="text-sm text-center max-w-md" style={{ color: 'var(--star-200)', opacity: 0.7 }}>
                  Kiểm tra lá số ở trên. Khi đã sẵn sàng, bấm nút bên dưới để Đại Sư luận giải.
                </p>
                <button
                  onClick={() => send('START_INTERPRET')}
                  className="group relative px-8 py-4 rounded-2xl font-serif text-lg font-bold tracking-wider uppercase overflow-hidden transition-all duration-300 hover:scale-105 active:scale-95"
                  style={{
                    background: 'linear-gradient(135deg, rgba(212,168,83,0.2), rgba(139,92,246,0.15))',
                    border: '1px solid rgba(212,168,83,0.5)',
                    color: 'var(--gold-400)',
                    boxShadow: '0 8px 30px rgba(212,168,83,0.2)',
                  }}
                >
                  <div className="absolute inset-0 bg-gold-400/5 group-hover:bg-gold-400/15 transition-colors duration-300" />
                  <span className="relative z-10 flex items-center gap-3">
                    <span style={{ fontSize: '1.3em' }}>✧</span>
                    Luận Giải Bằng AI
                    <span style={{ fontSize: '1.3em' }}>✧</span>
                  </span>
                </button>
                <button
                  onClick={reset}
                  className="text-xs tracking-wider uppercase mt-2 transition-opacity hover:opacity-100"
                  style={{ color: 'var(--star-200)', opacity: 0.4 }}
                >
                  ← Nhập lại thông tin
                </button>
              </motion.div>
            </motion.div>
          )}

          {/* Phase: interpreting / complete */}
          {(phase === 'interpreting' || phase === 'complete') && chartData && (
            <motion.div
              ref={resultRef}
              key="interpreting"
              initial={FADE_INITIAL}
              animate={FADE_ANIMATE}
              exit={FADE_EXIT}
              transition={FADE_TRANSITION}
              className="w-full flex flex-col gap-10 capture-container"
            >
              {/* Watermark (Hidden by default, shown during capture) */}
              <div className="watermark hidden pb-2 pt-4 w-full text-center">
                <h2 className="font-serif text-3xl font-bold tracking-widest text-gold-400 opacity-80 mb-2">TỬ VI ĐẨU SỐ</h2>
                <p className="text-sm text-star-200 opacity-60">tarot-vn.com</p>
              </div>

              {/* AI interpretation stream in Tabs */}
              <div className="w-full mt-4">
                <TuViAiTabs
                  text={interpretation}
                  isStreaming={phase === 'interpreting'}
                />
              </div>

              <div
                className="w-full rounded-[2rem] p-1 md:p-6 relative overflow-hidden"
                style={{
                  background: "linear-gradient(180deg, rgba(18,19,46,0.3), rgba(10,11,26,0.5))",
                  border: "1px solid rgba(212,168,83,0.1)",
                  backdropFilter: "blur(12px)",
                }}
              >
                {/* Chart grid */}
                <TuViChartGrid
                  chart={chartData}
                  dateOfBirth={dateOfBirth}
                  hourIndex={birthHourIndex}
                  gender={gender}
                />
              </div>

              {/* Chat section once complete */}
              {phase === 'complete' && <TuViChat />}

              {/* Reset button once complete */}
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
                    Lập Lá Số Mới
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
