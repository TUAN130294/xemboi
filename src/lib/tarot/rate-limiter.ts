import type { D1Database } from '@cloudflare/workers-types';

const FREE_DAILY_LIMIT = 3;

/** Check whether a user has remaining free reads for today */
export async function checkRateLimit(
  db: D1Database,
  userId: string
): Promise<{ allowed: boolean; remaining: number; limit: number }> {
  const today = new Date().toISOString().split('T')[0];
  const row = await db
    .prepare('SELECT count FROM daily_reads WHERE user_id = ? AND date = ?')
    .bind(userId, today)
    .first<{ count: number }>();
  const current = row?.count ?? 0;
  return {
    allowed: current < FREE_DAILY_LIMIT,
    remaining: Math.max(0, FREE_DAILY_LIMIT - current),
    limit: FREE_DAILY_LIMIT,
  };
}

/** Upsert daily read count — increments or inserts with count = 1 */
export async function incrementReadCount(
  db: D1Database,
  userId: string
): Promise<void> {
  const today = new Date().toISOString().split('T')[0];
  await db
    .prepare(
      'INSERT INTO daily_reads (user_id, date, count) VALUES (?, ?, 1) ' +
        'ON CONFLICT(user_id, date) DO UPDATE SET count = count + 1'
    )
    .bind(userId, today)
    .run();
}
