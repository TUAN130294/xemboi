'use client';

import { motion } from 'framer-motion';
import type { TuViChart } from '@/types/tuvi';
import { TuViPalaceCell } from './tuvi-palace-cell';
import { HOUR_LABELS } from '@/lib/tuvi/tuvi-palace-labels';

interface TuViChartGridProps {
  chart: TuViChart;
  dateOfBirth: string;
  hourIndex: number;
  gender: 'male' | 'female';
}

const GRID_MAP: (number | null)[] = [
  6, 7, 8, 9,    // row 0: 申 酉 戌 亥
  5, null, null, 10,   // row 1: 未 [center] 子
  4, null, null, 11,   // row 2: 午 [center] 丑
  0, 1, 2, 3,    // row 3: 寅 卯 辰 巳
];

export function TuViChartGrid({ chart, dateOfBirth, hourIndex, gender }: TuViChartGridProps) {
  const hourLabel = HOUR_LABELS[hourIndex]?.label ?? String(hourIndex);
  const genderVi = gender === 'male' ? 'Nam Mạng' : 'Nữ Mạng';

  return (
    <div className="w-full overflow-x-auto pb-4">
      <div
        className="grid gap-2 p-2 relative rounded-2xl"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(130px, 1fr))',
          gridTemplateRows: 'repeat(4, auto)',
          minWidth: '550px',
          background: 'rgba(10,11,26,0.3)',
          border: '1px solid rgba(139,92,246,0.1)',
        }}
      >
        {GRID_MAP.map((palaceIdx, slot) => {
          const row = Math.floor(slot / 4);
          const col = slot % 4;

          // Center panel spans rows 1-2, cols 1-2
          if (palaceIdx === null) {
            // Only render once at slot (1,1) = index 5
            if (row === 1 && col === 1) {
              return (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8, delay: 0.5 }}
                  key="center"
                  className="flex flex-col items-center justify-center gap-3 p-4 rounded-xl text-center relative overflow-hidden group"
                  style={{
                    gridRow: '2 / 4',
                    gridColumn: '2 / 4',
                    background: 'linear-gradient(135deg, rgba(18,19,46,0.8), rgba(10,11,26,0.9))',
                    border: '1px solid rgba(212,168,83,0.3)',
                    backdropFilter: 'blur(12px)',
                    boxShadow: 'inset 0 0 40px rgba(212,168,83,0.05)'
                  }}
                >
                  <div className="absolute inset-0 bg-gold-400/5 rotate-45 pointer-events-none" />

                  <span
                    className="text-3xl font-serif font-bold tracking-widest uppercase relative z-10"
                    style={{ color: 'var(--gold-400)', textShadow: "0 2px 10px rgba(212,168,83,0.4)" }}
                  >
                    Tử Vi Đài
                  </span>

                  <div className="flex items-center gap-3 relative z-10">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-400/50" />
                    <div className="text-[15px] font-medium tracking-wide" style={{ color: 'var(--star-100)' }}>
                      <p className="mb-1 text-center">{dateOfBirth}</p>
                      <p>Giờ {hourLabel} <span className="opacity-50 mx-1">·</span> {genderVi}</p>
                    </div>
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-400/50" />
                  </div>

                  <div
                    className="text-sm px-5 py-2 rounded-full font-bold uppercase tracking-widest relative z-10"
                    style={{
                      background: 'rgba(212,175,55,0.15)',
                      border: '1px solid rgba(212,175,55,0.4)',
                      color: 'var(--gold-400)',
                      boxShadow: '0 2px 10px rgba(212,168,83,0.2)'
                    }}
                  >
                    {chart.napAm || chart.fiveElements}
                  </div>

                  {chart.napAm && chart.fiveElements && (
                    <div className="text-xs mt-1 relative z-10 tracking-wider font-medium" style={{ color: 'var(--mystic-400)', opacity: 0.8 }}>
                      {chart.fiveElements}
                    </div>
                  )}

                  <div className="text-[15px] flex gap-4 mt-2 mb-2 relative z-10 font-medium" style={{ color: 'var(--star-200)' }}>
                    {chart.soulPalaceName && <p>MỘT ĐỜI: <span style={{ color: 'var(--gold-400)' }}>{chart.soulPalaceName}</span></p>}
                    {chart.bodyPalaceName && <p>HẬU VẬN: <span style={{ color: '#38bdf8' }}>{chart.bodyPalaceName}</span></p>}
                  </div>
                </motion.div>
              );
            }
            return null;
          }

          const palace = chart.palaces[palaceIdx];
          if (!palace) return null;

          return (
            <div key={palaceIdx} style={{ gridRow: `${row + 1}`, gridColumn: `${col + 1}` }}>
              <TuViPalaceCell palace={palace} index={slot} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
