"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth-store';

/** Journal entry with reading context from API */
interface JournalEntry {
  id: string;
  reading_id: string;
  note: string | null;
  mood: string | null;
  created_at: string;
  question: string | null;
  spread_type: string | null;
}

/** Mood emoji map */
const MOOD_EMOJI: Record<string, string> = {
  happy: '😊',
  peaceful: '😌',
  thoughtful: '🤔',
  anxious: '😟',
  sad: '😢',
};

function formatDateVi(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/** Journal list page — all entries with reading context */
export default function JournalPage() {
  const { session } = useAuthStore();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!session?.access_token) return;
    fetch('/api/journal', {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then((r) => r.json())
      .then((data) => setEntries(data.entries ?? []))
      .finally(() => setIsLoading(false));
  }, [session?.access_token]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-cosmic-900 flex items-center justify-center">
        <span className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-cosmic-900 px-4 py-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-serif text-star-100 mb-1">Nhật ký tarot</h1>
        <p className="text-star-200/50 text-sm">Những suy ngẫm của bạn sau mỗi lần trải bài</p>
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-16 text-star-200/50">
          <p className="text-4xl mb-3">📖</p>
          <p>Chưa có ghi chú nào. Hãy ghi lại suy nghĩ sau lần trải bài tiếp theo!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <Link
              key={entry.id}
              href={`/journal/${entry.reading_id}`}
              className="block glass rounded-xl p-4 hover:border-mystic-400/40 transition-all"
            >
              <div className="flex items-start gap-3">
                {/* Mood emoji */}
                <span className="text-2xl flex-shrink-0 mt-0.5">
                  {entry.mood ? (MOOD_EMOJI[entry.mood] ?? '📝') : '📝'}
                </span>

                <div className="flex-1 min-w-0">
                  {/* Question from linked reading */}
                  {entry.question && (
                    <p className="text-star-200/60 text-xs mb-1 truncate">
                      ❓ {entry.question}
                    </p>
                  )}
                  {/* Note preview */}
                  <p className="text-star-100 text-sm line-clamp-2">
                    {entry.note ?? 'Chưa có ghi chú...'}
                  </p>
                </div>

                {/* Date */}
                <span className="text-xs text-star-200/40 flex-shrink-0 mt-0.5">
                  {formatDateVi(entry.created_at)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
