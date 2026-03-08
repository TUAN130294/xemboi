"use client";

import { useState } from "react";
import { type Card } from "@/types/card";
import { getCardImagePath } from "@/lib/card-image-path";

interface CardFrontProps {
  card: Card;
  isReversed: boolean;
}

/** Front face of a tarot card showing the Rider-Waite-Smith artwork */
export function CardFront({ card, isReversed }: CardFrontProps) {
  const [imgError, setImgError] = useState(false);
  const imageSrc = getCardImagePath(card);

  return (
    <div
      className="absolute inset-0 rounded-xl overflow-hidden flex flex-col"
      style={{
        background:
          "linear-gradient(160deg, var(--cosmic-700) 0%, var(--cosmic-800) 100%)",
        border: "2px solid rgba(212,168,83,0.5)",
        transform: isReversed ? "rotate(180deg)" : "none",
      }}
    >
      {/* Reversed badge */}
      {isReversed && (
        <div
          className="absolute top-2 left-1/2 -translate-x-1/2 z-10 px-2 py-0.5 rounded-full text-xs font-semibold"
          style={{
            background: "rgba(220,38,38,0.85)",
            color: "#fff",
            transform: "translateX(-50%) rotate(180deg)",
          }}
        >
          Ngược
        </div>
      )}

      {/* Card artwork */}
      <div
        className="flex-1 flex items-center justify-center mx-1 mt-1 rounded-lg overflow-hidden"
        style={{ minHeight: 0 }}
      >
        {!imgError ? (
          <img
            src={imageSrc}
            alt={card.name_vi}
            className="h-full w-full object-contain"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="text-center px-1">
            <div
              style={{
                color: "var(--gold-400)",
                fontSize: "1.5rem",
                marginBottom: "0.25rem",
              }}
            >
              ✦
            </div>
            <p
              className="text-xs leading-tight font-serif"
              style={{ color: "var(--star-200)", opacity: 0.7 }}
            >
              {card.name_en}
            </p>
          </div>
        )}
      </div>

      {/* Card name in Vietnamese */}
      <div className="px-1 py-1 text-center">
        <p
          className="text-xs font-serif leading-tight truncate"
          style={{ color: "var(--gold-400)" }}
        >
          {card.name_vi}
        </p>
      </div>
    </div>
  );
}
