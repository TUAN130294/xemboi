import { NextResponse } from 'next/server';
import { withAuth, type AuthenticatedRequest } from '@/lib/auth/auth-middleware';
import { getD1 } from '@/lib/db/d1-client';
import { MAX_HOUR_INDEX } from '@/lib/tuvi/tuvi-palace-labels';
import { validateISODate } from '@/lib/utils/date-validator';
import type { TuViChart } from '@/types/tuvi';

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

  // Validate date with calendar correctness check
  if (typeof date_of_birth !== 'string' || !date_of_birth.trim()) {
    return NextResponse.json({ error: 'date_of_birth is required' }, { status: 400 });
  }
  
  const dateValidation = validateISODate(date_of_birth);
  if (!dateValidation.valid) {
    return NextResponse.json({ error: dateValidation.error }, { status: 400 });
  }
  if (
    typeof birth_hour_index !== 'number' ||
    !Number.isInteger(birth_hour_index) ||
    birth_hour_index < 0 ||
    birth_hour_index > MAX_HOUR_INDEX
  ) {
    return NextResponse.json({ error: `birth_hour_index must be 0–${MAX_HOUR_INDEX}` }, { status: 400 });
  }
  if (gender !== 'male' && gender !== 'female') {
    return NextResponse.json({ error: 'gender must be male or female' }, { status: 400 });
  }
  
  // Validate chart_data structure (ISSUE-3: Prevent DoS/malformed data)
  if (!chart_data || typeof chart_data !== 'object' || Array.isArray(chart_data)) {
    return NextResponse.json({ error: 'chart_data must be a valid object' }, { status: 400 });
  }
  
  // Type-safe validation against TuViChart interface
  const chart = chart_data as TuViChart;
  
  // Validate required fields exist
  if (!Array.isArray(chart.palaces)) {
    return NextResponse.json({ error: 'chart_data.palaces must be an array' }, { status: 400 });
  }
  if (typeof chart.soulPalaceName !== 'string' || typeof chart.bodyPalaceName !== 'string') {
    return NextResponse.json({ error: 'chart_data must have soulPalaceName and bodyPalaceName' }, { status: 400 });
  }
  
  // Enforce reasonable limits to prevent DoS
  if (chart.palaces.length > 20) {
    return NextResponse.json({ error: 'chart_data.palaces exceeds maximum count (20)' }, { status: 400 });
  }
  
  // Validate each palace structure
  for (const palace of chart.palaces) {
    if (typeof palace.index !== 'number' || typeof palace.name !== 'string') {
      return NextResponse.json({ error: 'Invalid palace structure' }, { status: 400 });
    }
    if (!Array.isArray(palace.majorStars) || !Array.isArray(palace.minorStars)) {
      return NextResponse.json({ error: 'Palace stars must be arrays' }, { status: 400 });
    }
    // Limit stars count to prevent oversized payloads
    if (palace.majorStars.length > 20 || palace.minorStars.length > 50) {
      return NextResponse.json({ error: 'Palace stars count exceeds limits' }, { status: 400 });
    }
  }

  const db = await getD1();
  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  await db
    .prepare(
      `INSERT INTO tuvi_readings
         (id, user_id, date_of_birth, birth_hour_index, gender, chart_data, hour_scheme_version, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      id,
      userId,
      date_of_birth,
      birth_hour_index,
      gender,
      JSON.stringify(chart_data),
      2, // hour_scheme_version: 2 = 13-hour system (0-12)
      createdAt
    )
    .run();

  return NextResponse.json({ id });
});
