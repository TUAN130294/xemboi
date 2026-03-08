import { NextResponse } from 'next/server';
import { withAuth, type AuthenticatedRequest } from '@/lib/auth/auth-middleware';
import { getD1 } from '@/lib/db/d1-client';
import type { DrawnCard, SpreadType } from '@/types/reading';

/** D1 row shape for readings table */
interface ReadingRow {
  id: string;
  user_id: string;
  spread_type: SpreadType;
  question: string;
  cards_drawn: string;
  ai_interpretation: string | null;
  created_at: string;
}

/** GET /api/reading/:id — fetch a single reading owned by the authenticated user */
export const GET = withAuth(async (req: AuthenticatedRequest, ctx) => {
  const userId = req.user.sub;
  const { id } = await ctx.params;

  if (!id) {
    return NextResponse.json({ error: 'Reading ID is required' }, { status: 400 });
  }

  const db = await getD1();
  const row = await db
    .prepare('SELECT * FROM readings WHERE id = ? AND user_id = ?')
    .bind(id, userId)
    .first<ReadingRow>();

  if (!row) {
    return NextResponse.json({ error: 'Reading not found' }, { status: 404 });
  }

  let cardsDrawn: DrawnCard[] = [];
  try {
    cardsDrawn = JSON.parse(row.cards_drawn);
  } catch {
    return NextResponse.json({ error: 'Corrupted reading data' }, { status: 500 });
  }

  return NextResponse.json({
    id: row.id,
    user_id: row.user_id,
    spread_type: row.spread_type,
    question: row.question,
    cards_drawn: cardsDrawn,
    ai_interpretation: row.ai_interpretation ?? undefined,
    created_at: row.created_at,
  });
});
