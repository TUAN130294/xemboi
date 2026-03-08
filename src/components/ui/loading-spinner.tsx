"use client";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: "w-6 h-6 border-2",
  md: "w-10 h-10 border-2",
  lg: "w-16 h-16 border-[3px]",
};

/** Animated cosmic spinner — rotating golden circle */
export function LoadingSpinner({ size = "md", className = "" }: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-label="Đang tải..."
      className={["flex items-center justify-center", className].join(" ")}
    >
      <div className="relative">
        {/* Outer ring — gold gradient */}
        <div
          className={[
            sizeMap[size],
            "rounded-full border-transparent border-t-gold-400 border-r-gold-500/60 animate-spin",
          ].join(" ")}
        />
        {/* Inner glow dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-gold-400 shadow-[0_0_6px_2px_var(--gold-400)] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
