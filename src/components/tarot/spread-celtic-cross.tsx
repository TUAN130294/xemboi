"use client";

import { type Card } from '@/types/card';
import { type DrawnCard } from '@/types/reading';
import { TarotCard } from './tarot-card';

interface SpreadCelticCrossProps {
  cards: DrawnCard[];
  cardData: Card[];
  onCardFlip: (index: number) => void;
  revealedCount: number;
}

/** Vietnamese labels for the 10 Celtic Cross positions */
const SPREAD_POSITIONS = [
  'Hiện tại',      // 0 — center
  'Thách thức',    // 1 — crosses center (rotated 90°)
  'Nền tảng',      // 2 — below
  'Quá khứ',       // 3 — left
  'Mục tiêu',      // 4 — above
  'Tương lai',     // 5 — right
  'Bản thân',      // 6 — staff bottom
  'Ngoại cảnh',    // 7 — staff 2nd
  'Hy vọng',       // 8 — staff 3rd
  'Kết quả',       // 9 — staff top
];

interface CardSlotProps {
  index: number;
  cards: DrawnCard[];
  cardData: Card[];
  onCardFlip: (i: number) => void;
  revealedCount: number;
  rotate?: boolean;
}

function CardSlot({ index, cards, cardData, onCardFlip, revealedCount, rotate }: CardSlotProps) {
  const drawn = cards[index];
  const card = drawn ? cardData.find((c) => c.id === drawn.card_id) : undefined;
  if (!drawn || !card) return <div className="w-20 h-32" />;

  return (
    <div style={rotate ? { transform: 'rotate(90deg)' } : undefined}>
      <TarotCard
        card={card}
        isFlipped={revealedCount > index}
        isReversed={drawn.reversed}
        positionLabel={SPREAD_POSITIONS[index] ?? drawn.position_label}
        onFlip={() => onCardFlip(index)}
        delay={index * 0.1}
      />
    </div>
  );
}

/** Celtic Cross 10-card layout — desktop grid + mobile 2-col fallback */
export function SpreadCelticCross({
  cards,
  cardData,
  onCardFlip,
  revealedCount,
}: SpreadCelticCrossProps) {
  const slotProps = { cards, cardData, onCardFlip, revealedCount };

  return (
    <>
      {/* Desktop layout */}
      <div className="hidden md:block py-6">
        <div
          className="relative mx-auto"
          style={{ width: 600, height: 480 }}
        >
          {/* Cross: below (pos 2) */}
          <div className="absolute" style={{ left: 160, top: 320 }}>
            <CardSlot index={2} {...slotProps} />
          </div>
          {/* Cross: left (pos 3) */}
          <div className="absolute" style={{ left: 20, top: 160 }}>
            <CardSlot index={3} {...slotProps} />
          </div>
          {/* Cross: above (pos 4) */}
          <div className="absolute" style={{ left: 160, top: 20 }}>
            <CardSlot index={4} {...slotProps} />
          </div>
          {/* Cross: right (pos 5) */}
          <div className="absolute" style={{ left: 300, top: 160 }}>
            <CardSlot index={5} {...slotProps} />
          </div>
          {/* Center pos 0 */}
          <div className="absolute" style={{ left: 160, top: 160 }}>
            <CardSlot index={0} {...slotProps} />
          </div>
          {/* Crossing pos 1 — overlaid rotated 90° */}
          <div className="absolute" style={{ left: 160, top: 160 }}>
            <CardSlot index={1} {...slotProps} rotate />
          </div>

          {/* Staff column right side */}
          <div className="absolute" style={{ left: 460, top: 320 }}>
            <CardSlot index={6} {...slotProps} />
          </div>
          <div className="absolute" style={{ left: 460, top: 220 }}>
            <CardSlot index={7} {...slotProps} />
          </div>
          <div className="absolute" style={{ left: 460, top: 120 }}>
            <CardSlot index={8} {...slotProps} />
          </div>
          <div className="absolute" style={{ left: 460, top: 20 }}>
            <CardSlot index={9} {...slotProps} />
          </div>
        </div>
      </div>

      {/* Mobile layout — 2-column grid */}
      <div className="md:hidden py-4 px-2">
        <div className="grid grid-cols-2 gap-3 justify-items-center">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span
                className="text-xs font-medium mb-1"
                style={{ color: 'var(--mystic-400)' }}
              >
                {i + 1}. {SPREAD_POSITIONS[i]}
              </span>
              <CardSlot index={i} {...slotProps} />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
