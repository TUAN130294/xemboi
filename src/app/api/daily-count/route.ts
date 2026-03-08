import { NextResponse } from 'next/server';
import { withAuth, type AuthenticatedRequest } from '@/lib/auth/auth-middleware';
import { getD1 } from '@/lib/db/d1-client';
import { checkRateLimit } from '@/lib/tarot/rate-limiter';

/** GET /api/daily-count — return today's read count and remaining allowance */
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  const userId = req.user.sub;
  const db = await getD1();
  const result = await checkRateLimit(db, userId);
  return NextResponse.json(result);
});
