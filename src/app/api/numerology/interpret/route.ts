import { withAuth, type AuthenticatedRequest } from '@/lib/auth/auth-middleware';
import { getD1 } from '@/lib/db/d1-client';
import { getGeminiModel } from '@/lib/ai/gemini-client';
import { buildNumerologyPrompt } from '@/lib/ai/numerology-prompt';
import { buildNumerologyYearlyPrompt } from '@/lib/ai/numerology-yearly-prompt';
import { buildNumerologyCouplePrompt } from '@/lib/ai/numerology-couple-prompt';
import { buildNumerologyNamingPrompt } from '@/lib/ai/numerology-naming-prompt';
import type { NumerologyNumbers } from '@/types/numerology';
import { NextResponse } from 'next/server';

type NumerologyRow = {
  id: string;
  user_id: string;
  full_name: string;
  date_of_birth: string;
  life_path_number: number;
  destiny_number: number;
  soul_urge_number: number;
  personality_number: number;
  personal_year_number: number;
  world_year_number: number;
  calculation_result: string; // full JSON blob
};

/** POST /api/numerology/interpret — stream Gemini AI interpretation via SSE */
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  const userId = req.user.sub;

  let body: { numerology_reading_id?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { numerology_reading_id } = body;
  if (!numerology_reading_id || typeof numerology_reading_id !== 'string') {
    return NextResponse.json({ error: 'numerology_reading_id is required' }, { status: 400 });
  }

  const db = await getD1();

  const row = await db
    .prepare('SELECT * FROM numerology_readings WHERE id = ? AND user_id = ?')
    .bind(numerology_reading_id, userId)
    .first<NumerologyRow>();

  if (!row) {
    return NextResponse.json({ error: 'Reading not found' }, { status: 404 });
  }

  // Load full numbers from stored JSON (includes new fields like lifePathRaw, maturityNumber)
  let numbers: NumerologyNumbers;
  try {
    numbers = JSON.parse(row.calculation_result) as NumerologyNumbers;
    // Fallback: ensure required scalar fields exist from column values
    numbers.lifePathNumber = numbers.lifePathNumber ?? row.life_path_number;
    numbers.destinyNumber = numbers.destinyNumber ?? row.destiny_number;
    numbers.soulUrgeNumber = numbers.soulUrgeNumber ?? row.soul_urge_number;
    numbers.personalityNumber = numbers.personalityNumber ?? row.personality_number;
  } catch {
    // Legacy row without full JSON — build minimal object
    numbers = {
      lifePathNumber: row.life_path_number,
      destinyNumber: row.destiny_number,
      soulUrgeNumber: row.soul_urge_number,
      personalityNumber: row.personality_number,
      personalYearNumber: row.personal_year_number ?? 1,
      worldYearNumber: row.world_year_number ?? 9,
      lifePathRaw: row.life_path_number,
      destinyRaw: row.destiny_number,
      maturityNumber: ((row.life_path_number + row.destiny_number - 2) % 9) + 1,
    } as NumerologyNumbers;
  }

  const numAny = numbers as any;
  let prompt = '';
  if (numAny.mode === 'naming') {
    prompt = buildNumerologyNamingPrompt(
      numAny.babyLastName,
      row.date_of_birth,
      numAny.babyGender,
      numAny
    );
  } else if (numAny.mode === 'couple' || numAny.partner) {
    prompt = buildNumerologyCouplePrompt(
      row.full_name,
      row.date_of_birth,
      numAny,
      numAny.partner.fullName,
      numAny.partner.dateOfBirth,
      numAny.partner.numbers
    );
  } else if (numAny.mode === 'yearly') {
    prompt = buildNumerologyYearlyPrompt(row.full_name, row.date_of_birth, numbers);
  } else {
    prompt = buildNumerologyPrompt(row.full_name, row.date_of_birth, numbers);
  }

  // Fetch model BEFORE entering the stream (preserves Cloudflare request context)
  let model: Awaited<ReturnType<typeof getGeminiModel>>;
  try {
    model = await getGeminiModel();
  } catch (err) {
    console.error('[numerology interpret] getGeminiModel failed:', err instanceof Error ? err.message : String(err));
    return NextResponse.json({ error: 'AI service unavailable' }, { status: 503 });
  }

  const encoder = new TextEncoder();
  const readingId = numerology_reading_id;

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
          .prepare('UPDATE numerology_readings SET ai_interpretation = ? WHERE id = ?')
          .bind(fullText, readingId)
          .run();

        enqueue({ done: true, reading_id: readingId });
      } catch (err) {
        console.error('[numerology interpret]', err instanceof Error ? err.message : String(err));
        enqueue({ done: true, reading_id: readingId });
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
