"use client";

import type { Reading } from '@/types/reading';
import { HistoryCard } from './history-card';

/** Group readings by date string (YYYY-MM-DD) */
function groupByDate(readings: Reading[]): Record<string, Reading[]> {
  return readings.reduce<Record<string, Reading[]>>((acc, reading) => {
    const date = reading.created_at.slice(0, 10);
    if (!acc[date]) acc[date] = [];
    acc[date].push(reading);
    return acc;
  }, {});
}

/** Format date string to Vietnamese display format */
function formatDateVi(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('vi-VN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/** Returns true if the reading is older than 7 days */
function isOlderThan7Days(dateStr: string): boolean {
  const readingDate = new Date(dateStr);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 7);
  return readingDate < cutoff;
}

interface HistoryTimelineProps {
  readings: Reading[];
  isPremium: boolean;
}

/** Timeline container — groups readings by date with Vietnamese headers */
export function HistoryTimeline({ readings, isPremium }: HistoryTimelineProps) {
  const grouped = groupByDate(readings);
  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  if (readings.length === 0) {
    return (
      <div className="text-center py-16 text-star-200/50">
        <p className="text-4xl mb-3">🔮</p>
        <p>Chưa có lần trải bài nào. Hãy bắt đầu hành trình của bạn!</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {sortedDates.map((date) => (
        <section key={date}>
          {/* Date header */}
          <div className="flex items-center gap-3 mb-3">
            <div className="h-px flex-1 bg-mystic-500/20" />
            <span className="text-xs text-gold-400/80 font-medium capitalize">
              {formatDateVi(date)}
            </span>
            <div className="h-px flex-1 bg-mystic-500/20" />
          </div>

          {/* Reading cards for this date */}
          <div className="space-y-3">
            {grouped[date].map((reading) => (
              <HistoryCard
                key={reading.id}
                reading={reading}
                isBlurred={!isPremium && isOlderThan7Days(reading.created_at)}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
