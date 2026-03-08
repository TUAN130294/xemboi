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

/** GET /api/readings — paginated list of readings for the authenticated user */
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  const userId = req.user.sub;
  const url = new URL(req.url);

  const page = Math.max(1, parseInt(url.searchParams.get('page') ?? '1', 10));
  const limit = Math.min(50, Math.max(1, parseInt(url.searchParams.get('limit') ?? '20', 10)));
  const offset = (page - 1) * limit;

  const db = await getD1();

  const [rowsResult, countResult] = await Promise.all([
    db
      .prepare(
        'SELECT * FROM readings WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
      )
      .bind(userId, limit, offset)
      .all<ReadingRow>(),
    db
      .prepare('SELECT COUNT(*) as total FROM readings WHERE user_id = ?')
      .bind(userId)
      .first<{ total: number }>(),
  ]);

  const readings = rowsResult.results.map((row: ReadingRow) => {
    let cardsDrawn: DrawnCard[] = [];
    try {
      cardsDrawn = JSON.parse(row.cards_drawn);
    } catch {
      cardsDrawn = [];
    }

    return {
      id: row.id,
      user_id: row.user_id,
      spread_type: row.spread_type,
      question: row.question,
      cards_drawn: cardsDrawn,
      ai_interpretation: row.ai_interpretation ?? undefined,
      created_at: row.created_at,
    };
  });

  return NextResponse.json({
    readings,
    page,
    total: countResult?.total ?? 0,
  });
});
