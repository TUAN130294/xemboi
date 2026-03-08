"use client";

import { useState, useCallback, useEffect } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { HistoryTimeline } from '@/components/history/history-timeline';
import { HistoryFilters } from '@/components/history/history-filters';
import { UpgradeModal } from '@/components/premium/upgrade-modal';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';
import type { Reading, SpreadType } from '@/types/reading';

const PAGE_SIZE = 20;

/** History page — paginated reading timeline with free-tier blur gate */
export default function HistoryPage() {
  const { session, isPremium } = useAuthStore();
  const [readings, setReadings] = useState<Reading[]>([]);
  const [spreadFilter, setSpreadFilter] = useState<SpreadType | 'all'>('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);

  const hasMore = readings.length < total;

  const fetchReadings = useCallback(
    async (nextPage: number, reset = false) => {
      if (!session?.access_token || isLoading) return;
      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(nextPage),
          limit: String(PAGE_SIZE),
          ...(spreadFilter !== 'all' ? { spread_type: spreadFilter } : {}),
        });
        const res = await fetch(`/api/readings?${params}`, {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        setReadings((prev) => (reset ? data.readings : [...prev, ...data.readings]));
        setTotal(data.total);
        setPage(nextPage);
      } finally {
        setIsLoading(false);
      }
    },
    [session?.access_token, spreadFilter, isLoading]
  );

  // Reset on filter change
  useEffect(() => {
    setReadings([]);
    setPage(1);
    fetchReadings(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spreadFilter, session?.access_token]);

  const loadMore = useCallback(() => {
    if (hasMore && !isLoading) fetchReadings(page + 1);
  }, [hasMore, isLoading, fetchReadings, page]);

  const sentinelRef = useInfiniteScroll(loadMore);

  return (
    <main className="min-h-screen bg-cosmic-900 px-4 py-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-serif text-star-100 mb-1">Lịch sử trải bài</h1>
        <p className="text-star-200/50 text-sm">
          {isPremium ? 'Toàn bộ lịch sử của bạn' : 'Hiển thị 7 ngày gần nhất (Miễn phí)'}
        </p>
        {!isPremium && (
          <button
            onClick={() => setShowUpgrade(true)}
            className="mt-2 text-xs text-gold-400 hover:text-gold-300 transition-colors underline underline-offset-2"
          >
            Nâng cấp để xem toàn bộ lịch sử →
          </button>
        )}
      </div>

      {/* Filters */}
      <HistoryFilters selected={spreadFilter} onChange={setSpreadFilter} />

      {/* Timeline */}
      <HistoryTimeline readings={readings} isPremium={isPremium} />

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} className="h-4" />

      {/* Loading indicator */}
      {isLoading && (
        <div className="flex justify-center py-6">
          <span className="w-6 h-6 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* End of list */}
      {!hasMore && readings.length > 0 && !isLoading && (
        <p className="text-center text-star-200/30 text-xs py-4">Đã hiển thị tất cả</p>
      )}

      {showUpgrade && <UpgradeModal onClose={() => setShowUpgrade(false)} />}
    </main>
  );
}
