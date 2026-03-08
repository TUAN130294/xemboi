"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { MoodSelector, type MoodValue } from './mood-selector';

interface JournalEditorProps {
  readingId: string;
  initialNote?: string;
  initialMood?: MoodValue | null;
  token: string;
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

/** Journal note editor with 1s debounce autosave and mood selector */
export function JournalEditor({ readingId, initialNote = '', initialMood = null, token }: JournalEditorProps) {
  const [note, setNote] = useState(initialNote);
  const [mood, setMood] = useState<MoodValue | null>(initialMood);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Persist journal entry to API */
  const saveEntry = useCallback(
    async (noteText: string, moodValue: MoodValue | null) => {
      setSaveStatus('saving');
      try {
        const res = await fetch('/api/journal', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ reading_id: readingId, note: noteText, mood: moodValue }),
        });
        setSaveStatus(res.ok ? 'saved' : 'error');
      } catch {
        setSaveStatus('error');
      }
    },
    [readingId, token]
  );

  /** Debounce save on note change */
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => saveEntry(note, mood), 1000);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [note, mood, saveEntry]);

  const statusText: Record<SaveStatus, string> = {
    idle: '',
    saving: 'Đang lưu...',
    saved: 'Đã lưu ✓',
    error: 'Lỗi lưu',
  };

  return (
    <div className="space-y-4">
      {/* Mood selector */}
      <MoodSelector selected={mood} onChange={(m) => setMood(m)} />

      {/* Note textarea */}
      <div className="relative">
        <textarea
          value={note}
          onChange={(e) => { setNote(e.target.value); setSaveStatus('idle'); }}
          placeholder="Ghi chú suy nghĩ của bạn..."
          rows={8}
          className="w-full glass rounded-xl px-4 py-3 text-sm text-star-100
            placeholder:text-star-200/30 resize-none focus:outline-none
            focus:border-gold-400/50 border border-mystic-500/30 leading-relaxed"
        />

        {/* Save status indicator */}
        {saveStatus !== 'idle' && (
          <span
            className={`absolute bottom-3 right-3 text-xs ${
              saveStatus === 'saved'
                ? 'text-gold-400'
                : saveStatus === 'error'
                ? 'text-red-400'
                : 'text-star-200/50'
            }`}
          >
            {statusText[saveStatus]}
          </span>
        )}
      </div>
    </div>
  );
}
