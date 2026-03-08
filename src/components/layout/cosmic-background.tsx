"use client";

/**
 * CSS-only star particles with 3 parallax layers.
 * Uses pseudo-element-style divs with radial-gradient dots.
 * GPU-accelerated via will-change: transform.
 */
export function CosmicBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden pointer-events-none z-0"
    >
      {/* Layer 1 — slow, large stars */}
      <div className="cosmic-stars-layer-1" />
      {/* Layer 2 — medium speed, medium stars */}
      <div className="cosmic-stars-layer-2" />
      {/* Layer 3 — fast, small stars */}
      <div className="cosmic-stars-layer-3" />
      {/* Deep space gradient backdrop */}
      <div className="absolute inset-0 bg-gradient-to-b from-cosmic-900 via-cosmic-800/80 to-cosmic-900" />
    </div>
  );
}
