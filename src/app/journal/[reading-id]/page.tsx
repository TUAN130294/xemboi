"use client";

import { useState, useEffect, use } from 'react';
import { useAuthStore } from '@/stores/auth-store';
import { JournalEditor } from '@/components/journal/journal-editor';
import type { Reading } from '@/types/reading';
import type { MoodValue } from '@/components/journal/mood-selector';

/** Spread type Vietnamese labels */
const SPREAD_LABELS: Record<string, string> = {
  one_card: '1 Lá',
  three_card: '3 Lá',
  yes_no: 'Có/Không',
  celtic_cross: 'Celtic Cross',
};

interface JournalRow {
  note: string | null;
  mood: string | null;
}

interface PageProps {
  params: Promise<{ 'reading-id': string }>;
}

/** Journal editor page — reading summary + note textarea with autosave */
export default function JournalEditorPage({ params }: PageProps) {
  const { 'reading-id': readingId } = use(params);
  const { session } = useAuthStore();

  const [reading, setReading] = useState<Reading | null>(null);
  const [journal, setJournal] = useState<JournalRow | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!session?.access_token) return;

    const token = session.access_token;

    Promise.all([
      fetch(`/api/readings/${readingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => (r.ok ? r.json() : null)),
      fetch(`/api/journal?reading_id=${readingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([readingData, journalData]) => {
        setReading(readingData ?? null);
        setJournal(journalData?.entry ?? null);
      })
      .finally(() => setIsLoading(false));
  }, [readingId, session?.access_token]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-cosmic-900 flex items-center justify-center">
        <span className="w-8 h-8 border-2 border-gold-400 border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-cosmic-900 px-4 py-8 max-w-2xl mx-auto">
      {/* Reading summary */}
      {reading && (
        <div className="glass rounded-xl p-4 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs text-gold-400 font-semibold uppercase tracking-wide">
              {SPREAD_LABELS[reading.spread_type] ?? reading.spread_type}
            </span>
            <span className="text-star-200/30">·</span>
            <span className="text-xs text-star-200/50">
              {new Date(reading.created_at).toLocaleDateString('vi-VN')}
            </span>
          </div>
          <p className="text-star-100 text-sm font-medium mb-3">{reading.question}</p>
          <div className="flex flex-wrap gap-1.5">
            {reading.cards_drawn.map((card, i) => (
              <span
                key={i}
                className="text-xs px-2 py-0.5 rounded-full bg-cosmic-700/60
                  text-star-200/70 border border-mystic-500/20"
              >
                {card.position_label} {card.reversed ? '↩' : ''}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Journal editor */}
      <div className="glass rounded-xl p-5">
        <h2 className="text-lg font-serif text-star-100 mb-4">Ghi chú của bạn</h2>
        {session?.access_token ? (
          <JournalEditor
            readingId={readingId}
            initialNote={journal?.note ?? ''}
            initialMood={(journal?.mood as MoodValue) ?? null}
            token={session.access_token}
          />
        ) : (
          <p className="text-star-200/50 text-sm">Vui lòng đăng nhập để ghi chú.</p>
        )}
      </div>
    </main>
  );
}
