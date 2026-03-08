"use client";

import { type HTMLAttributes, forwardRef } from "react";

interface CardContainerProps extends HTMLAttributes<HTMLDivElement> {
  /** Extra glow on hover */
  glowOnHover?: boolean;
}

/** Glassmorphism card with cosmic border and backdrop blur */
export const CardContainer = forwardRef<HTMLDivElement, CardContainerProps>(
  ({ glowOnHover = false, className = "", children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={[
          "relative rounded-2xl border border-mystic-500/20",
          "bg-cosmic-800/40 backdrop-blur-md",
          "shadow-xl shadow-cosmic-900/50",
          glowOnHover &&
            "transition-shadow duration-300 hover:shadow-mystic-500/20 hover:border-mystic-400/40",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        {children}
      </div>
    );
  }
);

CardContainer.displayName = "CardContainer";
