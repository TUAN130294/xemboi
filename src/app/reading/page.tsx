"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, type Transition } from "framer-motion";
import { useReadingStore } from "@/stores/reading-store";
import { useReadingFlow } from "@/hooks/use-reading-flow";
import { useCardReveal } from "@/hooks/use-card-reveal";
import { QuestionInput } from "@/components/reading/question-input";
import { SpreadSelector } from "@/components/reading/spread-selector";
import { AiStreamDisplay } from "@/components/reading/ai-stream-display";
import { ReadingResult } from "@/components/reading/reading-result";
import { ShuffleAnimation } from "@/components/tarot/shuffle-animation";
import { SpreadRenderer } from "@/components/tarot/spread-renderer";
import { CardDeckSelector } from "@/components/tarot/card-deck-selector";
import { SPREAD_CONFIGS } from "@/lib/tarot/spreads";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Button } from "@/components/ui/button";
import { playBGM, stopBGM, playShuffleSound } from "@/lib/audio";

const FADE_TRANSITION: Transition = { duration: 0.35, ease: "easeInOut" };
const FADE_INITIAL = { opacity: 0, y: 20 };
const FADE_ANIMATE = { opacity: 1, y: 0 };
const FADE_EXIT = { opacity: 0, y: -20 };

/** Main reading flow page — switches UI based on reading phase */
export default function ReadingPage() {
  const { phase, spreadType, drawnCards, cardData, send, setInterpretation } =
    useReadingStore();
  const { startReading, submitSelection, startInterpretation, sseText, sseIsDone, sseError } = useReadingFlow();

  const cardsToSelect = spreadType ? SPREAD_CONFIGS[spreadType].card_count : 1;
  const cardCount = drawnCards.length || cardsToSelect;
  const { revealedCount, revealNext, allRevealed } = useCardReveal(cardCount);

  // Persist SSE interpretation into store and transition to complete
  useEffect(() => {
    if (sseIsDone && sseText) {
      setInterpretation(sseText);
      send("INTERPRET_DONE");
    }
  }, [sseIsDone, sseText, setInterpretation, send]);

  // Auto-scroll to top when entering interpreting or complete phase
  // AnimatePresence mode="wait" adds ~350ms exit animation before new component mounts,
  // so we need a longer delay to ensure the DOM is ready.
  useEffect(() => {
    if (phase === 'interpreting' || phase === 'complete') {
      const timer = setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  // Entry point — show question input if still idle
  useEffect(() => {
    if (phase === "idle") send("START");
  }, [phase, send]);

  // Clean up BGM on unmount
  useEffect(() => {
    return () => {
      stopBGM();
    }
  }, []);

  // Play shuffle sound when entering selecting phase
  useEffect(() => {
    if (phase === "selecting") {
      playShuffleSound();
    }
  }, [phase]);

  return (
    <main
      onClick={playBGM}
      className="min-h-screen flex flex-col items-center justify-center py-12"
      style={{ background: "var(--cosmic-900)" }}
    >
      {/* Subtle background glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 20%, rgba(139,92,246,0.08) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      <AnimatePresence mode="wait">
        {phase === "question" && (
          <motion.div
            key="question"
            className="w-full"
            initial={FADE_INITIAL}
            animate={FADE_ANIMATE}
            exit={FADE_EXIT}
            transition={FADE_TRANSITION}
          >
            <QuestionInput />
          </motion.div>
        )}

        {phase === "spread" && (
          <motion.div
            key="spread"
            className="w-full"
            initial={FADE_INITIAL}
            animate={FADE_ANIMATE}
            exit={FADE_EXIT}
            transition={FADE_TRANSITION}
          >
            <SpreadSelector />
          </motion.div>
        )}

        {phase === "selecting" && spreadType && (
          <motion.div
            key="selecting"
            className="w-full flex-1 flex items-center justify-center overflow-hidden"
            initial={FADE_INITIAL}
            animate={FADE_ANIMATE}
            exit={FADE_EXIT}
            transition={FADE_TRANSITION}
          >
            <CardDeckSelector
              cardsToSelect={cardsToSelect}
              onSelectionComplete={(indices) => submitSelection(indices)}
            />
          </motion.div>
        )}

        {phase === "manifesting" && spreadType && (
          <motion.div
            key="manifesting"
            className="w-full flex flex-col items-center justify-center gap-6"
            initial={FADE_INITIAL}
            animate={FADE_ANIMATE}
            exit={FADE_EXIT}
            transition={FADE_TRANSITION}
          >
            <motion.div
              animate={{ rotate: 360, scale: [1, 1.1, 1] }}
              transition={{ rotate: { duration: 8, repeat: Infinity, ease: "linear" }, scale: { duration: 2, repeat: Infinity, ease: "easeInOut" } }}
              className="w-24 h-24 rounded-full border-2 border-dashed border-mystic-500/50 flex items-center justify-center relative"
            >
              <div className="absolute inset-0 border border-gold-400/30 rounded-full animate-ping opacity-20" />
              <span className="text-4xl text-gold-400 opacity-80" style={{ filter: "drop-shadow(0 0 10px var(--gold-400))" }}>✧</span>
            </motion.div>
            <p className="font-serif text-xl md:text-2xl tracking-widest uppercase font-bold" style={{ color: "var(--gold-400)", textShadow: "0 0 20px rgba(212,168,83,0.5)" }}>
              Đang kết tụ ý niệm...
            </p>
            <p className="text-sm" style={{ color: "var(--star-200)", opacity: 0.6 }}>
              Vũ trụ đang sắp xếp thông điệp dành cho bạn
            </p>
          </motion.div>
        )}

        {phase === "revealing" && spreadType && (
          <motion.div
            key="revealing"
            className="w-full flex flex-col items-center gap-6 px-4 max-w-3xl mx-auto"
            initial={FADE_INITIAL}
            animate={FADE_ANIMATE}
            exit={FADE_EXIT}
            transition={FADE_TRANSITION}
          >
            <p className="font-serif text-xl" style={{ color: "var(--gold-400)" }}>
              Lật bài của bạn
            </p>
            <SpreadRenderer
              spreadType={spreadType}
              cards={drawnCards}
              cardData={cardData}
              onCardFlip={() => {
                revealNext();
              }}
              revealedCount={revealedCount}
            />
            {allRevealed && (
              <Button size="lg" onClick={() => startInterpretation()}>
                Giải nghĩa bài
              </Button>
            )}
          </motion.div>
        )}

        {phase === "interpreting" && spreadType && (
          <motion.div
            key="interpreting"
            className="w-full flex flex-col items-center gap-6 px-4 max-w-3xl mx-auto"
            initial={FADE_INITIAL}
            animate={FADE_ANIMATE}
            exit={FADE_EXIT}
            transition={FADE_TRANSITION}
          >
            <SpreadRenderer
              spreadType={spreadType}
              cards={drawnCards}
              cardData={cardData}
              onCardFlip={() => { }}
              revealedCount={drawnCards.length}
            />
            <AiStreamDisplay text={sseText} isDone={sseIsDone} error={sseError} />
            {sseError && (
              <Button variant="secondary" onClick={() => startInterpretation()}>
                Thử lại
              </Button>
            )}
          </motion.div>
        )}

        {phase === "complete" && (
          <motion.div
            key="complete"
            className="w-full"
            initial={FADE_INITIAL}
            animate={FADE_ANIMATE}
            exit={FADE_EXIT}
            transition={FADE_TRANSITION}
          >
            <ReadingResult />
          </motion.div>
        )}

        {phase === "idle" && (
          <motion.div
            key="idle"
            className="flex items-center justify-center"
            initial={FADE_INITIAL}
            animate={FADE_ANIMATE}
            exit={FADE_EXIT}
            transition={FADE_TRANSITION}
          >
            <LoadingSpinner size="lg" />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
