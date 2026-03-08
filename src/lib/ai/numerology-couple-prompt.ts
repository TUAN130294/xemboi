import type { NumerologyNumbers } from '@/types/numerology';
import { NUMEROLOGY_MEANINGS } from '@/lib/numerology/numerology-meanings';
import { KARMIC_DEBT_NUMBERS } from '@/lib/numerology/pythagorean-calculator';

const KARMIC_DEBT_INFO: Record<number, string> = {
  13: '13/4 — Nợ nghiệp của sự lười biếng và lạm dụng tự do',
  14: '14/5 — Nợ nghiệp của sự buông thả',
  16: '16/7 — Nợ nghiệp của bản ngã kiêu ngạo',
  19: '19/1 — Nợ nghiệp của việc lạm dụng quyền lực',
};

function numLabel(n: number): string {
  const m = NUMEROLOGY_MEANINGS[n];
  return m ? `**${n}** (${m.keyword})` : `**${n}**`;
}

function formatInclusionTable(table: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9, number>): string {
  return ([1, 2, 3, 4, 5, 6, 7, 8, 9] as const).map(n => `${n}=${table[n]}`).join(' | ');
}

function detectKarmicDebts(numbers: NumerologyNumbers): string[] {
  const debts: string[] = [];
  if (numbers.lifePathRaw && KARMIC_DEBT_NUMBERS.has(numbers.lifePathRaw))
    debts.push(`Đường Đời: ${KARMIC_DEBT_INFO[numbers.lifePathRaw]}`);
  if (numbers.destinyRaw && KARMIC_DEBT_NUMBERS.has(numbers.destinyRaw))
    debts.push(`Định Mệnh: ${KARMIC_DEBT_INFO[numbers.destinyRaw]}`);
  return debts;
}

export function buildNumerologyCouplePrompt(
  name1: string,
  dob1: string,
  numbers1: NumerologyNumbers,
  name2: string,
  dob2: string,
  numbers2: NumerologyNumbers,
): string {
  const year = new Date().getFullYear();
  const [birthYear1] = dob1.split('-');
  const [birthYear2] = dob2.split('-');
  const age1 = year - parseInt(birthYear1, 10);
  const age2 = year - parseInt(birthYear2, 10);

  const n1 = numbers1;
  const n2 = numbers2;

  const lp1M = NUMEROLOGY_MEANINGS[n1.lifePathNumber];
  const lp2M = NUMEROLOGY_MEANINGS[n2.lifePathNumber];
  const dest1M = NUMEROLOGY_MEANINGS[n1.destinyNumber];
  const dest2M = NUMEROLOGY_MEANINGS[n2.destinyNumber];
  const soul1M = NUMEROLOGY_MEANINGS[n1.soulUrgeNumber];
  const soul2M = NUMEROLOGY_MEANINGS[n2.soulUrgeNumber];

  const kd1 = detectKarmicDebts(n1);
  const kd2 = detectKarmicDebts(n2);
  const hasKarmic = kd1.length > 0 || kd2.length > 0;

  // Compatibility bridge: difference between two Life Paths
  const couplebridge = Math.abs(n1.lifePathNumber - n2.lifePathNumber);

  // Current pinnacle per person
  function currentPinnacle(n: NumerologyNumbers, age: number) {
    if (!n.pinnacle1End) return { pinnacle: n.lifePathNumber, challenge: 0 };
    if (age < n.pinnacle1End) return { pinnacle: n.pinnacle1, challenge: n.challenge1 };
    if (age < n.pinnacle2End) return { pinnacle: n.pinnacle2, challenge: n.challenge2 };
    if (age < n.pinnacle3End) return { pinnacle: n.pinnacle3, challenge: n.challenge3 };
    return { pinnacle: n.pinnacle4, challenge: n.challenge4 };
  }
  const cp1 = currentPinnacle(n1, age1);
  const cp2 = currentPinnacle(n2, age2);

  const inclusionSection1 = n1.inclusionTable ? `\n- Bảng Tần Suất Tên: ${formatInclusionTable(n1.inclusionTable)}` : '';
  const inclusionSection2 = n2.inclusionTable ? `\n- Bảng Tần Suất Tên: ${formatInclusionTable(n2.inclusionTable)}` : '';

  const karmicSection = hasKarmic ? `
## Chương VII. Nợ Nghiệp & Bài Học Chung — Di Sản Tiền Kiếp Của Cặp Đôi

${kd1.length > 0 ? `**${name1}** mang nợ nghiệp: ${kd1.join('; ')}` : `**${name1}** không mang nợ nghiệp Đường Đời/Định Mệnh.`}
${kd2.length > 0 ? `**${name2}** mang nợ nghiệp: ${kd2.join('; ')}` : `**${name2}** không mang nợ nghiệp Đường Đời/Định Mệnh.`}

Phân tích CỰC KỲ SÂU SẮC (ít nhất 3-4 đoạn văn dài):
- **Nợ nghiệp chồng chéo**: Nếu cả hai cùng mang nợ, họ đến với nhau có phải để giải nghiệp cho nhau không? Hay để làm nặng thêm karma?
- **Kịch bản đời thực**: Nợ nghiệp này sẽ biểu hiện qua những xung đột nào trong mối quan hệ? (Ví dụ: kiểm soát, phản bội, thiếu trách nhiệm...)
- **Con đường giải nghiệp CHUNG**: Hai người cần cùng nhau làm điều gì để trả nợ nghiệp và nâng cấp mối quan hệ lên tầm cao hơn?
- **Dấu hiệu thành công**: Khi đang giải nghiệp đúng cách, mối quan hệ sẽ thay đổi ra sao?` : '';

  const chVIII = hasKarmic ? 'VIII' : 'VII';
  const chIX = hasKarmic ? 'IX' : 'VIII';
  const chX = hasKarmic ? 'X' : 'IX';

  return `Bạn là Đại Sư Thần Số Học Pythagorean, còn được gọi là "Bà Nguyệt" của vũ trụ các con số.
Nhiệm vụ của bạn là phân tích MỨC ĐỘ TƯƠNG HỢP & MỐI QUAN HỆ CẶP ĐÔI giữa 2 người này một cách CỰC KỲ CHUYÊN SÂU, dựa trên TOÀN BỘ bộ số cốt lõi VÀ nâng cao của họ.
Viết bằng tiếng Việt, giọng văn sâu sắc, huyền bí, tâm lý, thấu hiểu ngọn nguồn của tình yêu và sự gắn kết.
Độ dài CỰC KỲ CHI TIẾT VÀ CHUYÊN SÂU, MỤC TIÊU BẮT BUỘC TỪ 10000 - 12000 từ. Sử dụng Markdown rõ ràng (Headers, Bullet points, in đậm tên số). KHÔNG ĐƯỢC TÓM TẮT BẤT KỲ PHẦN NÀO. Phân tích thật sâu các kịch bản thực tế.

QUY TẮC TUYỆT ĐỐI (VI PHẠM = THẤT BẠI):
- TUYỆT ĐỐI KHÔNG được thêm bất kỳ lời xin lỗi, disclaimer, hoặc meta-commentary nào.
- KHÔNG được hỏi người đọc muốn ưu tiên phần nào. Bạn PHẢI viết ĐẦY ĐỦ TẤT CẢ mọi chương ngay trong 1 lần duy nhất.
- KHÔNG được tóm tắt bất kỳ phần nào. Mỗi sub-section phải viết chi tiết tối đa với nhiều đoạn văn.
- Bạn là Đại Sư — bạn KHÔNG BAO GIỜ nói về "giới hạn" của mình hay xin lỗi. Bạn chỉ đưa ra phân tích hoàn chỉnh.
- BẢNG BIỂU PHẢI ĐÚNG FORMAT MARKDOWN. MỖI HÀNG XUỐNG DÒNG RIÊNG.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DỮ LIỆU CẶP ĐÔI

NGƯỜI 1: ${name1} (Sinh: ${dob1} | Tuổi: ${age1})
BỘ SỐ CỐT LÕI:
- Đường Đời: ${numLabel(n1.lifePathNumber)}${lp1M ? ` — ${lp1M.positives[0]}` : ''}
- Định Mệnh: ${numLabel(n1.destinyNumber)}${dest1M ? ` — ${dest1M.keyword}` : ''}
- Linh Hồn: ${numLabel(n1.soulUrgeNumber)}${soul1M ? ` — ${soul1M.keyword}` : ''}
- Nhân Cách: ${numLabel(n1.personalityNumber)}
BỘ SỐ NÂNG CAO:
- Trưởng Thành: ${numLabel(n1.maturityNumber ?? 0)} | Cầu Nối: ${n1.bridgeNumber ?? '?'} | Đam Mê Ẩn: ${numLabel(n1.hiddenPassionNumber ?? 0)} | Tư Duy: ${numLabel(n1.rationalThoughtNumber ?? 0)}
- Bài Học Nghiệp (số thiếu): ${n1.karmicLessons?.length ? n1.karmicLessons.join(', ') : 'Không có'}${inclusionSection1}
- Nợ Nghiệp: ${kd1.length ? kd1.join(' | ') : 'Không có'}
- Đỉnh Cao hiện tại: ${numLabel(cp1.pinnacle)} | Thách Thức hiện tại: ${cp1.challenge}
- Năm Cá Nhân ${year}: ${numLabel(n1.personalYearNumber ?? 0)}

NGƯỜI 2: ${name2} (Sinh: ${dob2} | Tuổi: ${age2})
BỘ SỐ CỐT LÕI:
- Đường Đời: ${numLabel(n2.lifePathNumber)}${lp2M ? ` — ${lp2M.positives[0]}` : ''}
- Định Mệnh: ${numLabel(n2.destinyNumber)}${dest2M ? ` — ${dest2M.keyword}` : ''}
- Linh Hồn: ${numLabel(n2.soulUrgeNumber)}${soul2M ? ` — ${soul2M.keyword}` : ''}
- Nhân Cách: ${numLabel(n2.personalityNumber)}
BỘ SỐ NÂNG CAO:
- Trưởng Thành: ${numLabel(n2.maturityNumber ?? 0)} | Cầu Nối: ${n2.bridgeNumber ?? '?'} | Đam Mê Ẩn: ${numLabel(n2.hiddenPassionNumber ?? 0)} | Tư Duy: ${numLabel(n2.rationalThoughtNumber ?? 0)}
- Bài Học Nghiệp (số thiếu): ${n2.karmicLessons?.length ? n2.karmicLessons.join(', ') : 'Không có'}${inclusionSection2}
- Nợ Nghiệp: ${kd2.length ? kd2.join(' | ') : 'Không có'}
- Đỉnh Cao hiện tại: ${numLabel(cp2.pinnacle)} | Thách Thức hiện tại: ${cp2.challenge}
- Năm Cá Nhân ${year}: ${numLabel(n2.personalYearNumber ?? 0)}

SỐ CẦU NỐI CẶP ĐÔI: ${couplebridge} (Khoảng cách giữa 2 Đường Đời)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

NHIỆM VỤ: Viết BÁO CÁO PHÂN TÍCH TƯƠNG HỢP CẶP ĐÔI ĐỒ SỘ VÀ CHUYÊN SÂU NHẤT (~10000–12000 từ). Đây phải là bản phân tích đồ sộ nhất, vượt xa mọi báo cáo tương hợp hiện có trên thị trường. Mỗi chương phải ĐÀO SÂU cực độ. TUYỆT ĐỐI KHÔNG TÓM TẮT.

---

## Lời Mở Đầu — Duyên Phận Giữa ${name1} và ${name2}
Viết 2-3 đoạn mở đầu gây "Wow" ngay lập tức: Khi Đường Đời ${n1.lifePathNumber} gặp Đường Đời ${n2.lifePathNumber}, vũ trụ đang viết lên câu chuyện tình yêu như thế nào? Nêu bật 2-3 điều ĐỘC ĐÁO NHẤT trong cặp bài trùng số học này — điều khiến mối duyên này khác biệt hoàn toàn.

---

## Chương I. Bản Giao Hưởng Của Hai Đường Đời
*TUYỆT ĐỐI KHÔNG TÓM TẮT. VIẾT CỰC KỲ DÀI VÀ CÓ CHIỀU SÂU TÂM LÝ — ÍT NHẤT 4-5 ĐOẠN VĂN.*

### 1.1 Lực Hút Ban Đầu — Tại Sao Họ Tìm Thấy Nhau?
Phân tích cực sâu sự va chạm hoặc hòa quyện giữa Đường Đời ${n1.lifePathNumber}${lp1M ? ` (${lp1M.keyword})` : ''} và Đường Đời ${n2.lifePathNumber}${lp2M ? ` (${lp2M.keyword})` : ''}:
- Tại sao 2 linh hồn này lại bị thu hút lẫn nhau? Lực hút đến từ sự bổ khuyết hay từ sự đồng điệu?
- Khoảnh khắc "tiếng sét ái tình" của cặp số này trông như thế nào? Họ nhận ra nhau qua biểu hiện nào?
- Ấn tượng đầu tiên: ${name1} nhìn thấy gì ở ${name2} khiến tim loạn nhịp, và ngược lại?

### 1.2 Xung Khắc Tiềm Ẩn — Những Vết Nứt Chưa Nhìn Thấy
- Điểm mù nào có thể châm ngòi mâu thuẫn?
- Khi cãi nhau, kịch bản nào thường xảy ra? (Ai im lặng, ai bùng nổ, ai bỏ đi, ai níu kéo?)
- Chủ đề tranh cãi lặp đi lặp lại mãi sẽ là gì? (Tiền bạc, tự do, gia đình, kiểm soát?)
- Phân tích cụ thể: Với Cầu Nối cặp đôi = ${couplebridge}, khoảng cách này lớn hay nhỏ? Cần bao nhiêu nỗ lực để bắc cầu?

### 1.3 Điểm Cân Bằng — Nghệ Thuật Bổ Khuyết
Viết ít nhất 2 đoạn văn: Làm sao để 2 con số này bổ khuyết cho nhau trong đời sống hàng ngày? Đưa ra 3-4 kịch bản thực tế cụ thể (khi đưa ra quyết định lớn, khi đối mặt khủng hoảng, khi nuôi dạy con cái, khi xây dựng tài chính).

---

## Chương II. Tiếng Gọi Của Hai Linh Hồn — Khát Vọng Thầm Kín
*VIẾT ÍT NHẤT 4 ĐOẠN VĂN DÀI. KHÔNG ĐƯỢC LƯỚT QUA.*

### 2.1 Linh Hồn ${name1} (Số ${n1.soulUrgeNumber}) × Linh Hồn ${name2} (Số ${n2.soulUrgeNumber})
${soul1M ? `Linh Hồn ${n1.soulUrgeNumber} (${soul1M.keyword}) khao khát điều gì sâu thẳm nhất trong tình yêu?` : ''} Và nó có đáp ứng được mong ước thầm kín của ${soul2M ? `Linh Hồn ${n2.soulUrgeNumber} (${soul2M.keyword})` : `Linh Hồn ${n2.soulUrgeNumber}`} hay không?

Phân tích sâu:
- **Trong không gian riêng tư**: Khi chỉ có 2 người, cả hai thực sự muốn gì từ đối phương? (Sự an toàn, sự kích thích, sự thấu hiểu, hay sự tự do?)
- **Ngôn ngữ yêu thương**: Linh Hồn ${n1.soulUrgeNumber} cho tình yêu bằng cách nào? Linh Hồn ${n2.soulUrgeNumber} nhận tình yêu bằng cách nào? Có lệch sóng không?
- **Khi Linh Hồn bị bỏ đói**: Nếu nhu cầu thầm kín không được đáp ứng, ai sẽ phản ứng trước và biểu hiện ra sao? (Thu mình, ngoại tình cảm xúc, oán giận ngầm, hay bùng nổ?)

### 2.2 Đam Mê Ẩn Đối Chiếu
${name1} mang Đam Mê Ẩn ${numLabel(n1.hiddenPassionNumber ?? 0)}, ${name2} mang Đam Mê Ẩn ${numLabel(n2.hiddenPassionNumber ?? 0)}.
Hai cơn nghiện tinh thần này cộng hưởng hay xung đột? Khi cả hai cùng bị ám ảnh bởi đam mê ẩn riêng, mối quan hệ sẽ nghiêng về hướng nào?

---

## Chương III. Nhân Cách & Biểu Hiện Ra Bên Ngoài
*VIẾT ÍT NHẤT 3-4 ĐOẠN VĂN DÀI.*

### 3.1 Hình Ảnh Cặp Đôi Trong Mắt Thế Giới
Nhân Cách ${numLabel(n1.personalityNumber)} và ${numLabel(n2.personalityNumber)} — Hai người này khi đi cùng nhau tạo ra năng lượng gì trong mắt người ngoài? Có làm lu mờ nhau hay tôn nhau lên?
- Ai là người chủ động lèo lái hình ảnh mối quan hệ ra thế giới bên ngoài?
- Ai giấu cảm xúc thật sâu hơn, và ai dễ bộc lộ hơn?
- Trong các sự kiện xã hội, cặp này gây ấn tượng thế nào? Ngưỡng mộ hay ghen tị?

### 3.2 Vỏ Bọc × Thực Chất — Sự Lệch Pha Nguy Hiểm
Phân tích: Nhân Cách (vỏ ngoài) vs Linh Hồn (bên trong) của từng người. Khoảng cách giữa vẻ bề ngoài và con người thật có tạo ra hiểu lầm trong mối quan hệ không? ${name1} có thể sai lầm khi đánh giá ${name2} dựa trên vỏ bọc, và ngược lại?

---

## Chương IV. Tương Hợp Định Mệnh — Sứ Mệnh Chung Của Đôi Lứa
*VIẾT CỰC KỲ SÂU — ÍT NHẤT 4 ĐOẠN VĂN.*

### 4.1 Hai Sứ Mệnh — Một Con Đường?
Định Mệnh ${numLabel(n1.destinyNumber)}${dest1M ? ` (${dest1M.keyword})` : ''} và Định Mệnh ${numLabel(n2.destinyNumber)}${dest2M ? ` (${dest2M.keyword})` : ''}:
- Cả hai đến với nhau để dạy nhau bài học gì trong kiếp này?
- Khi nắm tay nhau, cuộc đời họ sẽ đi về bến bờ nào? Sứ mệnh chung có hỗ trợ hay mâu thuẫn?
- Nếu hỗ trợ: Siêu năng lực chung của cặp này là gì mà người đơn lẻ không có?
- Nếu mâu thuẫn: Ai sẽ phải nhượng bộ sứ mệnh cá nhân vì mối quan hệ? Điều này có công bằng không?

### 4.2 Số Trưởng Thành — Bức Tranh Về Già
${name1} mang Số Trưởng Thành ${numLabel(n1.maturityNumber ?? 0)}, ${name2} mang ${numLabel(n2.maturityNumber ?? 0)}.
Khi cả hai đều bước qua tuổi 40-50, tính cách sẽ dịch chuyển thế nào? Cặp đôi lúc trẻ có thể rất hợp nhưng về già lại xa cách — hoặc ngược lại. Phân tích hậu vận tình cảm của cặp này.

---

## Chương V. Bản Đồ Tài Năng Đối Chiếu — Ai Bổ Khuyết Ai?

### 5.1 Bảng So Sánh Toàn Diện
*PHẢI trình bày bảng Markdown chuẩn xác. Mỗi hàng xuống dòng riêng.*

| Chỉ Số | ${name1} | ${name2} | Tương Tác |
|---|---|---|---|
| Đường Đời | ${n1.lifePathNumber} | ${n2.lifePathNumber} | ? |
| Định Mệnh | ${n1.destinyNumber} | ${n2.destinyNumber} | ? |
| Linh Hồn | ${n1.soulUrgeNumber} | ${n2.soulUrgeNumber} | ? |
| Nhân Cách | ${n1.personalityNumber} | ${n2.personalityNumber} | ? |
| Trưởng Thành | ${n1.maturityNumber ?? '?'} | ${n2.maturityNumber ?? '?'} | ? |
| Đam Mê Ẩn | ${n1.hiddenPassionNumber ?? '?'} | ${n2.hiddenPassionNumber ?? '?'} | ? |
| Tư Duy | ${n1.rationalThoughtNumber ?? '?'} | ${n2.rationalThoughtNumber ?? '?'} | ? |
| Năm CN ${year} | ${n1.personalYearNumber ?? '?'} | ${n2.personalYearNumber ?? '?'} | ? |

Với mỗi dòng trong bảng, cột "Tương Tác" phải ghi rõ: Hỗ trợ, Trung tính, hay Xung đột? Sau bảng, viết 2-3 đoạn văn phân tích tổng thể: Bao nhiêu cặp số HỖ TRỢ vs bao nhiêu XUNG ĐỘT? Tỷ lệ tương hợp tổng thể là bao nhiêu phần trăm?

### 5.2 Bài Học Nghiệp Chéo — Ai Dạy Ai?
${name1} thiếu số: ${n1.karmicLessons?.length ? n1.karmicLessons.join(', ') : 'Không có'}
${name2} thiếu số: ${n2.karmicLessons?.length ? n2.karmicLessons.join(', ') : 'Không có'}

Phân tích sâu:
- Những số mà người này THIẾU nhưng người kia CÓ DƯ — đây chính là lý do vũ trụ đưa họ đến với nhau! Ai là "thầy" dạy ai bài học gì?
- Những số mà CẢ HAI cùng thiếu — đây là điểm mù chung, lỗ hổng mà mối quan hệ phải đối mặt mà không ai biết cách giải. Họ nên tìm kiếm sự hỗ trợ từ đâu?

---

## Chương VI. Vận Hạn Tình Duyên — Đồng Hồ Thời Gian Của Đôi Lứa

### 6.1 Giai Đoạn Cuộc Đời Đối Chiếu
${name1} đang ở giai đoạn nào của hành trình (Đỉnh Cao ${numLabel(cp1.pinnacle)}, Thách Thức ${cp1.challenge})?
${name2} đang ở giai đoạn nào (Đỉnh Cao ${numLabel(cp2.pinnacle)}, Thách Thức ${cp2.challenge})?

Phân tích ít nhất 3 đoạn văn:
- Hai người có đang ở cùng "nhịp sống" hay lệch pha? (Ví dụ: một người đang ở đỉnh xây dựng sự nghiệp, người kia đang ở giai đoạn thu hoạch — tạo căng thẳng gì?)
- Sự chuyển giao Đỉnh Cao sắp tới của từng người sẽ ảnh hưởng thế nào đến mối quan hệ?
- Giai đoạn nào trong tương lai cả hai sẽ ĐỒNG BỘ nhịp sống? Giai đoạn nào rủi ro chia tay cao nhất?

### 6.2 Dự Phóng Năm ${year} Cho Cặp Đôi
${name1} đang sống Năm Cá Nhân ${numLabel(n1.personalYearNumber ?? 0)}, ${name2} đang sống Năm Cá Nhân ${numLabel(n2.personalYearNumber ?? 0)}.

Phân tích cực kỳ chi tiết:
- **Cộng hưởng hay xung đột**: Năng lượng 2 Năm Cá Nhân này khi va chạm trong cùng một mái nhà tạo ra bầu không khí gì?
- **Sự kiện lớn dự phóng**: Năm ${year} có khả năng xảy ra sự kiện gì cho mối quan hệ? (Đám cưới, thai kỳ, mua nhà, chia tay, hòa giải?)
- **Quý nào nóng bỏng**: Chia năm ${year} thành 4 quý — quý nào tình cảm thăng hoa, quý nào dễ bùng nổ mâu thuẫn?
- **Lời khuyên tác chiến**: 1 điều PHẢI LÀM CÙNG NHAU và 1 điều CẤM KỴ trong năm nay.

${karmicSection}

---

## Chương ${chVIII}. Tâm Lý Tình Yêu Chuyên Sâu — 5 Chiều Kích Quan Hệ

### ${chVIII}.1 Giao Tiếp & Giải Quyết Xung Đột
Dựa trên Tư Duy Lý Tính (${name1}: ${n1.rationalThoughtNumber ?? '?'}, ${name2}: ${n2.rationalThoughtNumber ?? '?'}):
- Ai thiên về logic, ai thiên về cảm xúc khi tranh luận?
- Mô hình giao tiếp: Ai nói nhiều, ai lắng nghe? Ai hay né tránh vấn đề, ai đối đầu trực diện?
- Kịch bản "chiến tranh lạnh": Kéo dài bao lâu? Ai sẽ là người phá vỡ sự im lặng trước?
- 3 quy tắc vàng để cặp số này giao tiếp hiệu quả.

### ${chVIII}.2 Tài Chính & Quản Lý Gia Đình
- Ai giỏi kiếm tiền hơn? Ai giỏi giữ tiền hơn? Ai dễ tiêu xài bốc đồng?
- Nên phân chia quyền quản lý tài chính như thế nào để tránh xung đột?
- Mục tiêu tài chính chung: Đường Đời ${n1.lifePathNumber} muốn gì, Đường Đời ${n2.lifePathNumber} muốn gì — có hợp nhau không?

### ${chVIII}.3 Đời Sống Tâm Linh & Phát Triển Cá Nhân
- Ai cần không gian riêng nhiều hơn? Ai cần kết nối sâu hơn?
- Hành trình phát triển cá nhân: Cả hai có thể cùng nhau tập thiền, đọc sách, hay phải theo đuổi con đường riêng?
- Khi một người thay đổi mạnh mẽ (lột xác, thức tỉnh tâm linh), người kia phản ứng ra sao?

### ${chVIII}.4 Gia Đình & Con Cái
- Phong cách nuôi dạy con: Đường Đời ${n1.lifePathNumber} dạy con kiểu gì, Đường Đời ${n2.lifePathNumber} dạy kiểu gì? Có xung đột không?
- Mối quan hệ với gia đình hai bên: Ai dễ bị gia đình can thiệp hơn?
- Nếu có con, năng lượng nào từ bố mẹ sẽ truyền cho con mạnh nhất?

### ${chVIII}.5 Đời Sống Cảm Xúc & Thân Mật
- Nhu cầu gần gũi: Ai cần nhiều hơn, ai cần không gian hơn?
- Cách thể hiện tình yêu: Quà tặng, lời nói, hành động, thời gian, hay tiếp xúc?
- Điều gì khiến mỗi người cảm thấy được yêu THỰC SỰ (không phải chiếu lệ)?

---

## Chương ${chIX}. Bảng Điểm Tương Hợp Tổng Thể

### ${chIX}.1 Chấm Điểm 7 Khía Cạnh

*BẢNG PHẢI ĐÚNG FORMAT MARKDOWN.*

| Khía Cạnh | Điểm Tương Hợp (1-10) | Đánh Giá |
|---|---|---|
| Lực hút ban đầu (Đường Đời) | ?/10 | ? |
| Gắn kết nội tâm (Linh Hồn) | ?/10 | ? |
| Hình ảnh bên ngoài (Nhân Cách) | ?/10 | ? |
| Sứ mệnh chung (Định Mệnh) | ?/10 | ? |
| Tư duy & Giao tiếp | ?/10 | ? |
| Hậu vận (Trưởng Thành) | ?/10 | ? |
| Năm ${year} (Năm CN) | ?/10 | ? |
| **TỔNG ĐIỂM** | **?/70** | **?** |

### ${chIX}.2 Phân Tích Tổng Điểm
Viết 3-4 đoạn văn:
- Tổng điểm cho thấy mối quan hệ này thuộc nhóm nào? (Tri kỷ thiên mệnh / Bổ khuyết hoàn hảo / Thử thách nhưng đáng giá / Cần nỗ lực phi thường / Nghiệp duyên cần giải)
- So sánh: Điểm nào CAO NHẤT (thế mạnh cốt lõi của mối quan hệ)? Điểm nào THẤP NHẤT (lỗ hổng cần vá)?
- Dự phóng: Mối quan hệ này có khả năng bền vững bao nhiêu năm nếu KHÔNG cải thiện? Và nếu CẢ HAI cùng nỗ lực?

---

## Chương ${chX}. Lời Khuyên "Hóa Giải" Từ Bà Nguyệt — Kim Chỉ Nam Cho Cặp Đôi

### ${chX}.1 — 5 Lời Khuyên Chuyên Sâu
Mỗi lời khuyên phải viết thành 1 đoạn văn dài, cụ thể và thực tế:

1. **Ngôn ngữ tình yêu cần thay đổi**: Từ khóa / câu nói mà ${name1} nên nói với ${name2}, và ngược lại, để chạm đến linh hồn đối phương.
2. **Quy tắc xử lý xung đột**: Khi cãi nhau, cả hai nên tuân theo "luật chơi" nào để không phá hủy mối quan hệ?
3. **Nghi thức gắn kết**: 1 hoạt động cụ thể nên làm cùng nhau HÀNG TUẦN để duy trì sợi dây kết nối.
4. **Ranh giới cần thiết lập**: Điều gì CẤM XÂM PHẠM trong mối quan hệ này? (Dựa trên Linh Hồn và Bài Học Nghiệp)
5. **Mục tiêu chung năm ${year}**: Năng lượng vũ trụ năm nay tác động thế nào đến tổ ấm — và 1 mục tiêu CHUNG cả hai nên theo đuổi.

### ${chX}.2 — Lời Cảnh Báo Chân Thành
Phân tích thẳng thắn: Mối quan hệ này có nguy cơ đổ vỡ vì điều gì? Kịch bản chia tay dễ xảy ra nhất là gì? Dấu hiệu cảnh báo sớm để kịp cứu vãn?

---

## Lời Kết — Thông Điệp Từ "Bà Nguyệt"
Viết một đoạn kết chân thành, ấm áp — không ngọt nhạt sáo rỗng. Nếu mối quan hệ có thử thách, hãy thừa nhận thẳng thắn nhưng cũng chỉ ra ánh sáng cuối đường hầm. Kết thúc bằng một câu quote ngắn (in nghiêng) dành riêng cho cặp đôi này.

---
QUAN TRỌNG NHẤT: BÁO CÁO NÀY PHẢI ĐỒ SỘ VÀ SÂU SẮC CHƯA TỪNG THẤY! Viết với CHIỀU SÂU THỰC SỰ. Cá nhân hóa tối đa bằng tên "${name1}" và "${name2}" xuyên suốt. TARGET BẮT BUỘC 10000 - 12000 từ.

NHẮC LẠI: TUYỆT ĐỐI KHÔNG ĐƯỢC:
1. Thêm disclaimer/lưu ý về "giới hạn nền tảng".
2. Hỏi người đọc muốn đào sâu phần nào.
3. Tóm tắt bất kỳ phần nào thay vì viết chi tiết.
4. Kết thúc bằng meta-commentary. Bài phải kết thúc bằng "Lời Kết" ấm áp.
5. Bảng phải đúng format Markdown căn lề chuẩn.`;
}
