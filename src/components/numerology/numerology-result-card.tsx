"use client";

import type { NumerologyMeaning } from "@/lib/numerology/numerology-meanings";

interface NumerologyResultCardProps {
  label: string;
  number: number;
  meanings: NumerologyMeaning;
  prefix?: string;
  positivesLabel?: string;
  negativesLabel?: string;
  /** Unique context note that explains THIS position's lens, regardless of number value */
  contextNote?: string;
}

/** Single numerology number card with positional context note, keyword, positives and negatives */
export function NumerologyResultCard({
  label,
  number,
  meanings,
  prefix = "",
  positivesLabel = "Điểm mạnh",
  negativesLabel = "Thách thức",
  contextNote,
}: NumerologyResultCardProps) {
  return (
    <div className="relative rounded-2xl border border-mystic-500/20 bg-cosmic-800/40 backdrop-blur-md shadow-xl shadow-cosmic-900/50 p-5 flex flex-col gap-3">
      {/* Number display */}
      <div className="flex flex-col items-center gap-0.5">
        <span
          className="font-serif text-5xl font-bold leading-none"
          style={{
            color: "var(--gold-400)",
            textShadow: "0 0 20px var(--gold-400), 0 0 40px color-mix(in srgb, var(--gold-400) 35%, transparent)",
          }}
        >
          {number}
        </span>
        <span className="text-xs font-semibold tracking-widest uppercase mt-1" style={{ color: "var(--star-200)" }}>
          {label}
        </span>
        <span className="text-[10px] italic" style={{ color: "var(--gold-500)" }}>
          {prefix ? `${prefix}: ` : ""}{meanings.keyword}
        </span>
      </div>

      {/* Context note — unique to this position */}
      {contextNote && (
        <>
          <div className="border-t border-mystic-500/10" />
          <p
            className="text-[11px] leading-relaxed text-center italic px-1"
            style={{ color: "var(--star-200)", opacity: 0.85 }}
          >
            {contextNote}
          </p>
        </>
      )}

      {/* Divider */}
      <div className="border-t border-mystic-500/20" />

      {/* Positives & Negatives */}
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <p className="text-[10px] font-semibold text-emerald-400/80 uppercase tracking-wider">{positivesLabel}</p>
          <ul className="flex flex-col gap-0.5">
            {meanings.positives.map((item, i) => (
              <li key={i} className="flex items-start gap-1 text-[10px] leading-snug" style={{ color: "var(--star-100)" }}>
                <span className="mt-[2px] text-emerald-400/70 shrink-0">✦</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-[10px] font-semibold text-rose-400/80 uppercase tracking-wider">{negativesLabel}</p>
          <ul className="flex flex-col gap-0.5">
            {meanings.negatives.map((item, i) => (
              <li key={i} className="flex items-start gap-1 text-[10px] leading-snug" style={{ color: "var(--star-100)" }}>
                <span className="mt-[2px] text-rose-400/70 shrink-0">✦</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
