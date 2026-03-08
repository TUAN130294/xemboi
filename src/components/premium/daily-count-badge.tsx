"use client";

const DAILY_LIMIT = 3;

interface DailyCountBadgeProps {
  /** Number of reads used today */
  usedToday: number;
}

/** Shows remaining daily reads with a progress ring indicator */
export function DailyCountBadge({ usedToday }: DailyCountBadgeProps) {
  const remaining = Math.max(0, DAILY_LIMIT - usedToday);
  const isEmpty = remaining === 0;

  // SVG ring dimensions
  const size = 28;
  const strokeWidth = 3;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (remaining / DAILY_LIMIT) * circumference;

  return (
    <div className="flex items-center gap-2">
      {/* Progress ring */}
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(139,92,246,0.2)"
            strokeWidth={strokeWidth}
          />
          {/* Progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={isEmpty ? '#ef4444' : '#d4a853'}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        </svg>
        <span className={`absolute text-[9px] font-bold ${isEmpty ? 'text-red-400' : 'text-gold-400'}`}>
          {remaining}
        </span>
      </div>

      {/* Label */}
      <span className={`text-xs font-medium ${isEmpty ? 'text-red-400' : 'text-gold-400'}`}>
        Còn {remaining}/{DAILY_LIMIT} lượt
      </span>
    </div>
  );
}
