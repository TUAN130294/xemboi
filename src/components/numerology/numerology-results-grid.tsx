"use client";

import { useMemo } from "react";
import { NumerologyResultCard } from "@/components/numerology/numerology-result-card";
import { NUMEROLOGY_MEANINGS } from "@/lib/numerology/numerology-meanings";
import { WORLD_YEAR_MEANINGS } from "@/lib/numerology/world-year-meanings";
import type { NumerologyNumbers } from "@/types/numerology";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { fixMarkdownTables } from "@/lib/utils/fix-markdown-tables";

interface NumerologyResultsGridProps {
  numbers: NumerologyNumbers;
  interpretation: string;
  isStreaming: boolean;
}

/** Only the scalar (number) keys of NumerologyNumbers — excludes karmicLessons (number[]) */
type ScalarNumerologyKey = {
  [K in keyof NumerologyNumbers]: NumerologyNumbers[K] extends number ? K : never;
}[keyof NumerologyNumbers];

interface CardDef {
  key: ScalarNumerologyKey;
  label: string;
  prefix: string;
  positivesLabel: string;
  negativesLabel: string;
  /** Fixed contextual note per position — unique regardless of number value */
  contextNote: string;
}

const PERSONAL_CARDS: CardDef[] = [
  {
    key: "lifePathNumber",
    label: "Số Đường Đời",
    prefix: "Hành trình",
    positivesLabel: "Bài học & Sức mạnh",
    negativesLabel: "Vấp ngã cần tránh",
    contextNote: "Bài học lớn bạn mang theo suốt cuộc đời — được tính từ ngày sinh của bạn. Đây là hành trình, không phải đích đến.",
  },
  {
    key: "destinyNumber",
    label: "Số Định Mệnh",
    prefix: "Sứ mệnh",
    positivesLabel: "Tài năng thiên bẩm",
    negativesLabel: "Rào cản sứ mệnh",
    contextNote: "Sứ mệnh bạn được trao để thực hiện trong cuộc đời — tính từ tên đầy đủ. Đây là điều bạn đến để làm, không phải điều bạn đã biết.",
  },
  {
    key: "soulUrgeNumber",
    label: "Số Linh Hồn",
    prefix: "Khát vọng",
    positivesLabel: "Động lực sâu kín",
    negativesLabel: "Nỗi sợ thầm kín",
    contextNote: "Tiếng gọi thầm lặng từ trái tim bạn — tính từ các nguyên âm trong tên. Đây là điều bạn thực sự khao khát, dù ít khi nói ra.",
  },
  {
    key: "personalityNumber",
    label: "Số Nhân Cách",
    prefix: "Thể hiện",
    positivesLabel: "Ấn tượng ban đầu",
    negativesLabel: "Mặt tối giao tiếp",
    contextNote: "Hình ảnh bạn chiếu ra thế giới bên ngoài — tính từ phụ âm trong tên. Đây là cách người khác nhìn bạn trước khi hiểu sâu hơn.",
  },
  {
    key: "personalYearNumber",
    label: "Năm Cá Nhân",
    prefix: "Chủ đề năm nay",
    positivesLabel: "Cơ hội & Thuận lợi",
    negativesLabel: "Thử thách cần vượt",
    contextNote: `Chu kỳ năng lượng riêng của bạn trong năm ${new Date().getFullYear()} — tính từ ngày và tháng sinh cộng với năm hiện tại. Chu kỳ 9 năm, mỗi năm một chủ đề.`,
  },
];

/** Two-column layout: left = personal numbers, right = world year + AI interpretation */
export function NumerologyResultsGrid({ numbers, interpretation, isStreaming }: NumerologyResultsGridProps) {
  const worldNum = numbers.worldYearNumber;
  const worldMeaning = WORLD_YEAR_MEANINGS[worldNum]; // Uses global/collective framing
  const currentYear = new Date().getFullYear();

  const fixedInterpretation = useMemo(() => fixMarkdownTables(interpretation), [interpretation]);

  return (
    <div className="w-full max-w-5xl mx-auto px-2 sm:px-4 flex flex-col gap-5 sm:gap-8">

      {/* ── AI Interpretation (Moved to Top) ─────────────────────── */}
      {(interpretation || isStreaming) && (
        <div
          className="relative rounded-3xl p-[1px] overflow-hidden"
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
            <div className="flex items-center justify-between p-6 border-b border-white/5 relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-full bg-gold-500/10 blur-xl pointer-events-none" />
              <div className="flex items-center gap-3 relative z-10 w-full justify-center">
                <span className="text-xl" style={{ color: "var(--gold-400)" }}>✧</span>
                <span className="font-serif tracking-widest uppercase text-base font-bold" style={{ color: "var(--star-100)" }}>
                  Luận Giải Thần Số Trọn Đời
                </span>
                <span className="text-xl" style={{ color: "var(--gold-400)" }}>✧</span>
              </div>
              {isStreaming && (
                <span
                  className="absolute right-6 text-xs px-2.5 py-0.5 rounded-full font-medium tracking-wider"
                  style={{
                    background: "rgba(212,168,83,0.15)",
                    border: "1px solid rgba(212,168,83,0.3)",
                    color: "var(--gold-400)",
                  }}
                >
                  Đại sư đang giải mã...
                </span>
              )}
            </div>

            {/* Markdown Body */}
            <div
              className="px-4 sm:px-6 md:px-10 py-6 sm:py-8 leading-relaxed text-[14px] sm:text-[16px] md:text-[17px] font-sans"
              style={{ color: "var(--star-200)" }}
            >
              <div className="prose prose-invert max-w-none 
                  prose-p:my-5 prose-p:leading-[1.8]
                  prose-headings:my-8 prose-headings:font-serif prose-headings:font-bold prose-headings:text-gold-400 prose-headings:text-center prose-headings:border-b prose-headings:border-white/5 prose-headings:pb-3
                  prose-h3:text-left prose-h3:border-none prose-h3:text-xl prose-h3:text-mystic-300
                  prose-li:my-3 prose-ul:my-5 prose-ul:list-disc prose-ul:pl-6
                  prose-strong:text-amber-200 prose-strong:font-bold prose-strong:tracking-wide"
              >
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{fixedInterpretation}</ReactMarkdown>
                {isStreaming && (
                  <span
                    className="inline-block w-1.5 h-5 ml-1 align-middle animate-pulse"
                    style={{ background: "var(--gold-400)" }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Two-column header layout ────────────────────────────── */}
      {numbers.mode !== 'couple' && numbers.mode !== 'naming' && (
        <div className="flex flex-col lg:flex-row gap-6 items-start">

          {/* LEFT — Personal profile */}
          <div className="flex-1 flex flex-col gap-4 min-w-0">
            {/* Section label */}
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-widest font-semibold whitespace-nowrap" style={{ color: "var(--mystic-400)" }}>
                ✦ Hồ Sơ Cá Nhân
              </span>
              <div className="flex-1 h-px" style={{ background: "rgba(139,92,246,0.2)" }} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PERSONAL_CARDS.map((def) => {
                const num = numbers[def.key as keyof NumerologyNumbers];
                if (num === undefined || num === null) return null;
                const meanings = NUMEROLOGY_MEANINGS[num as number];
                if (!meanings) return null;
                return (
                  <NumerologyResultCard
                    key={def.key}
                    label={def.label}
                    number={num as number}
                    meanings={meanings}
                    prefix={def.prefix}
                    positivesLabel={def.positivesLabel}
                    negativesLabel={def.negativesLabel}
                    contextNote={def.contextNote}
                  />
                );
              })}
            </div>
          </div>

          {/* RIGHT — World year context */}
          <div className="w-full lg:w-80 flex flex-col gap-4 shrink-0">
            {/* Section label */}
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-widest font-semibold whitespace-nowrap" style={{ color: "var(--gold-500)" }}>
                🌍 Năm Thế Giới {currentYear}
              </span>
              <div className="flex-1 h-px" style={{ background: "rgba(212,168,83,0.25)" }} />
            </div>

            {/* World year card — gold accent */}
            {worldMeaning && (
              <div
                className="relative rounded-2xl p-5 flex flex-col gap-3"
                style={{
                  background: "linear-gradient(135deg, rgba(212,168,83,0.08) 0%, rgba(18,19,46,0.7) 100%)",
                  border: "1px solid rgba(212,168,83,0.3)",
                  backdropFilter: "blur(12px)",
                  boxShadow: "0 4px 32px rgba(212,168,83,0.08)",
                }}
              >
                {/* Number badge */}
                <div className="flex flex-col items-center gap-1 mb-1">
                  <span
                    className="font-serif text-5xl font-bold leading-none"
                    style={{
                      color: "var(--gold-400)",
                      textShadow: "0 0 24px rgba(212,168,83,0.6)",
                    }}
                  >
                    {worldNum}
                  </span>
                  <span className="text-xs font-medium tracking-widest uppercase" style={{ color: "var(--star-200)" }}>
                    Năm Thế Giới
                  </span>
                  <span className="text-[11px] italic text-center mt-0.5" style={{ color: "var(--star-100)" }}>
                    {worldMeaning.theme}
                  </span>
                </div>

                <div className="border-t" style={{ borderColor: "rgba(212,168,83,0.2)" }} />

                {/* Global trends */}
                <div className="flex flex-col gap-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "rgba(212,168,83,0.85)" }}>
                    Xu hướng toàn cầu
                  </p>
                  <ul className="flex flex-col gap-1">
                    {worldMeaning.globalTrends.map((item, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-[11px] leading-tight" style={{ color: "var(--star-200)" }}>
                        <span className="mt-[2px] shrink-0" style={{ color: "rgba(212,168,83,0.7)" }}>✦</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Global risks */}
                <div className="flex flex-col gap-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "rgba(248,113,113,0.75)" }}>
                    Nguy cơ tiềm ẩn
                  </p>
                  <ul className="flex flex-col gap-1">
                    {worldMeaning.globalRisks.map((item, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-[11px] leading-tight" style={{ color: "var(--star-200)" }}>
                        <span className="mt-[2px] shrink-0" style={{ color: "rgba(248,113,113,0.6)" }}>✦</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Global advice */}
                <div
                  className="rounded-xl px-3 py-2.5 text-[11px] leading-relaxed italic"
                  style={{
                    background: "rgba(212,168,83,0.06)",
                    border: "1px solid rgba(212,168,83,0.15)",
                    color: "var(--star-200)",
                  }}
                >
                  <span style={{ color: "rgba(212,168,83,0.8)" }}>💡 </span>
                  {worldMeaning.advice}
                </div>

                {/* Personal × World comparison badge */}
                <div
                  className="rounded-xl px-3 py-2 text-[11px] leading-snug text-center"
                  style={{
                    background: "rgba(139,92,246,0.1)",
                    border: "1px solid rgba(139,92,246,0.2)",
                    color: "var(--star-200)",
                  }}
                >
                  Năm Cá Nhân của bạn:{" "}
                  <span className="font-bold" style={{ color: "var(--mystic-400)" }}>
                    {numbers.personalYearNumber}
                  </span>
                  {" "}&nbsp;×&nbsp;{" "}
                  Năm Thế Giới:{" "}
                  <span className="font-bold" style={{ color: "var(--gold-400)" }}>
                    {worldNum}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
