import { NextResponse } from 'next/server';
import { withAuth, type AuthenticatedRequest } from '@/lib/auth/auth-middleware';
import { getD1 } from '@/lib/db/d1-client';
import { getGeminiModel } from '@/lib/ai/gemini-client';
import type { D1Database } from '@cloudflare/workers-types';
import type { DrawnCard, SpreadType } from '@/types/reading';

const SPREAD_TYPE_VI: Record<SpreadType, string> = {
  one_card: 'Một lá bài',
  three_card: 'Ba lá bài',
  yes_no: 'Có / Không',
  celtic_cross: 'Chữ thập Celtic',
};

const MAX_FOLLOW_UP = 5;

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/** Strip HTML tags and trim */
function sanitize(raw: unknown, max = 500): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/<[^>]*>/g, '').trim().slice(0, max);
}

/** Build card summary for chat context */
async function buildCardSummary(db: D1Database, drawn: DrawnCard[]): Promise<string> {
  const ids = drawn.map((d) => d.card_id);
  const placeholders = ids.map(() => '?').join(', ');
  const result = await db
    .prepare(
      `SELECT id, name_vi, meaning_upright_vi, meaning_reversed_vi FROM cards WHERE id IN (${placeholders})`
    )
    .bind(...ids)
    .all<{ id: number; name_vi: string; meaning_upright_vi: string; meaning_reversed_vi: string }>();

  const cardMap = new Map(result.results.map((c) => [c.id, c]));
  return drawn
    .map((d) => {
      const c = cardMap.get(d.card_id);
      const orientation = d.reversed ? 'Ngược' : 'Xuôi';
      const meaning = d.reversed ? c?.meaning_reversed_vi : c?.meaning_upright_vi;
      return `- Vị trí "${d.position_label}": ${c?.name_vi ?? `Lá #${d.card_id}`} (${orientation}) — ${meaning ?? ''}`;
    })
    .join('\n');
}

/** POST /api/reading/chat — stream follow-up Q&A via SSE */
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  const userId = req.user.sub;

  let body: { reading_id?: string; message?: string; history?: ChatMessage[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { reading_id, message, history = [] } = body;

  if (!reading_id || typeof reading_id !== 'string') {
    return NextResponse.json({ error: 'reading_id is required' }, { status: 400 });
  }
  if (!message || typeof message !== 'string') {
    return NextResponse.json({ error: 'message is required' }, { status: 400 });
  }

  // Enforce max follow-up limit (count user messages in history)
  const userMsgCount = history.filter((m) => m.role === 'user').length;
  if (userMsgCount >= MAX_FOLLOW_UP) {
    return NextResponse.json({ error: 'Đã đạt giới hạn 5 câu hỏi chuyên sâu.' }, { status: 429 });
  }

  const sanitizedMessage = sanitize(message, 300);
  const db = await getD1();

  type ReadingRow = {
    spread_type: SpreadType;
    question: string;
    cards_drawn: string;
    ai_interpretation: string | null;
  };

  const rawReading = await db
    .prepare('SELECT spread_type, question, cards_drawn, ai_interpretation FROM readings WHERE id = ? AND user_id = ?')
    .bind(reading_id, userId)
    .first();

  if (!rawReading) {
    return NextResponse.json({ error: 'Reading not found' }, { status: 404 });
  }

  const reading = rawReading as unknown as ReadingRow;
  const drawn: DrawnCard[] = JSON.parse(reading.cards_drawn);
  const cardSummary = await buildCardSummary(db, drawn);
  const spreadTypeVi = SPREAD_TYPE_VI[reading.spread_type] ?? reading.spread_type;
  const question = sanitize(reading.question);

  // Build context-aware system prompt
  const systemContext = `Bạn là chuyên gia đọc bài Tarot. Người dùng vừa nhận được một bài đọc và muốn hỏi thêm.

Ngữ cảnh bài đọc:
- Câu hỏi: ${question || 'Không có câu hỏi cụ thể'}
- Kiểu trải bài: ${spreadTypeVi}
- Các lá bài:
${cardSummary}

QUY TẮC TRẢ LỜI (BẮT BUỘC):
1. ĐỌC KỸ câu hỏi của người dùng. TRẢ LỜI ĐÚNG CÂU HỎI ĐÓ TRƯỚC TIÊN trong 1-3 câu đầu.
2. Sau đó mới giải thích thêm ngữ cảnh nếu cần.
3. KHÔNG lặp lại nội dung diễn giải ban đầu. Người dùng đã đọc rồi.
4. KHÔNG nói chung chung hoặc đi lạc đề. Trả lời đúng điều người dùng hỏi.
5. Kết nối câu trả lời với ý nghĩa của CÁC LÁ BÀI CỤ THỂ trong trải bài.
6. Giữ giọng văn ấm áp, gần gũi, chân thành.
7. Tối đa 200 từ mỗi câu trả lời.`;

  // Build conversation history for multi-turn chat
  const chatHistory: { role: 'user' | 'model'; parts: { text: string }[] }[] = [
    { role: 'user', parts: [{ text: systemContext }] },
    { role: 'model', parts: [{ text: 'Tôi đã nắm rõ trải bài. Hãy hỏi, tôi sẽ trả lời đúng trọng tâm.' }] },
  ];

  // Add previous history (sanitized)
  for (const msg of history.slice(-8)) {
    chatHistory.push({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: sanitize(msg.content, 500) }],
    });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const enqueue = (data: object) =>
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));

      try {
        const model = await getGeminiModel();
        const chat = model.startChat({ history: chatHistory });
        const result = await chat.sendMessageStream(sanitizedMessage);

        for await (const chunk of result.stream) {
          const text = chunk.text();
          if (text) enqueue({ token: text });
        }

        enqueue({ done: true });
      } catch {
        enqueue({ token: 'Xin lỗi, tôi không thể trả lời lúc này. Vui lòng thử lại sau.' });
        enqueue({ done: true });
      }

      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
});
