'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { HOUR_LABELS } from '@/lib/tuvi/tuvi-palace-labels';
import { useTuViStore } from '@/stores/tuvi-store';

/** Input form for Tử Vi birth data — incorporates dynamic mystical styling */
export function TuViInputForm() {
  const { send, setReadingId, setInput, setChartData } = useTuViStore();

  const [dateOfBirth, setDateOfBirth] = useState('');
  const [hourIndex, setHourIndex] = useState(0);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [tuviMode, setTuviMode] = useState<'lifetime' | 'yearly'>('lifetime');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isFocused, setIsFocused] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!dateOfBirth) {
      setError('Cần có thời khắc giáng sinh để thấu thị cõi lòng.');
      return;
    }
    setError('');
    setLoading(true);
    send("SUBMIT_INPUT");

    try {
      // Generate chart client-side with dynamic import to prevent SSR issues
      const { generateTuViChart } = await import('@/lib/tuvi/tuvi-chart-generator');
      const chart = generateTuViChart(dateOfBirth, hourIndex, gender);
      setInput(dateOfBirth, hourIndex, gender, tuviMode);
      setChartData(chart);

      // Persist to D1
      const res = await fetch('/api/tu-vi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date_of_birth: dateOfBirth,
          birth_hour_index: hourIndex,
          gender,
          chart_data: chart,
        }),
      });

      if (!res.ok) {
        const { error: apiErr } = await res.json();
        throw new Error(apiErr ?? 'Nhiễu loạn thời không, không thể lưu lá số');
      }

      const { id } = await res.json();
      setReadingId(id);

      // Add minimum delay for dramatic generating effect
      await new Promise(r => setTimeout(r, 1500));

      send("CHART_READY");
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sự cố kết nối vạn vật. Vui lòng thử lại.');
      send("API_ERROR");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    'w-full rounded-2xl px-5 py-4 text-[15px] outline-none transition-all duration-300';

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full mx-auto relative z-10">

      <div className="absolute inset-0 bg-mystic-500/5 blur-[100px] pointer-events-none rounded-full" />

      <h2 className="text-center font-serif text-2xl" style={{ color: "var(--gold-400)" }}>Trích Lục Tinh Tú</h2>
      <p className="text-center text-sm mb-2" style={{ color: "var(--star-200)", opacity: 0.7 }}>Cung cấp thông tin để thiết lập Tinh Bàn cá nhân</p>

      {/* Date of birth */}
      <motion.div
        className="flex flex-col gap-2 relative group"
        whileTap={{ scale: 0.99 }}
      >
        <label className="text-sm font-semibold tracking-wide uppercase px-1" style={{ color: 'var(--star-200)' }}>
          Ngày sinh (Dương lịch)
        </label>
        <div className="relative">
          <div className={`absolute -inset-0.5 rounded-2xl blur-md transition-all duration-500 opacity-0 group-hover:opacity-100 pointer-events-none ${isFocused === 'date' ? 'opacity-100' : ''}`}
            style={{ background: "linear-gradient(to right, rgba(212,168,83,0.3), rgba(139,92,246,0.3))" }} />
          <input
            type="date"
            className={`${inputClass} relative z-10`}
            style={{
              background: 'rgba(18,19,46,0.8)',
              border: `1px solid ${isFocused === 'date' ? 'rgba(212,168,83,0.5)' : 'rgba(139,92,246,0.2)'}`,
              color: '#e8e9f0',
              colorScheme: 'dark',
              boxShadow: "inset 0 2px 10px rgba(0,0,0,0.3)"
            }}
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            onFocus={() => setIsFocused('date')}
            onBlur={() => setIsFocused('')}
            required
            aria-label="Ngày sinh dương lịch"
          />
        </div>
      </motion.div>

      {/* Birth hour */}
      <motion.div
        className="flex flex-col gap-2 relative group"
        whileTap={{ scale: 0.99 }}
      >
        <label className="text-sm font-semibold tracking-wide uppercase px-1" style={{ color: 'var(--star-200)' }}>
          Giờ sinh (Âm lịch)
        </label>
        <div className="relative">
          <div className={`absolute -inset-0.5 rounded-2xl blur-md transition-all duration-500 opacity-0 group-hover:opacity-100 pointer-events-none ${isFocused === 'hour' ? 'opacity-100' : ''}`}
            style={{ background: "linear-gradient(to right, rgba(212,168,83,0.3), rgba(139,92,246,0.3))" }} />
          <select
            className={`${inputClass} relative z-10 appearance-none`}
            style={{
              background: 'rgba(18,19,46,0.8)',
              border: `1px solid ${isFocused === 'hour' ? 'rgba(212,168,83,0.5)' : 'rgba(139,92,246,0.2)'}`,
              color: 'var(--star-100)',
              boxShadow: "inset 0 2px 10px rgba(0,0,0,0.3)"
            }}
            value={hourIndex}
            onChange={(e) => setHourIndex(Number(e.target.value))}
            onFocus={() => setIsFocused('hour')}
            onBlur={() => setIsFocused('')}
          >
            {HOUR_LABELS.map((h, i) => (
              <option key={i} value={i} style={{ background: '#12132e', color: 'var(--star-100)' }}>
                Giờ {h.label} ({h.range})
              </option>
            ))}
          </select>
          <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none z-20" style={{ color: "var(--mystic-400)" }}>
            ▼
          </div>
        </div>
      </motion.div>

      {/* Gender toggle */}
      <div className="flex flex-col gap-2 relative">
        <label className="text-sm font-semibold tracking-wide uppercase px-1" style={{ color: 'var(--star-200)' }}>
          Giới tính
        </label>
        <div className="flex gap-4">
          {(['male', 'female'] as const).map((g) => (
            <motion.button
              key={g}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setGender(g)}
              className="flex-1 py-4 rounded-2xl text-[15px] font-bold uppercase tracking-widest transition-all duration-300 relative overflow-hidden group"
              style={{
                background: gender === g ? 'linear-gradient(135deg, rgba(212,168,83,0.15), rgba(212,168,83,0.05))' : 'rgba(18,19,46,0.6)',
                border: `1px solid ${gender === g ? 'rgba(212,168,83,0.6)' : 'rgba(139,92,246,0.2)'}`,
                color: gender === g ? 'var(--gold-400)' : 'var(--star-200)',
                boxShadow: gender === g ? "0 4px 20px rgba(212,168,83,0.15), inset 0 2px 10px rgba(212,168,83,0.1)" : "none"
              }}
            >
              <div className="relative z-10 flex items-center justify-center gap-2">
                <span className="text-lg">{g === 'male' ? '乾' : '坤'}</span>
                <span>{g === 'male' ? 'Nam Mạng' : 'Nữ Mạng'}</span>
              </div>
              {gender === g && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gold-400/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Mode toggle */}
      <div className="flex flex-col gap-2 relative">
        <label className="text-sm font-semibold tracking-wide uppercase px-1" style={{ color: 'var(--star-200)' }}>
          Phạm vi xem
        </label>
        <div className="flex gap-4">
          {(['lifetime', 'yearly'] as const).map((m) => (
            <motion.button
              key={m}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setTuviMode(m)}
              className="flex-1 py-4 rounded-2xl text-[15px] font-bold uppercase tracking-widest transition-all duration-300 relative overflow-hidden group"
              style={{
                background: tuviMode === m ? 'linear-gradient(135deg, rgba(212,168,83,0.15), rgba(212,168,83,0.05))' : 'rgba(18,19,46,0.6)',
                border: `1px solid ${tuviMode === m ? 'rgba(212,168,83,0.6)' : 'rgba(139,92,246,0.2)'}`,
                color: tuviMode === m ? 'var(--gold-400)' : 'var(--star-200)',
                boxShadow: tuviMode === m ? "0 4px 20px rgba(212,168,83,0.15), inset 0 2px 10px rgba(212,168,83,0.1)" : "none"
              }}
            >
              <div className="relative z-10 flex items-center justify-center gap-2">
                <span>{m === 'lifetime' ? 'Trọn Đời' : 'Lưu Niên Năm'}</span>
              </div>
              {tuviMode === m && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gold-400/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {error && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-rose-400 bg-rose-400/10 px-4 py-3 rounded-lg border border-rose-400/20 text-center">
          {error}
        </motion.p>
      )}

      <motion.button
        type="submit"
        disabled={loading}
        whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(212,168,83,0.4)" }}
        whileTap={{ scale: 0.98 }}
        className="w-full mt-4 py-4 rounded-full text-lg font-serif font-bold tracking-widest uppercase transition-all duration-500 relative overflow-hidden group border-none"
        style={{
          background: "linear-gradient(135deg, var(--gold-600), var(--gold-400))",
          color: "var(--cosmic-900)",
          boxShadow: "0 4px 20px rgba(212,168,83,0.3)",
          opacity: loading ? 0.7 : 1
        }}
      >
        {!loading && (
          <div className="absolute inset-0 w-[200%] h-full opacity-30 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-1000 bg-gradient-to-r from-transparent via-white to-transparent" />
        )}
        <span className="relative z-10">{loading ? 'Đang Lập Lá Số...' : 'An Sao Lập Hướng'}</span>
      </motion.button>
    </form>
  );
}
