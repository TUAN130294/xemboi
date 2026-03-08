"use client";

/**
 * Subtle fog/smoke drift effect using overlapping gradient divs.
 * Absolute positioned, pointer-events none, purely decorative.
 */
export function FogEffect() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden pointer-events-none z-[1]"
    >
      {/* Fog layer 1 — slow drift left */}
      <div
        className="absolute inset-0 opacity-0 animate-fog-drift-1"
        style={{
          background:
            "radial-gradient(ellipse 80% 40% at 20% 60%, rgba(139,92,246,0.08) 0%, transparent 70%)",
          willChange: "opacity, transform",
        }}
      />
      {/* Fog layer 2 — medium drift right */}
      <div
        className="absolute inset-0 opacity-0 animate-fog-drift-2"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 75% 30%, rgba(167,139,250,0.06) 0%, transparent 70%)",
          willChange: "opacity, transform",
        }}
      />
      {/* Fog layer 3 — fast subtle center bloom */}
      <div
        className="absolute inset-0 opacity-0 animate-fog-drift-3"
        style={{
          background:
            "radial-gradient(ellipse 50% 30% at 50% 80%, rgba(212,168,83,0.05) 0%, transparent 70%)",
          willChange: "opacity, transform",
        }}
      />
    </div>
  );
}
