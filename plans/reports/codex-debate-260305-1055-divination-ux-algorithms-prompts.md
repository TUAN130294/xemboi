# Codex Debate: UX, Thuật toán bói, Prompt AI & Enrichment

**Date:** 2026-03-05 | **Status:** Consensus | **Confidence:** Medium-High

---

## P0 — BUG PHẢI SỬA

### 1. Karmic Debt detection sai (Numerology)
- **Vấn đề:** `lifePathRaw` tính từ component đã reduced (day+month+year riêng), không phải full digit sum
- **Đúng:** Nối tất cả digits DD+MM+YYYY → sum → check 13/14/16/19 TRƯỚC KHI reduce
- **File:** `src/lib/numerology/pythagorean-calculator.ts:33-38`

### 2. Gender mapping bug (Numerology Naming)
- **Vấn đề:** UI gửi `Nam/Nữ`, prompt expects `male/female` → `Nam` thành "Bé Gái"
- **File:** `numerology-input-form.tsx:19,74` ↔ `numerology-naming-prompt.ts:7`

### 3. Minor stars bị cắt ở data layer
- **Vấn đề:** Cap 4 minor stars ở `tuvi-chart-generator.ts:31` → AI prompt mất data
- **Fix:** Cap chỉ ở UI rendering, giữ full data cho AI prompt

### 4. iztro API deprecated
- **Confirmed:** `astrolabeBySolarDate` deprecated từ v2.0.5 → chuyển sang `bySolar`
- **Hour index:** iztro dùng 0-12 (0=early Tý, 12=late Tý), app hiện chỉ cho 0-11

### 5. `maxOutputTokens` chưa set
- **Risk:** Prompt yêu cầu 8K-15K words nhưng không giới hạn output → output có thể bị cắt
- **Fix:** Set explicit `maxOutputTokens` trong Gemini config

---

## P1 — CẢI THIỆN QUAN TRỌNG

### Tarot — Card Interaction Patterns (thêm vào prompt)
1. **Element balance/conflict:** Fire-Air synergy, Fire-Water tension
2. **Suit distribution:** dominance/absence Wands/Cups/Swords/Pentacles
3. **Numeric resonance:** số trùng lặp giữa các lá
4. **Major vs Minor Arcana weight:** fate pressure vs day-to-day agency
5. **Court role dynamics:** mentor, challenger, ally archetypes
6. **Directional flow:** obstacle → advice → outcome coherence
7. **Reversal interaction:** blocked energy vs internalized (không chỉ "negative")

### Yes/No Spread Enhancement
- Chuyển từ binary (yes/no) → 5-state: `Không / Nghiêng Không / Chưa rõ / Nghiêng Có / Có`
- Thêm confidence score + rationale trong AI interpretation

### Numerology — Missing Features
- **Inclusion Table:** Grid hiển thị tần suất mỗi số 1-9 trong tên → reveal personality intensity
- **Planes of Expression:** Mental/Physical/Emotional/Intuitive breakdown
- **Letter intensity counts** per number

### Vietnamese Y Vowel
- Standard Pythagorean: Y = consonant (giữ nguyên)
- Thêm note UI giải thích cho names like "Vy", "My", "Duy"
- Không cần toggle — consistent with international standard

---

## P2 — NICE TO HAVE

### TuVi School Verification
- `iztro` default algorithm KHÔNG xác nhận rõ là Nam phái hay Bắc phái
- `iztro v2.5.0` thêm Zhongzhou sect (`algorithm: 'zhongzhou'`)
- **Recommendation:** Validate bằng benchmark charts từ các thầy Tử Vi VN uy tín
- Support cả solar + lunar input (iztro hỗ trợ sẵn)

### Prompt Architecture
- **KHÔNG chuyển sang staged generation** — single-shot streaming tốt hơn cho UX
- Thêm structure rõ hơn trong prompt (section contracts, mandatory interaction blocks)
- Optional: second pass chỉ khi first pass fail quality check

### UX Improvements
- Daily/Weekly cosmic brief (tăng retention)
- Post-reading ritual CTA: journal prompt, action checklist, follow-up reminder
- Timeline replay: past-present-future cycle view
- TuVi: tam phương/tứ chính matrix visualization

### Celtic Cross Labels
- "Vương miện" → có thể đổi thành "Mục tiêu/Ý thức" cho dễ hiểu hơn

---

## ĐỒNG THUẬN

| Topic | Claude | Codex | Result |
|-------|--------|-------|--------|
| Custom SM vs XState | Custom | Custom | Agree |
| lifePathRaw bug | Bug | Bug | **Fix ngay** |
| Gender mapping | Bug | Bug | **Fix ngay** |
| Minor stars cap | Fix at UI | Fix at UI | **Fix ngay** |
| Staged generation | No | No (fallback only) | Agree |
| Y vowel | Keep consonant | Contextual toggle | **Keep consonant + note** |
| Card interactions | Add to prompt | Add to prompt | Agree |
| iztro school | Verify | Verify | Agree |
| Birth time certainty | Over-engineered | Add slider | **Skip for now** |
| Yes/No enhancement | Enhance prompt | 3-state + confidence | **5-state + confidence** |

---

## CÂU HỎI MỞ
1. Target Tử Vi lineage nào? (Nam phái/Bắc phái)
2. Một giọng "huyền bí" hay dual mode (Huyền bí vs Thực dụng)?
3. Mục tiêu "single long report" hay "modular chapters over time"?
4. Hiển thị formulas/rules cho transparency hay giấu cho mystique?
