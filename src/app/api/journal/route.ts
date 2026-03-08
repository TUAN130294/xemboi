import { NextResponse } from 'next/server';
import { withAuth, type AuthenticatedRequest } from '@/lib/auth/auth-middleware';
import { getD1 } from '@/lib/db/d1-client';
import { randomUUID } from 'crypto';

/** D1 row shape for journal + readings join */
interface JournalRow {
  id: string;
  user_id: string;
  reading_id: string;
  note: string | null;
  mood: string | null;
  created_at: string;
  question: string | null;
  spread_type: string | null;
}

/**
 * GET /api/journal — list journal entries with reading context (paginated)
 * Query params: page, limit, reading_id (single entry lookup)
 */
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  const userId = req.user.sub;
  const url = new URL(req.url);
  const readingId = url.searchParams.get('reading_id');
  const db = await getD1();

  // Single entry lookup by reading_id
  if (readingId) {
    const entry = await db
      .prepare('SELECT * FROM journal WHERE user_id = ? AND reading_id = ? LIMIT 1')
      .bind(userId, readingId)
      .first<JournalRow>();
    return NextResponse.json({ entry: entry ?? null });
  }

  // Paginated list with reading context
  const page = Math.max(1, parseInt(url.searchParams.get('page') ?? '1', 10));
  const limit = Math.min(50, Math.max(1, parseInt(url.searchParams.get('limit') ?? '20', 10)));
  const offset = (page - 1) * limit;

  const result = await db
    .prepare(
      `SELECT j.id, j.user_id, j.reading_id, j.note, j.mood, j.created_at,
              r.question, r.spread_type
       FROM journal j
       LEFT JOIN readings r ON r.id = j.reading_id
       WHERE j.user_id = ?
       ORDER BY j.created_at DESC
       LIMIT ? OFFSET ?`
    )
    .bind(userId, limit, offset)
    .all<JournalRow>();

  return NextResponse.json({ entries: result.results, page });
});

/**
 * POST /api/journal — create or update a journal entry (UPSERT by reading_id + user_id)
 * Body: { reading_id: string, note: string, mood: string | null }
 */
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  const userId = req.user.sub;

  let body: { reading_id?: string; note?: string; mood?: string | null };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { reading_id, note, mood } = body;
  if (!reading_id) {
    return NextResponse.json({ error: 'reading_id is required' }, { status: 400 });
  }

  const db = await getD1();

  // Check if entry already exists for this user + reading
  const existing = await db
    .prepare('SELECT id FROM journal WHERE user_id = ? AND reading_id = ? LIMIT 1')
    .bind(userId, reading_id)
    .first<{ id: string }>();

  if (existing) {
    // Update existing entry
    await db
      .prepare('UPDATE journal SET note = ?, mood = ? WHERE id = ? AND user_id = ?')
      .bind(note ?? null, mood ?? null, existing.id, userId)
      .run();
    return NextResponse.json({ id: existing.id, updated: true });
  }

  // Insert new entry
  const id = randomUUID();
  await db
    .prepare(
      'INSERT INTO journal (id, user_id, reading_id, note, mood) VALUES (?, ?, ?, ?, ?)'
    )
    .bind(id, userId, reading_id, note ?? null, mood ?? null)
    .run();

  return NextResponse.json({ id, created: true }, { status: 201 });
});
