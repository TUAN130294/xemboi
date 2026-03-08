import { NextResponse } from 'next/server';
import { withAuth, type AuthenticatedRequest } from '@/lib/auth/auth-middleware';
import { getD1 } from '@/lib/db/d1-client';
import { getGeminiModel } from '@/lib/ai/gemini-client';
import { buildTuViPrompt, buildTuViYearlyPrompt } from '@/lib/ai/tuvi-prompt';
import type { TuViChart } from '@/types/tuvi';

type ReadingRow = {
  id: string;
  user_id: string;
  date_of_birth: string;
  birth_hour_index: number;
  gender: 'male' | 'female';
  chart_data: string;
  hour_scheme_version: number;
};

/** POST /api/tu-vi/interpret — stream Gemini AI interpretation for a Tử Vi reading via SSE */
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  const userId = req.user.sub;

  let body: { tuvi_reading_id?: unknown; mode?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { tuvi_reading_id, mode } = body;
  if (!tuvi_reading_id || typeof tuvi_reading_id !== 'string') {
    return NextResponse.json({ error: 'tuvi_reading_id is required' }, { status: 400 });
  }

  const db = await getD1();

  const raw = await db
    .prepare('SELECT id, user_id, date_of_birth, birth_hour_index, gender, chart_data, hour_scheme_version FROM tuvi_readings WHERE id = ? AND user_id = ?')
    .bind(tuvi_reading_id, userId)
    .first();

  if (!raw) {
    return NextResponse.json({ error: 'Reading not found' }, { status: 404 });
  }

  const reading = raw as unknown as ReadingRow;
  const chart: TuViChart = JSON.parse(reading.chart_data);

  // Validate hour_scheme_version (only v2 is supported)
  if (reading.hour_scheme_version !== 2) {
    return NextResponse.json({ 
      error: `Unsupported hour scheme version ${reading.hour_scheme_version}. Only version 2 is supported.` 
    }, { status: 400 });
  }
  
  // Validate hour index for v2 scheme (0-12: 13 hours including early/late Tý)
  if (reading.birth_hour_index < 0 || reading.birth_hour_index > 12) {
    return NextResponse.json({ 
      error: `Invalid hour index ${reading.birth_hour_index}. Must be 0-12.` 
    }, { status: 400 });
  }

  const prompt = (mode === 'yearly')
    ? buildTuViYearlyPrompt(reading.date_of_birth, reading.birth_hour_index, reading.gender, chart)
    : buildTuViPrompt(reading.date_of_birth, reading.birth_hour_index, reading.gender, chart);

  // Fetch model BEFORE entering the stream (preserves Cloudflare request context)
  let model: Awaited<ReturnType<typeof getGeminiModel>>;
  try {
    model = await getGeminiModel();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[tu-vi/interpret] getGeminiModel failed:', msg);
    return NextResponse.json({ error: 'AI service unavailable' }, { status: 503 });
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const enqueue = (data: object) =>
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));

      try {
        const result = await model.generateContentStream(prompt);
        let fullText = '';

        for await (const chunk of result.stream) {
          const text = chunk.text();
          if (text) {
            fullText += text;
            enqueue({ token: text });
          }
        }

        await db
          .prepare('UPDATE tuvi_readings SET ai_interpretation = ? WHERE id = ?')
          .bind(fullText, tuvi_reading_id)
          .run();

        enqueue({ done: true, reading_id: tuvi_reading_id });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error('[tu-vi/interpret] stream failed:', msg);
        enqueue({ error: 'Không thể kết nối AI. Vui lòng thử lại.' });
        enqueue({ done: true, reading_id: tuvi_reading_id });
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
