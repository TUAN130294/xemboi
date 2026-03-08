# Codex Debate: State Machine Architecture

**Date:** 2026-03-05 | **Status:** Consensus Reached | **Confidence:** High

## Đồng thuận (Claude + Codex)
1. **Custom SM là lựa chọn đúng** — XState quá nặng cho flow tuyến tính 4-9 phase; bundle size quan trọng trên CF Workers
2. **`setPhase()` nên bị loại bỏ dần** — làm yếu tính bảo đảm; giữ lại trong giai đoạn migration, xoá sau
3. **State `shuffling` là dead code** — cần dọn dẹp
4. **Giá trị return của `send()` cần được xử lý** — caller nên phản hồi khi nhận `false` để hiện UX lỗi
5. **Guards nên bảo vệ bất biến của machine, không lặp lại validation UI**

## Đạt đồng thuận (sau tranh luận)
1. **Giữ `patch/action` trong types** nhưng coi là "ngoại lệ" — phase transition là chính, chi phí code thấp
2. **Thêm guards tối thiểu cho numerology/tuvi** — cụ thể `readingId !== null` ở transition cần nó
3. **`canTransition()` là API hướng tới tương lai** — hữu ích để disable nút UI
4. **Không throw khi transition không hợp lệ** — boolean return + dev console.warn thân thiện React
5. **Giá trị chính là "documentation as code"** — machine def = readable flow spec

## Bất đồng còn lại (nhỏ)
- Codex muốn production telemetry cho invalid transitions; Claude cho rằng ưu tiên thấp (client-side flows)

## Action Items
- [ ] Xoá state `shuffling` khỏi reading-machine
- [ ] Thêm guard `readingId !== null` cho numerology/tuvi ở transition cần nó
- [ ] Xử lý return value `send()` ở caller sites (hiện UX lỗi khi false)
- [ ] Sunset `setPhase()` sau migration window
- [ ] Ghi comment rõ patch/action là "exception-only"
