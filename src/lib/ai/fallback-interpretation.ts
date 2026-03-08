import type { CardWithPosition } from '@/types/ai';

/** Assemble a basic static interpretation from card meanings when Gemini is unavailable */
export function buildFallbackInterpretation(cards: CardWithPosition[]): string {
  const lines = cards.map((c) => {
    const orientation = c.reversed ? 'Ngược' : 'Xuôi';
    const meaning = c.reversed ? c.meaning_reversed_vi : c.meaning_upright_vi;
    return `Vị trí ${c.position_label}: ${c.name_vi} (${orientation})\n${meaning}`;
  });

  const header = 'Dưới đây là ý nghĩa các lá bài trong trải bài của bạn:\n\n';
  const body = lines.join('\n\n');
  const closing =
    '\n\nHãy suy ngẫm về những thông điệp này và lắng nghe trực giác của bạn. ' +
    'Mỗi lá bài mang đến một góc nhìn — sự kết hợp của chúng phản ánh hành trình của bạn. ' +
    'Chúc bạn sáng suốt và bình an trên con đường phía trước.';

  return header + body + closing;
}
