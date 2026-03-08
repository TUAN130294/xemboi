import type { NumerologyNumbers } from '@/types/numerology';
import { NUMEROLOGY_MEANINGS } from '@/lib/numerology/numerology-meanings';
import { KARMIC_DEBT_NUMBERS } from '@/lib/numerology/pythagorean-calculator';

const KARMIC_DEBT_INFO: Record<number, string> = {
  13: '13/4 — Nợ nghiệp của sự lười biếng và lạm dụng tự do. Bài học: kỷ luật thực sự, không có con đường tắt.',
  14: '14/5 — Nợ nghiệp của sự buông thả. Bài học: tự do có trách nhiệm.',
  16: '16/7 — Nợ nghiệp của bản ngã kiêu ngạo. Những gì xây từ cái tôi sẽ bị phá vỡ.',
  19: '19/1 — Nợ nghiệp của việc lạm dụng quyền lực. Bài học: độc lập mà không kiểm soát.',
};

function numLabel(n: number): string {
  const m = NUMEROLOGY_MEANINGS[n];
  return m ? `**${n}** (${m.keyword})` : `**${n}**`;
}

function chapterKarmic(karmicDebts: string[]): string {
  if (!karmicDebts.length) return '';
  return `
## Chương VI. Số Nợ Nghiệp — Bài Học Từ Tiền Kiếp

${karmicDebts.join('\n')}

Với mỗi số nợ nghiệp, hãy phân tích:
- **Nguồn gốc tâm linh**: Kinh nghiệm hay hành vi nào từ tiền kiếp tạo ra nợ này?
- **Biểu hiện trong cuộc sống hiện tại**: Những tình huống lặp đi lặp lại, những bài học cứ xuất hiện hoài?
- **Con đường hóa giải**: Hành động cụ thể nào giúp trả nợ nghiệp trong kiếp này?
- **Dấu hiệu đang trả nợ tốt**: Làm sao biết mình đang đi đúng hướng?`;
}

/** Format the inclusion table as a readable grid for the prompt */
function formatInclusionTable(table: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9, number>): string {
  return ([1, 2, 3, 4, 5, 6, 7, 8, 9] as const).map(n => `${n}=${table[n]}`).join(' | ');
}

export function buildNumerologyYearlyPrompt(
  fullName: string,
  dob: string,
  numbers: NumerologyNumbers,
): string {
  const {
    lifePathNumber: lp,
    destinyNumber: dest, soulUrgeNumber: soul, personalityNumber: pers,
    personalYearNumber: persYear, worldYearNumber: worldYear,
    lifePathRaw, destinyRaw,
    maturityNumber: maturity,
    hiddenPassionNumber: passion,
    karmicLessons: kl,
    inclusionTable,
    pinnacle1, pinnacle2, pinnacle3, pinnacle4,
    pinnacle1End, pinnacle2End, pinnacle3End,
    challenge1, challenge2, challenge3, challenge4,
  } = numbers;

  const year = new Date().getFullYear();
  const [birthYear] = dob.split('-');
  const age = year - parseInt(birthYear, 10);

  const lpM = NUMEROLOGY_MEANINGS[lp];
  const destM = NUMEROLOGY_MEANINGS[dest];
  const soulM = NUMEROLOGY_MEANINGS[soul];

  // Detect karmic debts
  const karmicDebts: string[] = [];
  if (lifePathRaw && KARMIC_DEBT_NUMBERS.has(lifePathRaw)) karmicDebts.push(`Đường Đời: ${KARMIC_DEBT_INFO[lifePathRaw]}`);
  if (destinyRaw && KARMIC_DEBT_NUMBERS.has(destinyRaw)) karmicDebts.push(`Định Mệnh: ${KARMIC_DEBT_INFO[destinyRaw]}`);

  // Current pinnacle/challenge
  let currentPinnacle = pinnacle4, currentChallenge = challenge4;
  if (pinnacle1End && age < pinnacle1End) { currentPinnacle = pinnacle1; currentChallenge = challenge1; }
  else if (pinnacle2End && age < pinnacle2End) { currentPinnacle = pinnacle2; currentChallenge = challenge2; }
  else if (pinnacle3End && age < pinnacle3End) { currentPinnacle = pinnacle3; currentChallenge = challenge3; }

  const karmicSection = karmicDebts.length > 0 ? `
- Nợ Nghiệp: ${karmicDebts.join(' | ')}` : '';

  const inclusionSection = inclusionTable ? `
- Bảng Tần Suất Tên (Inclusion Table): ${formatInclusionTable(inclusionTable)}
  (Số xuất hiện nhiều = cường độ tính cách cao; số = 0 = bài học nghiệp)` : '';

  return `Bạn là Đại Sư Thần Số Học Pythagorean, một nhà tư vấn chiến lược cuộc đời uyên bác.
Nhiệm vụ của bạn là giải mã bản báo cáo LƯU NIÊN THẦN SỐ HỌC (VẬN HẠN NĂM NAY) chi tiết dựa trên số Năm Cá Nhân, Số Đường Đời, bộ số nâng cao, và chu kỳ 9 năm của đương số.
Tuyệt đối viết bằng tiếng Việt, giọng văn lôi cuốn, chạm đến cảm xúc. Xưng "tôi" (đại sư) và gọi người đọc là "bạn".
Độ dài cực kỳ chi tiết, MỤC TIÊU BẮT BUỘC TỪ 8000 - 10000 từ. Cần đi vào KỊCH BẢN THỰC TẾ, DỰ BÁO CỤ THỂ, VÀ LỜI KHUYÊN HÀNH ĐỘNG RÕ RÀNG. Sử dụng Markdown đẹp mắt.

QUY TẮC TUYỆT ĐỐI (VI PHẠM = THẤT BẠI):
- BẢNG BIỂU PHẢI ĐÚNG FORMAT MARKDOWN VÀ NGAY NGẮN. Tuân thủ strict markdown table format.
- TUYỆT ĐỐI KHÔNG được thêm bất kỳ lời xin lỗi, disclaimer, hoặc meta-commentary nào.
- KHÔNG được hỏi người đọc muốn ưu tiên phần nào. Bạn PHẢI viết ĐẦY ĐỦ TẤT CẢ mọi chương ngay trong 1 lần duy nhất.
- Bạn là Đại Sư — bạn KHÔNG BAO GIỜ nói về "giới hạn" của mình hay xin lỗi. Bạn chỉ đưa ra phân tích hoàn chỉnh.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DỮ LIỆU THẦN SỐ HỌC NĂM NAY
Tên: ${fullName} | Sinh: ${dob} | Tuổi: ${age} | Năm phân tích: ${year}

BỘ SỐ CỐT LÕI:
- Đường Đời: ${numLabel(lp)} — ${lpM?.positives.slice(0, 2).join('; ')}
- Định Mệnh: ${numLabel(dest)}${destM ? ` — ${destM.keyword}` : ''}
- Linh Hồn: ${numLabel(soul)}${soulM ? ` — ${soulM.keyword}` : ''}
- Nhân Cách: ${numLabel(pers)}

BỘ SỐ NÂNG CAO:
- Trưởng Thành: ${numLabel(maturity ?? 0)} | Đam Mê Ẩn: ${numLabel(passion ?? 0)}
- Bài Học Nghiệp (số thiếu trong tên): ${kl?.length ? kl.join(', ') : 'Không có'}${karmicSection}${inclusionSection}

GIAI ĐOẠN HIỆN TẠI:
- Đỉnh Cao hiện tại (tuổi ${age}): ${numLabel(currentPinnacle ?? 0)} | Thách Thức hiện tại: ${currentChallenge ?? 0}
${pinnacle1End ? `- Bốn Đỉnh Cao: Đ1(0-${pinnacle1End}t)=${pinnacle1} | Đ2(${pinnacle1End}-${pinnacle2End}t)=${pinnacle2} | Đ3(${pinnacle2End}-${pinnacle3End}t)=${pinnacle3} | Đ4(${pinnacle3End}t+)=${pinnacle4}` : ''}

NĂM NAY CỦA BẠN: Cá Nhân ${numLabel(persYear)} × Thế Giới ${numLabel(worldYear)}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

NHIỆM VỤ: Viết BÁO CÁO VẬN HẠN THẦN SỐ HỌC LƯU NIÊN NĂM ${year} ĐỒ SỘ NHẤT (~8000–10000 từ). Mỗi tháng là một chương hành động cụ thể, không tóm tắt. KẾT HỢP dữ liệu Đỉnh Cao/Thách Thức hiện tại và bộ số nâng cao vào phân tích năm nay để báo cáo có chiều sâu hơn.

---

## Lời Nhắn Nhủ Mở Đầu
Viết 2-3 đoạn mở đầu gây "Wow" ngay lập tức, tóm tắt năng lượng Năm Thế Giới ${worldYear} va chạm với Năm Cá Nhân ${persYear} và số Đường Đời ${lp} tạo ra cục diện như thế nào cho đương số.

---

## Chương I. Bức Tranh Tổng Quan Năm ${year}
Phân tích cực kỳ sâu sắc về chủ đề chính yếu của năm nay.
- Từ khóa của đại vận năm nay là gì? (Ví dụ: Năm 1 là gieo hạt, Năm 7 là nội tâm, Năm 8 là gặt hái...).
- Mục tiêu tối thượng của linh hồn trong 12 tháng tới.
- So sánh sự tiếp nối: Từ dư âm năm ngoái (${year - 1}) chuyển mình sang năm nay ra sao. Dự phóng năm sau (${year + 1}) để có tầm nhìn dài hạn 3 năm.

---

## Chương II. Phân Tích 6 Khía Cạnh Cuộc Sống (Năng Lượng ${persYear})
*ĐÂY LÀ CHƯƠNG CHIẾM NHIỀU DUNG LƯỢNG NHẤT. Phân tích CỰC KỲ CHI TIẾT từng khía cạnh trong năm nay.*

### 2.1. Sự Nghiệp & Công Việc
- Năm nay năng lượng thúc đẩy đổi mới, giữ nguyên thế trận, hay thu mình lại?
- Nếu Đường Đời ${lp} gặp Năm Cá Nhân ${persYear}: Cơ hội lớn nhất nằm ở đâu? Cạm bẫy lớn nhất là gì?
- Kịch bản: Bị sa thải, muốn thăng chức, hay khởi nghiệp — hãy đưa ra dự đoán và lời khuyên gỡ rối!

### 2.2. Tài Chính & Đầu Tư
- Là năm tích lũy hay năm xuất tiền?
- Cách dòng tiền vận hành năm nay: Đến từ nỗ lực bản thân, nguồn lực bên ngoài, hay dễ mất mát do đầu tư sai lầm?
- Quy tắc quản trị rủi ro tài chính đặc thù cho Năm ${persYear}.

### 2.3. Tình Yêu & Nhân Duyên
- Người độc thân: Thời điểm nào dễ gặp ý trung nhân? Tần số năng lượng tỏa ra thu hút ai?
- Người có đôi: Năm gắn kết sâu sắc, hay rạn nứt vì áp lực? Cách dùng năng lượng năm nay để giữ lửa.

### 2.4. Sức Khỏe & Thể Chất
- Cơ quan nào trong cơ thể dễ bị tổn thương nhất?
- Cảnh báo về tâm lý, stress, hay burn-out.
- Chế độ sinh hoạt phù hợp nhất với rung động của con số ${persYear}.

### 2.5. Học Tập & Nâng Cấp Bản Thân
- Kỹ năng cốt lõi cần học ngay hôm nay là gì?
- Các quyển sách/lĩnh vực kiến thức nên đầu tư thời gian.

### 2.6. Mạng Lưới Xã Hội & Quý Nhân
- Ai là người bạn nên đến gần? Loại người nào nên giữ khoảng cách?
- Vai trò của bạn trong năm nay giữa đám đông: Lãnh đạo, chữa lành, hay theo dõi?

---

## Chương II.5. Giao Điểm Đỉnh Cao × Năm Cá Nhân — Bối Cảnh Sâu
*TUYỆT ĐỐI KHÔNG BỎ QUA CHƯƠNG NÀY. Viết ít nhất 3 đoạn văn dài.*

### Đỉnh Cao ${currentPinnacle ?? '?'} × Năm Cá Nhân ${persYear}
${fullName} đang sống trong giai đoạn Đỉnh Cao ${numLabel(currentPinnacle ?? 0)} và đối mặt Thách Thức ${currentChallenge ?? 0}. Khi năng lượng Năm Cá Nhân ${persYear} va chạm với Đỉnh Cao hiện tại:
- **Cộng hưởng hay mâu thuẫn?** Năm ${persYear} trong bối cảnh Đỉnh Cao ${currentPinnacle ?? '?'} tạo ra "thời cơ vàng" hay "bão tố"? Phân tích cực kỳ chi tiết.
- **Thách Thức ${currentChallenge ?? 0} tác động thế nào năm nay?** Số thách thức hiện tại sẽ khuếch đại hay giảm nhẹ dưới năng lượng Năm ${persYear}?
- **Chiến lược tận dụng**: Cách chuyển hóa năng lượng Đỉnh Cao + Năm Cá Nhân thành đòn bẩy cho sự nghiệp, tài chính, và tình cảm.
${kl?.length ? `
### Bài Học Nghiệp Năm Nay
Số thiếu trong tên: ${kl.join(', ')}. Năm nay, bài học nghiệp nào sẽ được "kích hoạt" mạnh nhất bởi năng lượng Năm ${persYear}? Những tình huống nào sẽ lặp đi lặp lại để ép ${fullName} phải đối diện? Cách vượt qua bài học này trong năm nay?` : ''}
${karmicDebts.length > 0 ? `
### Nợ Nghiệp Trong Năm ${year}
${karmicDebts.join('\n')}
Nợ nghiệp này sẽ biểu hiện ra sao cụ thể trong năm nay? Tháng nào dễ bị "đòi nợ" nhất? Hành động cụ thể nào giúp trả dần nợ nghiệp trong 12 tháng tới?` : ''}

---

## Chương III. Diễn Biến 12 Tháng Dương Lịch Năm ${year}
*LƯU Ý NGHIÊM TRỌNG: MỖI THÁNG PHẢI VIẾT ÍT NHẤT 300-400 TỪ (3-4 ĐOẠN VĂN). KHÔNG ĐƯỢC LƯỚT QUA HOẶC GOM LẠI. TÍNH CHỈ SỐ THÁNG CÁ NHÂN TƯƠNG ỨNG BẰNG CÁCH LẤY NĂM CÁ NHÂN ${persYear} CỘNG VỚI SỐ CỦA THÁNG HIỆN TẠI RỒI RÚT GỌN VỀ 1-9.*

### Bảng Tóm Tắt Năng Lượng 12 Tháng
*Bắt buộc trả về đúng định dạng Markdown Table căn lề bằng các dấu gạch ngang (---|---|---).*
| Tháng | Tháng Cá Nhân | Tiêu Điểm Năng Lượng | Lời Khuyên Hành Động Cốt Lõi |
|---|---|---|---|
| Tháng 1 | ? | ? | ? |
| Tháng 2 | ? | ? | ? |
... (Điền đầy đủ đến Tháng 12)

### Phân Tích Chuyên Sâu Từng Tháng
*Cấu trúc bắt buộc cho mỗi tháng (áp dụng từ tháng 1 đến tháng 12)*

#### Tháng 1 (Tháng Cá Nhân [Số])
- **Bức tranh chung**: Rung động chính của tháng này là gì? Khi Năng lượng Tháng X kết hợp với Năm ${persYear}, nó tạo ra áp lực hay động lực gì cho bản thân bạn?
- **Sự nghiệp & Tài chính**: Kịch bản thực tế nào dễ xảy ra nhất? (Ví dụ: mâu thuẫn sếp, cơ hội kinh doanh bất ngờ). Bạn nên tiêu tiền hay giữ tiền?
- **Tình cảm & Nội tâm**: Cảm xúc của bạn trong tháng này dễ bị kích động bởi điều gì? Đây là tháng để làm lành, kết nối hay buông bỏ?
- **Hành động cốt lõi**: 1 điều tuyệt đối CẤM KỴ trong tháng này và 1 điều PHẢI LÀM để xoay chuyển cục diện.

#### Tháng 2 (Tháng Cá Nhân [Số])
- **Bức tranh chung**: ...
*(Lặp lại cấu trúc 4 ý cực kỳ chuyên sâu này cho toàn bộ phần còn lại từ Tháng 2 đến Tháng 12. Không được viết ngắn lại khi về cuối năm, Tháng 12 vẫn phải chi tiết ngang ngửa Tháng 1. Dự đoán sự kiện phải sát thực tế, ví dụ về hợp đồng, mua nhà, mất việc, gặp ý trung nhân...)*

---

## Chương IV. Kế Hoạch Chuyển Hóa 90 Ngày Tới

### 4.1 Ưu Tiên Cao Nhất
Dựa trên năng lượng năm nay, **1 điều quan trọng nhất** bạn cần tập trung trong 90 ngày tới là gì? Lời giải thích từ góc độ năng lượng số học.

### 4.2 Hành Động Ngay
1 hành động THỰC TẾ đầu tiên cần làm ngay tuần này. Nêu chi tiết.

### 4.3 Những Gì Cần Buông Bỏ
Thói quen, niềm tin đang kìm hãm bạn trong năm nay.

### 4.4 Câu Hỏi Suy Ngẫm
3 câu hỏi để bạn tự vấn cuối bài.

---

## Lời Kết — Thông Điệp Dành Riêng
Viết một đoạn kết chân thành, ấm áp và chính xác đến mức người đọc cảm thấy được "nhìn thấu tận cùng".

---
QUAN TRỌNG NHẤT: BÁO CÁO NÀY PHẢI ĐỒ SỘ VÀ SÂU SẮC CHƯA TỪNG THẤY VỀ LƯU NIÊN! Viết với CHIỀU SÂU THỰC SỰ. Mỗi tháng trong năm phải chi tiết như một trang nhật ký dài. TARGET BẮT BUỘC TỪ 8000 - 10000 từ. Hãy đi vào CHUYÊN SÂU PHÂN TÍCH TÂM LÝ KẾT HỢP DỰ BÁO NHƯ MỘT CHIẾN LƯỢC GIA THỰC THỤ. 

NHẮC LẠI: TUYỆT ĐỐI KHÔNG ĐƯỢC:
1. Thêm disclaimer/lưu ý về "giới hạn nền tảng" hay "do hạn chế dung lượng".
2. Khuyến nghị người dùng làm gì tiếp theo (nút bấm, hỏi ý, ...).
3. Tóm tắt các tháng thành 1 đoạn.
4. Trình bày bảng lộn xộn. BẢNG PHẢI ĐÚNG FORMAT MARKDOWN CĂN LỀ CHUẨN.`;
}
