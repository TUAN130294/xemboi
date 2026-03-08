"use client";

import { useState } from 'react';
import { UpgradeModal } from './upgrade-modal';

interface PremiumGateProps {
  isPremium: boolean;
  feature: string;
  children: React.ReactNode;
}

/** Wraps children with a lock overlay when user is not premium */
export function PremiumGate({ isPremium, feature, children }: PremiumGateProps) {
  const [showModal, setShowModal] = useState(false);

  if (isPremium) return <>{children}</>;

  return (
    <>
      <div className="relative">
        {/* Blurred children preview */}
        <div className="pointer-events-none select-none blur-sm opacity-40">
          {children}
        </div>

        {/* Lock overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3
          bg-cosmic-900/70 rounded-xl backdrop-blur-sm">
          <span className="text-3xl">🔒</span>
          <p className="text-star-200 text-sm text-center px-4">
            Nâng cấp Premium để mở{' '}
            <span className="text-gold-400 font-semibold">{feature}</span>
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-1 px-4 py-2 rounded-lg text-sm font-semibold
              bg-gradient-to-r from-gold-500 to-gold-400 text-cosmic-900
              hover:from-gold-400 hover:to-gold-300 transition-all shadow-lg shadow-gold-500/20"
          >
            Nâng cấp ngay
          </button>
        </div>
      </div>

      {showModal && <UpgradeModal onClose={() => setShowModal(false)} />}
    </>
  );
}
