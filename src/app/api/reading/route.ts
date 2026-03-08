import { NextResponse } from 'next/server';
import { withAuth, type AuthenticatedRequest } from '@/lib/auth/auth-middleware';
import { getD1 } from '@/lib/db/d1-client';
import { drawCards } from '@/lib/tarot/draw';
import { checkRateLimit, incrementReadCount } from '@/lib/tarot/rate-limiter';
import type { SpreadType } from '@/types/reading';

const VALID_SPREAD_TYPES: SpreadType[] = ['one_card', 'three_card', 'yes_no', 'celtic_cross'];

/** Strip HTML tags and trim whitespace for input sanitization */
function sanitizeQuestion(raw: string): string {
  return raw.replace(/<[^>]*>/g, '').trim().slice(0, 500);
}

/** POST /api/reading — create a new tarot reading */
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  const userId = req.user.sub;

  let body: { spread_type?: string; question?: string; selected_indices?: number[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { spread_type, question, selected_indices } = body;

  if (!spread_type || !VALID_SPREAD_TYPES.includes(spread_type as SpreadType)) {
    return NextResponse.json(
      { error: 'spread_type must be one of: one_card, three_card, yes_no, celtic_cross' },
      { status: 400 }
    );
  }

  const sanitizedQuestion = question ? sanitizeQuestion(question) : '';

  const db = await getD1();

  // Skip rate limiting for anonymous users (no auth configured)
  if (userId !== 'anonymous') {
    const rateLimit = await checkRateLimit(db, userId);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Daily reading limit reached', remaining: 0, limit: rateLimit.limit },
        { status: 429 }
      );
    }
  }

  // Fetch all card IDs
  const cardRows = await db.prepare('SELECT id FROM cards').all<{ id: number }>();
  const cardIds = cardRows.results.map((r: { id: number }) => r.id);

  if (cardIds.length === 0) {
    return NextResponse.json({ error: 'No cards available' }, { status: 500 });
  }

  const drawnCards = drawCards(cardIds, spread_type as SpreadType, selected_indices);
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  await db
    .prepare(
      'INSERT INTO readings (id, user_id, spread_type, question, cards_drawn, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .bind(id, userId, spread_type, sanitizedQuestion, JSON.stringify(drawnCards), createdAt)
    .run();

  if (userId !== 'anonymous') {
    await incrementReadCount(db, userId);
  }

  return NextResponse.json({
    id,
    spread_type,
    question: sanitizedQuestion,
    cards_drawn: drawnCards,
    created_at: createdAt,
  });
});
