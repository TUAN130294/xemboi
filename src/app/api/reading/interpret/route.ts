import { NextResponse } from 'next/server';
import { withAuth, type AuthenticatedRequest } from '@/lib/auth/auth-middleware';
import { getD1 } from '@/lib/db/d1-client';
import { getGeminiModel } from '@/lib/ai/gemini-client';
import { buildInterpretationPrompt } from '@/lib/ai/tarot-prompt';
import { buildFallbackInterpretation } from '@/lib/ai/fallback-interpretation';
import type { D1Database } from '@cloudflare/workers-types';
import type { DrawnCard, SpreadType } from '@/types/reading';
import type { CardWithPosition } from '@/types/ai';

/** Vietnamese display names for spread types */
const SPREAD_TYPE_VI: Record<SpreadType, string> = {
  one_card: 'Một lá bài',
  three_card: 'Ba lá bài',
  yes_no: 'Có / Không',
  celtic_cross: 'Chữ thập Celtic',
};

/** Strip HTML tags and truncate to max length */
function sanitizeQuestion(raw: unknown, maxLen = 500): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/<[^>]*>/g, '').trim().slice(0, maxLen);
}

/** Fetch card details from D1 for every drawn card */
async function fetchCardsWithPositions(
  db: D1Database,
  drawn: DrawnCard[]
): Promise<CardWithPosition[]> {
  const ids = drawn.map((d) => d.card_id);
  const placeholders = ids.map(() => '?').join(', ');

  const result = await db
    .prepare(
      `SELECT id, name_vi, meaning_upright_vi, meaning_reversed_vi
       FROM cards WHERE id IN (${placeholders})`
    )
    .bind(...ids)
    .all<{ id: number; name_vi: string; meaning_upright_vi: string; meaning_reversed_vi: string }>();

  const cardMap = new Map(result.results.map((c) => [c.id, c]));

  return drawn.map((d) => {
    const card = cardMap.get(d.card_id);
    return {
      card_id: d.card_id,
      name_vi: card?.name_vi ?? `Lá bài #${d.card_id}`,
      meaning_upright_vi: card?.meaning_upright_vi ?? '',
      meaning_reversed_vi: card?.meaning_reversed_vi ?? '',
      reversed: d.reversed,
      position_label: d.position_label,
    };
  });
}

/** POST /api/reading/interpret — stream Gemini AI interpretation via SSE */
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  const userId = req.user.sub;
  let body: { reading_id?: string; is_premium?: boolean };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { reading_id, is_premium = false } = body;

  if (!reading_id || typeof reading_id !== 'string') {
    return NextResponse.json({ error: 'reading_id is required' }, { status: 400 });
  }

  const db = await getD1();

  type ReadingRow = { id: string; spread_type: SpreadType; question: string; cards_drawn: string };

  const rawReading = await db
    .prepare('SELECT * FROM readings WHERE id = ? AND user_id = ?')
    .bind(reading_id, userId)
    .first();

  if (!rawReading) {
    return NextResponse.json({ error: 'Reading not found' }, { status: 404 });
  }

  const reading = rawReading as unknown as ReadingRow;
  const drawn: DrawnCard[] = JSON.parse(reading.cards_drawn);
  const cardsWithDetails = await fetchCardsWithPositions(db, drawn);
  const question = sanitizeQuestion(reading.question);
  const spreadTypeVi = SPREAD_TYPE_VI[reading.spread_type] ?? (reading.spread_type as string);
  const prompt = buildInterpretationPrompt(question, spreadTypeVi, cardsWithDetails, is_premium);

  // Fetch model BEFORE entering the stream (preserves Cloudflare request context)
  let model: Awaited<ReturnType<typeof getGeminiModel>>;
  try {
    model = await getGeminiModel();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[interpret] getGeminiModel failed:', msg);
    // Return fallback as SSE
    const fallback = buildFallbackInterpretation(cardsWithDetails);
    const enc = new TextEncoder();
    const fb = new ReadableStream({
      start(c) {
        c.enqueue(enc.encode(`data: ${JSON.stringify({ token: fallback })}\n\n`));
        c.enqueue(enc.encode(`data: ${JSON.stringify({ done: true, reading_id })}\n\n`));
        c.close();
      },
    });
    return new Response(fb, {
      headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' },
    });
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
          .prepare('UPDATE readings SET ai_interpretation = ? WHERE id = ?')
          .bind(fullText, reading_id)
          .run();

        enqueue({ done: true, reading_id });
      } catch (err) {
        // Gemini unavailable — fall back to static card meanings
        const msg = err instanceof Error ? err.message : String(err);
        console.error('[interpret] Gemini stream failed:', msg);
        const fallback = buildFallbackInterpretation(cardsWithDetails);
        enqueue({ token: fallback });
        enqueue({ done: true, reading_id });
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
