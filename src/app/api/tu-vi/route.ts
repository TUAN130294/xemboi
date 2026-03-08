import { NextResponse } from 'next/server';
import { withAuth, type AuthenticatedRequest } from '@/lib/auth/auth-middleware';
import { getD1 } from '@/lib/db/d1-client';

/** POST /api/tu-vi — save a new Tử Vi reading with pre-generated chart data */
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  const userId = req.user.sub;

  let body: {
    date_of_birth?: unknown;
    birth_hour_index?: unknown;
    gender?: unknown;
    chart_data?: unknown;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { date_of_birth, birth_hour_index, gender, chart_data } = body;

  // Validate inputs
  if (typeof date_of_birth !== 'string' || !date_of_birth.trim()) {
    return NextResponse.json({ error: 'date_of_birth is required' }, { status: 400 });
  }
  if (
    typeof birth_hour_index !== 'number' ||
    !Number.isInteger(birth_hour_index) ||
    birth_hour_index < 0 ||
    birth_hour_index > 11
  ) {
    return NextResponse.json({ error: 'birth_hour_index must be 0–11' }, { status: 400 });
  }
  if (gender !== 'male' && gender !== 'female') {
    return NextResponse.json({ error: 'gender must be male or female' }, { status: 400 });
  }
  if (!chart_data || typeof chart_data !== 'object') {
    return NextResponse.json({ error: 'chart_data is required' }, { status: 400 });
  }

  const db = await getD1();
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  await db
    .prepare(
      `INSERT INTO tuvi_readings
         (id, user_id, date_of_birth, birth_hour_index, gender, chart_data, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      id,
      userId,
      date_of_birth,
      birth_hour_index,
      gender,
      JSON.stringify(chart_data),
      createdAt
    )
    .run();

  return NextResponse.json({ id });
});
