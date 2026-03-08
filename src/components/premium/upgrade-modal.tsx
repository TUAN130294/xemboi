"use client";

/** Feature comparison row */
interface FeatureRow {
  label: string;
  free: string;
  premium: string;
}

const FEATURES: FeatureRow[] = [
  { label: 'Lượt trải bài', free: '3 lượt/ngày', premium: 'Không giới hạn' },
  { label: 'Kiểu trải bài', free: '1 Lá + 3 Lá', premium: 'Tất cả trải bài' },
  { label: 'Lịch sử', free: '7 ngày', premium: 'Toàn bộ lịch sử' },
  { label: 'Nhật ký', free: '—', premium: '✓ Nhật ký cá nhân' },
  { label: 'Giải nghĩa', free: 'Cơ bản', premium: 'Chi tiết chuyên sâu' },
];

interface UpgradeModalProps {
  onClose: () => void;
}

/** Glassmorphism modal showing Free vs Premium feature comparison */
export function UpgradeModal({ onClose }: UpgradeModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cosmic-900/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-strong rounded-2xl p-6 w-full max-w-md shadow-2xl shadow-mystic-500/20"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-semibold text-star-100">Nâng cấp Premium</h2>
            <p className="text-star-200/60 text-sm mt-0.5">Mở khóa toàn bộ trải nghiệm</p>
          </div>
          <button
            onClick={onClose}
            className="text-star-200/50 hover:text-star-100 transition-colors text-xl leading-none"
          >
            ✕
          </button>
        </div>

        {/* Feature comparison table */}
        <div className="rounded-xl overflow-hidden border border-mystic-500/20 mb-5">
          {/* Table head */}
          <div className="grid grid-cols-3 bg-cosmic-700/60 px-3 py-2 text-xs font-semibold">
            <span className="text-star-200/60">Tính năng</span>
            <span className="text-star-200/60 text-center">Miễn phí</span>
            <span className="text-gold-400 text-center">Premium ✨</span>
          </div>

          {/* Rows */}
          {FEATURES.map((row, i) => (
            <div
              key={i}
              className={`grid grid-cols-3 px-3 py-2.5 text-sm border-t border-mystic-500/10
                ${i % 2 === 0 ? 'bg-cosmic-800/40' : 'bg-transparent'}`}
            >
              <span className="text-star-200/80">{row.label}</span>
              <span className="text-star-200/50 text-center text-xs">{row.free}</span>
              <span className="text-gold-400 text-center text-xs font-medium">{row.premium}</span>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button
          className="w-full py-3 rounded-xl font-semibold text-cosmic-900
            bg-gradient-to-r from-gold-500 to-gold-400 hover:from-gold-400 hover:to-gold-300
            transition-all shadow-lg shadow-gold-500/20 text-base"
          onClick={() => alert('Tính năng thanh toán sẽ sớm ra mắt!')}
        >
          Nâng cấp Premium ✨
        </button>

        <p className="text-center text-xs text-star-200/40 mt-3">
          Thanh toán an toàn qua Stripe
        </p>
      </div>
    </div>
  );
}
