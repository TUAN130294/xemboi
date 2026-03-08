"use client";

interface CardBackProps {
  positionLabel: string;
}

/** Cosmic back face of a tarot card with star pattern and gold border */
export function CardBack({ positionLabel }: CardBackProps) {
  return (
    <div
      className="absolute inset-0 rounded-xl overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, var(--cosmic-800) 0%, var(--cosmic-700) 100%)',
        border: '2px solid var(--gold-500)',
        boxShadow: '0 0 12px rgba(201,149,46,0.4), inset 0 0 20px rgba(10,11,26,0.6)',
      }}
    >
      {/* Star pattern overlay */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: [
            'radial-gradient(1px 1px at 15% 20%, rgba(212,168,83,0.6) 0%, transparent 100%)',
            'radial-gradient(1px 1px at 40% 55%, rgba(245,243,255,0.5) 0%, transparent 100%)',
            'radial-gradient(1.5px 1.5px at 65% 15%, rgba(167,139,250,0.5) 0%, transparent 100%)',
            'radial-gradient(1px 1px at 80% 70%, rgba(245,243,255,0.4) 0%, transparent 100%)',
            'radial-gradient(1px 1px at 25% 80%, rgba(212,168,83,0.4) 0%, transparent 100%)',
            'radial-gradient(0.8px 0.8px at 55% 40%, rgba(245,243,255,0.6) 0%, transparent 100%)',
            'radial-gradient(0.8px 0.8px at 90% 30%, rgba(167,139,250,0.4) 0%, transparent 100%)',
            'radial-gradient(0.8px 0.8px at 10% 60%, rgba(245,243,255,0.3) 0%, transparent 100%)',
          ].join(', '),
        }}
      />

      {/* Center ornament */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center"
          style={{
            background: 'radial-gradient(circle, rgba(201,149,46,0.3) 0%, transparent 70%)',
            border: '1px solid rgba(212,168,83,0.5)',
          }}
        >
          <span style={{ color: 'var(--gold-400)', fontSize: '1.25rem' }}>✦</span>
        </div>
      </div>

      {/* Brand text */}
      <div className="absolute inset-x-0 top-3 flex justify-center">
        <span
          className="text-xs font-serif tracking-widest uppercase"
          style={{ color: 'var(--gold-400)', opacity: 0.7 }}
        >
          Tarot VN
        </span>
      </div>

      {/* Position label */}
      {positionLabel && (
        <div className="absolute inset-x-0 bottom-2 flex justify-center px-1">
          <span
            className="text-xs text-center leading-tight"
            style={{ color: 'var(--mystic-400)', opacity: 0.9 }}
          >
            {positionLabel}
          </span>
        </div>
      )}
    </div>
  );
}
