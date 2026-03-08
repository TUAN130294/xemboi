"use client";

import { useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";
import { SpreadRenderer } from "@/components/tarot/spread-renderer";
import { CardDetailModal } from "@/components/tarot/card-detail-modal";
import { ReadingActions } from "@/components/reading/reading-actions";
import { ReadingChat } from "@/components/reading/reading-chat";
import { useReadingStore } from "@/stores/reading-store";
import type { Card } from "@/types/card";
import type { DrawnCard } from "@/types/reading";


interface SelectedCard {
  card: Card;
  drawn: DrawnCard;
}

/** Final reading view: spread layout + full AI interpretation + actions */
export function ReadingResult() {
  const { spreadType, drawnCards, cardData, interpretation } = useReadingStore();
  const [selected, setSelected] = useState<SelectedCard | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  if (!spreadType) return null;

  const handleCardFlip = (index: number) => {
    const drawn = drawnCards[index];
    const card = cardData.find((c) => c.id === drawn?.card_id);
    if (drawn && card) setSelected({ card, drawn });
  };

  return (
    <div ref={resultRef} className="flex flex-col items-center gap-12 w-full max-w-4xl mx-auto px-4 py-8 relative z-10 capture-container bg-cosmic-900">

      {/* Watermark (Hidden by default, shown during capture) */}
      <div className="watermark hidden pb-8 pt-4 w-full text-center">
        <h2 className="font-serif text-3xl font-bold tracking-widest text-gold-400 opacity-80 mb-2">TAROT VN</h2>
        <p className="text-sm text-star-200 opacity-60">tarot-vn.com</p>
      </div>

      {/* Mystical Header Title */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center relative"
      >
        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-4xl opacity-50 filter drop-shadow-[0_0_10px_var(--gold-400)]">
          ⊹
        </span>
        <h2 className="font-serif text-4xl md:text-5xl mb-2 tracking-wide" style={{ color: "var(--gold-400)", textShadow: "0 2px 20px rgba(212,168,83,0.4)" }}>
          Thông Điệp Tương Lai
        </h2>
        <p className="text-[15px] font-medium tracking-wide uppercase mt-4" style={{ color: "var(--star-200)", opacity: 0.7 }}>
          Chạm vào lá bài để khám phá bí ẩn sâu thẳm
        </p>
      </motion.div>


      {/* Spread — all cards revealed */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1, delay: 0.6 }}
        className="w-full mb-4"
      >
        <div className="text-center mb-10">
          <h3 className="font-serif text-2xl tracking-widest" style={{ color: "var(--gold-400)" }}>Trải Bài Của Bạn</h3>
        </div>
        <SpreadRenderer
          spreadType={spreadType}
          cards={drawnCards}
          cardData={cardData}
          onCardFlip={handleCardFlip}
          revealedCount={drawnCards.length}
        />
      </motion.div>

      {/* Full interpretation in premium container */}
      {interpretation && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="w-full relative rounded-3xl p-[1px] overflow-hidden"
        >
          {/* Static Glowing Border */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "linear-gradient(135deg, rgba(212,168,83,0.4) 0%, rgba(139,92,246,0.2) 50%, rgba(212,168,83,0.4) 100%)",
            }}
          />

          <div
            className="relative w-full h-full rounded-[23px] flex flex-col"
            style={{
              background: "linear-gradient(180deg, rgba(18,19,46,0.6) 0%, rgba(10,11,26,0.9) 100%)",
              backdropFilter: "blur(20px)"
            }}
          >
            {/* Header section of Interpretation */}
            <div className="flex items-center justify-center p-6 border-b border-white/5 relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-full bg-gold-500/10 blur-xl pointer-events-none" />
              <div className="flex items-center gap-3 relative z-10">
                <span className="text-xl" style={{ color: "var(--gold-400)" }}>✧</span>
                <span className="font-serif tracking-widest uppercase text-base font-bold" style={{ color: "var(--star-100)" }}>
                  Tiên Tri Tổng Quan
                </span>
                <span className="text-xl" style={{ color: "var(--gold-400)" }}>✧</span>
              </div>
            </div>

            {/* Markdown Body */}
            <div
              className="px-6 md:px-10 py-8 leading-relaxed text-[16px] md:text-[17px] font-sans"
              style={{ color: "var(--star-200)" }}
            >
              <div className="prose prose-invert max-w-none 
                  prose-p:my-5 prose-p:leading-[1.8]
                  prose-headings:my-8 prose-headings:font-serif prose-headings:font-bold prose-headings:text-gold-400 prose-headings:text-center prose-headings:border-b prose-headings:border-white/5 prose-headings:pb-3
                  prose-li:my-3 prose-ul:my-5 prose-ul:list-disc prose-ul:pl-6
                  prose-strong:text-amber-200 prose-strong:font-bold prose-strong:tracking-wide"
              >
                <ReactMarkdown>{interpretation}</ReactMarkdown>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Follow-up chat — max 5 deep questions (We'll hide this during capture using CSS class) */}
      {interpretation && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="w-full no-capture"
        >
          <ReadingChat />
        </motion.div>
      )}

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.8 }}
        className="w-full flex justify-center mt-4 no-capture"
      >
        <ReadingActions resultRef={resultRef} />
      </motion.div>

      {/* Card detail modal */}
      {selected && (
        <CardDetailModal
          card={selected.card}
          isReversed={selected.drawn.reversed}
          positionLabel={selected.drawn.position_label}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
