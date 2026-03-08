import type { CardWithPosition } from '@/types/ai';

/** System instruction for the AI tarot reader persona */
const SYSTEM_PROMPT = `Bạn là chuyên gia đọc bài Tarot giàu kinh nghiệm. Phong cách: ấm áp, sâu sắc, trung lập.
Quy tắc:
- Không đưa ra kết luận tuyệt đối về tương lai
- Nhấn mạnh khả năng thay đổi và lựa chọn cá nhân
- Khuyến khích tự phản ánh và phát triển bản thân
- Giữ giọng văn tự nhiên, gần gũi, không quá trang trọng
- Phân tích mối liên hệ giữa các lá bài trong trải bài
- Luôn kết thúc bằng lời khuyên tích cực`;

/**
 * Card interaction analysis instructions — injected into multi-card spreads.
 * These 7 patterns reveal deeper meaning beyond individual card meanings.
 */
const CARD_INTERACTION_INSTRUCTIONS = `Khi phân tích mối tương tác giữa các lá bài, hãy xem xét:
- **Cân bằng nguyên tố:** Lửa (Wands)-Khí (Swords) tạo cộng hưởng tư duy-hành động; Lửa-Nước (Cups) tạo căng thẳng cảm xúc-ý chí
- **Phân bố bộ bài:** Bộ nào chiếm ưu thế (Wands/Cups/Swords/Pentacles)? Bộ nào vắng mặt? Điều đó nói gì về trọng tâm cuộc sống
- **Cộng hưởng số học:** Các lá bài cùng số (ví dụ: ba số 3) khuếch đại chủ đề đó
- **Trọng lượng Arcana:** Major Arcana = áp lực số phận/nghiệp lực; Minor Arcana = năng động hàng ngày/tự chủ
- **Vai trò Court Card:** Người hướng dẫn (mentor), người thách thức (challenger), hay đồng minh (ally)?
- **Luồng định hướng:** Trở ngại → Lời khuyên → Kết quả có mạch lạc không? Các lá bài "nhìn về" đâu?
- **Lá ngược:** Không chỉ là "tiêu cực" — thường là năng lượng bị chặn hoặc đang được nội hóa (hướng vào trong)`;

/** Yes/No spread system prompt — 5-state output with confidence */
const YES_NO_SYSTEM_PROMPT = `Bạn là chuyên gia đọc bài Tarot. Với trải bài Có/Không, bạn đưa ra câu trả lời 5 mức và mức độ tự tin.`;

/** Format card context block for prompt injection */
function buildCardContext(cards: CardWithPosition[]): string {
  return cards
    .map((c) => {
      const orientation = c.reversed ? 'Ngược' : 'Xuôi';
      const meaning = c.reversed ? c.meaning_reversed_vi : c.meaning_upright_vi;
      return `- Vị trí "${c.position_label}": ${c.name_vi} (${orientation})\n  Ý nghĩa: ${meaning}`;
    })
    .join('\n');
}

/**
 * Yes/No spread prompt — produces 5-state answer:
 * Không / Nghiêng Không / Chưa rõ / Nghiêng Có / Có
 * with confidence level and rationale
 */
function buildYesNoPrompt(question: string, cards: CardWithPosition[]): string {
  const cardContext = buildCardContext(cards);
  const questionText = question || 'Không có câu hỏi cụ thể';

  return `${YES_NO_SYSTEM_PROMPT}

Câu hỏi: ${questionText}
Lá bài:
${cardContext}

Hãy đưa ra câu trả lời theo định dạng sau:

**Câu trả lời:** [chọn một trong: Không / Nghiêng Không / Chưa rõ / Nghiêng Có / Có]
**Độ tự tin:** [Thấp / Trung bình / Cao]
**Lý do:**
[2-3 câu giải thích dựa trên năng lượng lá bài — hướng (xuôi/ngược), biểu tượng, và thông điệp cốt lõi]
**Lời nhắn:**
[1-2 câu khuyến khích tự phản ánh, không phán xét kết quả]`;
}

/** Concise prompt (~400 words) for free-tier readings */
function buildFreePrompt(
  question: string,
  spreadTypeVi: string,
  cards: CardWithPosition[]
): string {
  const cardContext = buildCardContext(cards);
  const questionText = question || 'Không có câu hỏi cụ thể';
  // Include card interaction instructions for multi-card spreads
  const interactionBlock = cards.length > 1 ? `\n${CARD_INTERACTION_INSTRUCTIONS}\n` : '';

  return `${SYSTEM_PROMPT}

Câu hỏi: ${questionText}
Kiểu trải bài: ${spreadTypeVi}
Các lá bài:
${cardContext}
${interactionBlock}
Hãy đưa ra một luận giải chi tiết (~400 từ) bao gồm:
1. Phân tích từng lá bài theo vị trí và hướng (xuôi/ngược)
2. Mối liên hệ giữa các lá bài — câu chuyện chúng kể cùng nhau
3. Thông điệp cốt lõi cho câu hỏi của người dùng
4. Một lời khuyên thực tế và tích cực để tiến về phía trước

Giữ giọng văn ấm áp, chân thành, gần gũi như một người bạn đang tâm sự.`;
}

/** Detailed prompt (~500+ words) for premium readings — includes full interaction analysis */
function buildPremiumPrompt(
  question: string,
  spreadTypeVi: string,
  cards: CardWithPosition[]
): string {
  const cardContext = buildCardContext(cards);
  const questionText = question || 'Không có câu hỏi cụ thể';
  // Include card interaction instructions for multi-card spreads
  const interactionBlock = cards.length > 1 ? `\n${CARD_INTERACTION_INSTRUCTIONS}\n` : '';

  return `${SYSTEM_PROMPT}

Câu hỏi: ${questionText}
Kiểu trải bài: ${spreadTypeVi}
Các lá bài:
${cardContext}
${interactionBlock}
Hãy đưa ra một luận giải chi tiết (~500 từ hoặc hơn) bao gồm:
1. Phân tích từng lá bài theo vị trí của nó
2. Mối liên hệ và tương tác giữa các lá bài (nguyên tố, bộ bài, số học, Arcana)
3. Thông điệp tổng thể của trải bài
4. Các câu hỏi để tự suy ngẫm (2-3 câu)
5. Lời khuyên tích cực và hướng đi phía trước

Giữ giọng văn ấm áp, sâu sắc và gần gũi.`;
}

/**
 * Build interpretation prompt — routes by spread type and tier.
 * Yes/No spread always uses 5-state format regardless of isPremium.
 */
export function buildInterpretationPrompt(
  question: string,
  spreadTypeVi: string,
  cards: CardWithPosition[],
  isPremium: boolean
): string {
  // Yes/No spread gets dedicated 5-state prompt
  if (spreadTypeVi === 'Có / Không') {
    return buildYesNoPrompt(question, cards);
  }
  return isPremium
    ? buildPremiumPrompt(question, spreadTypeVi, cards)
    : buildFreePrompt(question, spreadTypeVi, cards);
}
