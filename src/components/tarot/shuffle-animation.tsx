"use client";

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ShuffleAnimationProps {
  cardCount: number;
  onComplete: () => void;
}

interface ScatterPos {
  x: number;
  y: number;
  rotate: number;
}

/** Generates stable pseudo-random scatter positions for cards */
function getScatterPos(index: number, total: number): ScatterPos {
  const angle = (index / total) * Math.PI * 2;
  const radius = 80 + (index % 3) * 30;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius * 0.6,
    rotate: -30 + (index * 47) % 60,
  };
}

/** Three-phase shuffle dance: stack → scatter → converge → fade out */
export function ShuffleAnimation({ cardCount, onComplete }: ShuffleAnimationProps) {
  const cards = Array.from({ length: Math.min(cardCount, 10) }, (_, i) => i);

  useEffect(() => {
    const timer = setTimeout(onComplete, 2400);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      <div className="relative flex items-center justify-center w-full h-48">
        {cards.map((i) => {
          const scatter = getScatterPos(i, cards.length);
          return (
            <motion.div
              key={i}
              className="absolute w-16 h-24 rounded-lg"
              style={{
                background: 'linear-gradient(135deg, var(--cosmic-800), var(--cosmic-700))',
                border: '1px solid rgba(212,168,83,0.5)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
              }}
              /* Phase 1 (0–0.5s): appear stacked */
              initial={{ x: 0, y: 0, rotate: 0, opacity: 0, scale: 0.8 }}
              animate={{
                /* Phase 2 (0.5–1.5s): scatter then converge+fade — use keyframe arrays */
                x: [0, scatter.x, 0],
                y: [0, scatter.y, 0],
                rotate: [0, scatter.rotate, 0],
                opacity: [1, 1, 0],
                scale: [1, 1, 0.9],
              }}
              transition={{
                duration: 2,
                delay: 0.4 + i * 0.04,
                ease: 'easeInOut',
                times: [0, 0.5, 1],
              }}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <span style={{ color: 'var(--gold-400)', fontSize: '0.75rem', opacity: 0.7 }}>✦</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </AnimatePresence>
  );
}
