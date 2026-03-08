"use client";

import type { SpreadType } from '@/types/reading';

/** Spread type filter options with Vietnamese labels */
const SPREAD_OPTIONS: { value: SpreadType | 'all'; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'one_card', label: '1 Lá' },
  { value: 'three_card', label: '3 Lá' },
  { value: 'yes_no', label: 'Có/Không' },
  { value: 'celtic_cross', label: 'Celtic Cross' },
];

interface HistoryFiltersProps {
  selected: SpreadType | 'all';
  onChange: (value: SpreadType | 'all') => void;
}

/** Filter bar for history page — spread type dropdown */
export function HistoryFilters({ selected, onChange }: HistoryFiltersProps) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <span className="text-star-200/60 text-sm">Lọc theo:</span>
      <select
        value={selected}
        onChange={(e) => onChange(e.target.value as SpreadType | 'all')}
        className="glass rounded-lg px-3 py-2 text-sm text-star-100 bg-cosmic-800/60
          border border-mystic-500/30 focus:outline-none focus:border-gold-400/60
          cursor-pointer"
      >
        {SPREAD_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-cosmic-800 text-star-100">
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
