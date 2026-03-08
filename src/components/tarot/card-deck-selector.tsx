"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { playDrawSound } from "@/lib/audio";

interface CardDeckSelectorProps {
    cardsToSelect: number;
    onSelectionComplete: (selectedIndices: number[]) => void;
}

/** 
 * Renders an interactive 78-card deck spread out in a horizontal arc or fan.
 * Users click on the back of cards to "draw" them.
 */
export function CardDeckSelector({ cardsToSelect, onSelectionComplete }: CardDeckSelectorProps) {
    const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
    const totalCards = 78;

    const handleCardClick = (index: number) => {
        if (selectedIndices.includes(index) || selectedIndices.length >= cardsToSelect) {
            return;
        }

        const newSelection = [...selectedIndices, index];
        setSelectedIndices(newSelection);
        playDrawSound();

        // Auto-proceed shortly after the last card is picked
        if (newSelection.length === cardsToSelect) {
            setTimeout(() => {
                onSelectionComplete(newSelection);
            }, 700);
        }
    };

    return (
        <div className="w-full flex flex-col items-center gap-8 py-8 relative" style={{ minHeight: "60vh" }}>
            <div className="text-center z-10 sticky top-4 bg-cosmic-900/80 backdrop-blur-md px-6 py-3 border border-mystic-500/20 rounded-2xl shadow-xl">
                <h2 className="font-serif text-2xl mb-1" style={{ color: "var(--gold-400)" }}>
                    Hãy tập trung vào câu hỏi của bạn
                </h2>
                <p className="text-sm tracking-wide" style={{ color: "var(--star-200)", opacity: 0.8 }}>
                    Rút <span className="font-bold text-white">{cardsToSelect}</span> lá bài bằng trực giác
                </p>
                <div className="mt-3 flex justify-center gap-2">
                    {Array.from({ length: cardsToSelect }).map((_, i) => (
                        <div
                            key={i}
                            className="w-3 h-3 rounded-full transition-colors duration-300"
                            style={{
                                background: i < selectedIndices.length ? "var(--gold-400)" : "rgba(212,168,83,0.2)",
                                boxShadow: i < selectedIndices.length ? "0 0 8px rgba(212,168,83,0.6)" : "none",
                            }}
                        />
                    ))}
                </div>
            </div>

            <div className="relative w-full max-w-4xl h-80 flex items-end justify-center perspective-1000 mt-16 sm:mt-24">
                {Array.from({ length: totalCards }).map((_, i) => {
                    const isSelected = selectedIndices.includes(i);
                    const selectionOrder = selectedIndices.indexOf(i);

                    // Math for the arc fan
                    const mid = totalCards / 2;
                    const offset = i - mid;
                    // Rotate cards slightly so they form an arc
                    const rotateAmount = offset * 1.2; // degrees
                    // Lower cards towards edge to simulate curve
                    const yOffset = Math.abs(offset) * 1.5;
                    // Adjust spacing
                    const xOffset = offset * 14;

                    return (
                        <motion.div
                            key={i}
                            className="absolute w-20 sm:w-24 md:w-32 h-32 sm:h-40 md:h-48 rounded-md cursor-pointer origin-bottom transition-opacity"
                            onClick={() => handleCardClick(i)}
                            whileHover={!isSelected ? { y: yOffset - 20, zIndex: 100, scale: 1.1 } : {}}
                            initial={{ opacity: 0, y: 100 }}
                            animate={isSelected ? {
                                // If selected, fly out above the deck and stay there
                                y: -150, // fly up
                                x: (selectionOrder - (cardsToSelect - 1) / 2) * 80, // spread them out evenly
                                rotate: 0,
                                zIndex: 200,
                                scale: 1.2,
                                boxShadow: "0 0 30px rgba(212,168,83,0.6)",
                            } : {
                                x: xOffset,
                                y: yOffset,
                                rotate: rotateAmount,
                                zIndex: i,
                                opacity: 1,
                                boxShadow: "0 4px 10px rgba(0,0,0,0.5)",
                            }}
                            transition={{
                                type: "spring",
                                stiffness: 260,
                                damping: 20,
                                delay: isSelected ? 0 : i * 0.015,
                            }}
                            style={{
                                background: "linear-gradient(135deg, var(--cosmic-800), var(--cosmic-700))",
                                border: "1px solid rgba(212,168,83,0.4)",
                            }}
                        >
                            {/* Card back design */}
                            <div className="absolute inset-0 flex items-center justify-center opacity-40">
                                <div className="w-3/4 h-3/4 border border-gold-500/30 rounded-full flex items-center justify-center">
                                    <span style={{ color: 'var(--gold-400)', fontSize: '12px' }}>✦</span>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
