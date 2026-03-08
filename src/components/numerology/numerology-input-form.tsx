"use client";

import { useState } from "react";
import { useNumerologyStore } from "@/stores/numerology-store";
import { useAuthStore } from "@/stores/auth-store";

/** Input form for numerology — posts to /api/numerology, then sets phase to 'interpreting'
 *  The parent page owns the SSE stream to avoid duplicate requests. */
export function NumerologyInputForm() {
  const { send, setInput, setReadingId, setNumbers } = useNumerologyStore();
  const [mode, setMode] = useState<"single" | "yearly" | "couple" | "naming">("single");
  const [fullName, setFullName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");

  const [partnerFullName, setPartnerFullName] = useState("");
  const [partnerDateOfBirth, setPartnerDateOfBirth] = useState("");

  const [babyLastName, setBabyLastName] = useState("");
  const [babyGender, setBabyGender] = useState<"Nam" | "Nữ">("Nam");

  const [error, setError] = useState<string | null>(null);

  const today = new Date().toISOString().split("T")[0];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (mode === "single" || mode === "couple" || mode === "yearly") {
      if (!fullName.trim() || !dateOfBirth) {
        setError("Vui lòng điền đầy đủ thông tin của bạn.");
        return;
      }
      if (mode === "couple" && (!partnerFullName.trim() || !partnerDateOfBirth)) {
        setError("Vui lòng điền đầy đủ thông tin của người ấy.");
        return;
      }
    }

    if (mode === "naming") {
      if (!babyLastName.trim() || !dateOfBirth) {
        setError("Vui lòng điền họ của bé và ngày dự sinh.");
        return;
      }
    }

    const session = useAuthStore.getState().session;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (session?.access_token) headers["Authorization"] = `Bearer ${session.access_token}`;

    send("SUBMIT_INPUT");
    if (mode === 'naming') {
      setInput(`Bé họ ${babyLastName.trim()}`, dateOfBirth);
    } else {
      setInput(fullName.trim(), dateOfBirth);
    }

    let res: Response;
    try {
      const payload: any = { mode, date_of_birth: dateOfBirth };

      if (mode === 'single' || mode === 'couple' || mode === 'yearly') {
        payload.full_name = fullName.trim();
      }

      if (mode === 'couple') {
        payload.partner_full_name = partnerFullName.trim();
        payload.partner_date_of_birth = partnerDateOfBirth;
      }

      if (mode === 'naming') {
        payload.full_name = `Bé họ ${babyLastName.trim()}`; // Dummy value for numerology parser
        payload.baby_last_name = babyLastName.trim();
        // Map Vietnamese UI labels to API-expected English values
        payload.baby_gender = babyGender === 'Nam' ? 'male' : 'female';
      }

      res = await fetch("/api/numerology", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
    } catch {
      setError("Lỗi kết nối. Vui lòng thử lại.");
      send("API_ERROR");
      return;
    }

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError((data as { error?: string }).error ?? "Đã có lỗi xảy ra.");
      send("API_ERROR");
      return;
    }

    const data = await res.json();
    setReadingId(data.id);
    setNumbers({
      mode: data.mode,
      lifePathNumber: data.life_path_number,
      destinyNumber: data.destiny_number,
      soulUrgeNumber: data.soul_urge_number,
      personalityNumber: data.personality_number,
      personalYearNumber: data.personal_year_number,
      worldYearNumber: data.world_year_number,
      // Advanced fields
      lifePathRaw: data.life_path_raw,
      destinyRaw: data.destiny_raw,
      maturityNumber: data.maturity_number,
      bridgeNumber: data.bridge_number,
      hiddenPassionNumber: data.hidden_passion_number,
      rationalThoughtNumber: data.rational_thought_number,
      karmicLessons: data.karmic_lessons ?? [],
      inclusionTable: data.inclusion_table ?? { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 },
      lifeCycle1: data.life_cycle_1,
      lifeCycle2: data.life_cycle_2,
      lifeCycle3: data.life_cycle_3,
      pinnacle1: data.pinnacle_1,
      pinnacle2: data.pinnacle_2,
      pinnacle3: data.pinnacle_3,
      pinnacle4: data.pinnacle_4,
      pinnacle1End: data.pinnacle_1_end,
      pinnacle2End: data.pinnacle_2_end,
      pinnacle3End: data.pinnacle_3_end,
      challenge1: data.challenge_1,
      challenge2: data.challenge_2,
      challenge3: data.challenge_3,
      challenge4: data.challenge_4,
    });

    // Set phase last — page's useEffect detects 'interpreting' and fires the SSE stream
    send("CALC_DONE");
  }

  return (
    <div className="w-full max-w-md mx-auto px-4">
      <div className="relative rounded-2xl border border-mystic-500/20 bg-cosmic-800/40 backdrop-blur-md shadow-xl shadow-cosmic-900/50 p-8">
        {/* Mode Toggle — 2x2 Grid */}
        <div className="grid grid-cols-2 gap-2 mb-6">
          <button
            type="button"
            onClick={() => setMode("single")}
            className={`px-3 py-2.5 text-xs font-bold font-serif uppercase tracking-widest rounded-xl transition-all ${mode === "single" ? 'bg-mystic-500/20 text-gold-400 border border-mystic-500/40 shadow-md shadow-mystic-500/10' : 'bg-cosmic-900/60 text-star-200 opacity-60 hover:opacity-100 border border-mystic-500/10'}`}
          >
            🌟 Trọn Đời
          </button>
          <button
            type="button"
            onClick={() => setMode("yearly")}
            className={`px-3 py-2.5 text-xs font-bold font-serif uppercase tracking-widest rounded-xl transition-all ${mode === "yearly" ? 'bg-mystic-500/20 text-emerald-400 border border-mystic-500/40 shadow-md shadow-mystic-500/10' : 'bg-cosmic-900/60 text-star-200 opacity-60 hover:opacity-100 border border-mystic-500/10'}`}
          >
            📅 Lưu Niên
          </button>
          <button
            type="button"
            onClick={() => setMode("couple")}
            className={`px-3 py-2.5 text-xs font-bold font-serif uppercase tracking-widest rounded-xl transition-all ${mode === "couple" ? 'bg-mystic-500/20 text-rose-400 border border-mystic-500/40 shadow-md shadow-mystic-500/10' : 'bg-cosmic-900/60 text-star-200 opacity-60 hover:opacity-100 border border-mystic-500/10'}`}
          >
            💕 Cặp Đôi
          </button>
          <button
            type="button"
            onClick={() => setMode("naming")}
            className={`px-3 py-2.5 text-xs font-bold font-serif uppercase tracking-widest rounded-xl transition-all ${mode === "naming" ? 'bg-mystic-500/20 text-cyan-400 border border-mystic-500/40 shadow-md shadow-mystic-500/10' : 'bg-cosmic-900/60 text-star-200 opacity-60 hover:opacity-100 border border-mystic-500/10'}`}
          >
            👶 Đặt Tên
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {(mode === "single" || mode === "couple" || mode === "yearly") && (
            <div className="flex flex-col gap-2">
              <label
                htmlFor="fullName"
                className="text-sm font-medium"
                style={{ color: "var(--star-200)" }}
              >
                Họ và tên đầy đủ của bạn
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Văn An"
                maxLength={100}
                className="rounded-xl border border-mystic-500/30 bg-cosmic-900/60 px-4 py-3 text-white placeholder-star-200/40 outline-none focus:border-gold-400/60 focus:ring-1 focus:ring-gold-400/30 transition-colors"
              />
            </div>
          )}

          {mode === "naming" && (
            <>
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="babyLastName"
                  className="text-sm font-medium text-cyan-200"
                >
                  Họ của bé (Tùy chọn ghi thêm tên đệm)
                </label>
                <input
                  id="babyLastName"
                  type="text"
                  value={babyLastName}
                  onChange={(e) => setBabyLastName(e.target.value)}
                  placeholder="Nguyễn..."
                  maxLength={100}
                  className="rounded-xl border border-cyan-500/30 bg-cosmic-900/60 px-4 py-3 text-white placeholder-star-200/40 outline-none focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30 transition-colors"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  className="text-sm font-medium text-cyan-200 mb-1"
                >
                  Giới tính dự kiến
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      checked={babyGender === 'Nam'}
                      onChange={() => setBabyGender('Nam')}
                      className="accent-cyan-400 w-4 h-4 cursor-pointer"
                    />
                    <span className="text-white text-sm">Nam</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      checked={babyGender === 'Nữ'}
                      onChange={() => setBabyGender('Nữ')}
                      className="accent-cyan-400 w-4 h-4 cursor-pointer"
                    />
                    <span className="text-white text-sm">Nữ</span>
                  </label>
                </div>
              </div>
            </>
          )}

          <div className="flex flex-col gap-2">
            <label
              htmlFor="dateOfBirth"
              className="text-sm font-medium"
              style={{ color: mode === 'naming' ? '#a5f3fc' : 'var(--star-200)' }}
            >
              {mode === 'naming' ? "Ngày dự sinh" : "Ngày sinh"}
            </label>
            <input
              id="dateOfBirth"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              max={mode === 'naming' ? undefined : today}
              className={`rounded-xl border bg-cosmic-900/60 px-4 py-3 text-white outline-none transition-colors ${mode === 'naming' ? 'border-cyan-500/30 focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/30' : 'border-mystic-500/30 focus:border-gold-400/60 focus:ring-1 focus:ring-gold-400/30'}`}
            />
          </div>

          {mode === "couple" && (
            <div className="pt-4 border-t border-rose-500/20 flex flex-col gap-6">
              <h3 className="font-serif text-rose-400 text-sm tracking-widest uppercase font-bold text-center">Thông tin người ấy</h3>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="partnerFullName"
                  className="text-sm font-medium"
                  style={{ color: "var(--star-200)" }}
                >
                  Họ và tên người ấy
                </label>
                <input
                  id="partnerFullName"
                  type="text"
                  value={partnerFullName}
                  onChange={(e) => setPartnerFullName(e.target.value)}
                  placeholder="Trần Thị Bích"
                  maxLength={100}
                  className="rounded-xl border border-mystic-500/30 bg-cosmic-900/60 px-4 py-3 text-white placeholder-star-200/40 outline-none focus:border-rose-400/60 focus:ring-1 focus:ring-rose-400/30 transition-colors"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="partnerDateOfBirth"
                  className="text-sm font-medium"
                  style={{ color: "var(--star-200)" }}
                >
                  Ngày sinh người ấy
                </label>
                <input
                  id="partnerDateOfBirth"
                  type="date"
                  value={partnerDateOfBirth}
                  onChange={(e) => setPartnerDateOfBirth(e.target.value)}
                  max={today}
                  className="rounded-xl border border-mystic-500/30 bg-cosmic-900/60 px-4 py-3 text-white outline-none focus:border-rose-400/60 focus:ring-1 focus:ring-rose-400/30 transition-colors"
                />
              </div>
            </div>
          )}

          {error && (
            <p className="text-sm text-rose-400 text-center">{error}</p>
          )}

          <button
            type="submit"
            className="mt-2 rounded-xl px-6 py-3 font-semibold text-cosmic-900 transition-opacity hover:opacity-90 active:opacity-75"
            style={{ background: mode === "couple" ? "var(--rose-400)" : mode === "naming" ? "#22d3ee" : "var(--gold-400)" }}
          >
            {mode === "couple" ? "Phân tích duyên phận" : mode === "naming" ? "Gợi ý tên hay cho bé" : "Tính số của tôi"}
          </button>
        </form>
      </div>
    </div >
  );
}
