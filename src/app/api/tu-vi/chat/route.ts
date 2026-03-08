import { NextResponse } from 'next/server';
import { withAuth, type AuthenticatedRequest } from '@/lib/auth/auth-middleware';
import { getD1 } from '@/lib/db/d1-client';
import { getGeminiModel } from '@/lib/ai/gemini-client';
import type { TuViChart } from '@/types/tuvi';

const MAX_FOLLOW_UP = 5;

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

function sanitize(raw: unknown, max = 500): string {
    if (typeof raw !== 'string') return '';
    return raw.replace(/<[^>]*>/g, '').trim().slice(0, max);
}

export const POST = withAuth(async (req: AuthenticatedRequest) => {
    const userId = req.user.sub;

    let body: { tuvi_reading_id?: string; message?: string; history?: ChatMessage[] };
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    const { tuvi_reading_id, message, history = [] } = body;

    if (!tuvi_reading_id || typeof tuvi_reading_id !== 'string') {
        return NextResponse.json({ error: 'tuvi_reading_id is required' }, { status: 400 });
    }
    if (!message || typeof message !== 'string') {
        return NextResponse.json({ error: 'message is required' }, { status: 400 });
    }

    const userMsgCount = history.filter((m) => m.role === 'user').length;
    if (userMsgCount >= MAX_FOLLOW_UP) {
        return NextResponse.json({ error: 'Đã đạt giới hạn 5 câu hỏi chuyên sâu.' }, { status: 429 });
    }

    const sanitizedMessage = sanitize(message, 300);
    const db = await getD1();

    type ReadingRow = {
        date_of_birth: string;
        birth_hour_index: number;
        gender: 'male' | 'female';
        chart_data: string;
        ai_interpretation: string | null;
    };

    const rawReading = await db
        .prepare('SELECT date_of_birth, birth_hour_index, gender, chart_data, ai_interpretation FROM tuvi_readings WHERE id = ? AND user_id = ?')
        .bind(tuvi_reading_id, userId)
        .first();

    if (!rawReading) {
        return NextResponse.json({ error: 'Reading not found' }, { status: 404 });
    }

    const reading = rawReading as unknown as ReadingRow;
    const chart: TuViChart = JSON.parse(reading.chart_data);

    const systemContext = `Bạn là chuyên gia Tử Vi Đẩu Số. Vai trò: trả lời câu hỏi follow-up từ người dùng dựa trên lá số cụ thể bên dưới.

LÁ SỐ:
- Sinh: ${reading.date_of_birth}, ${reading.gender === 'male' ? 'Nam' : 'Nữ'}
- Mệnh: ${chart.soulPalaceName}, Cục: ${chart.fiveElements}
- Các cung và sao:
${chart.palaces.map((p) => `${p.name}${p.isSoulPalace ? '(Mệnh)' : ''}${p.isBodyPalace ? '(Thân)' : ''}: ${[...p.majorStars, ...p.minorStars].map((s) => `${s.name}(${s.brightness})`).join(', ') || 'trống'}`).join('\n')}

QUY TẮC BẮT BUỘC — VI PHẠM = THẤT BẠI:
1. CÂU ĐẦU TIÊN phải trả lời TRỰC TIẾP câu hỏi. Ví dụ: nếu hỏi "tháng nào có sao X" → câu đầu tiên PHẢI là "Sao X tác động vào tháng Y, Z."
2. KHÔNG MỞ ĐẦU bằng lời chào, lời huyền bí, hay "Hỡi kẻ hữu duyên". Đi thẳng vào câu trả lời.
3. KHÔNG lặp lại nội dung luận giải ban đầu. Chỉ trả lời điều người dùng HỎI.
4. Tối đa 250 từ. Ngắn gọn, chính xác, dẫn chứng tên sao cụ thể.
5. Nếu không có đủ thông tin trong lá số để trả lời chính xác, nói thẳng "Lá số không có đủ dữ liệu về X" thay vì bịa ra.
6. Dùng **in đậm** cho tên sao, tên cung. Kết bằng 1 câu *nghiêng* ngắn.`;

    const chatHistory: { role: 'user' | 'model'; parts: { text: string }[] }[] = [
        { role: 'user', parts: [{ text: systemContext }] },
        { role: 'model', parts: [{ text: 'Đã nắm lá số. Tôi sẽ trả lời thẳng câu hỏi, không vòng vo.' }] },
    ];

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
            } catch (err) {
                console.error('[tu-vi chat error]', err);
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
