import { NextResponse } from 'next/server';
import { withAuth, type AuthenticatedRequest } from '@/lib/auth/auth-middleware';
import { getD1 } from '@/lib/db/d1-client';
import { calculateNumerology } from '@/lib/numerology/pythagorean-calculator';

/** Strip HTML tags and trim to max length */
function sanitizeString(raw: unknown, maxLen = 200): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/<[^>]*>/g, '').trim().slice(0, maxLen);
}

/** POST /api/numerology — calculate numerology numbers and persist to D1 */
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  const userId = req.user.sub;

  let body: {
    mode?: unknown;
    full_name?: unknown;
    date_of_birth?: unknown;
    partner_full_name?: unknown;
    partner_date_of_birth?: unknown;
    baby_last_name?: unknown;
    baby_gender?: unknown;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const fullName = sanitizeString(body.full_name);
  const dateOfBirth = sanitizeString(body.date_of_birth, 10);

  if (!fullName) {
    return NextResponse.json({ error: 'full_name is required' }, { status: 400 });
  }
  if (!dateOfBirth || !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
    return NextResponse.json({ error: 'date_of_birth must be YYYY-MM-DD' }, { status: 400 });
  }

  const numbers = calculateNumerology(fullName, dateOfBirth) as any;

  let mode = sanitizeString(body.mode);
  if (!mode) {
    if (body.partner_full_name) mode = 'couple';
    else if (body.baby_last_name) mode = 'naming';
    else mode = 'single';
  }
  numbers.mode = mode;

  if (mode === 'naming') {
    numbers.babyLastName = sanitizeString(body.baby_last_name);
    numbers.babyGender = sanitizeString(body.baby_gender);
  } else if (mode === 'couple' && body.partner_full_name && body.partner_date_of_birth) {
    const pName = sanitizeString(body.partner_full_name);
    const pDob = sanitizeString(body.partner_date_of_birth, 10);
    if (pName && /^\d{4}-\d{2}-\d{2}$/.test(pDob)) {
      numbers.partner = {
        fullName: pName,
        dateOfBirth: pDob,
        numbers: calculateNumerology(pName, pDob),
      };
    }
  }

  const db = await getD1();
  const id = crypto.randomUUID();

  await db
    .prepare(
      `INSERT INTO numerology_readings
        (id, user_id, full_name, date_of_birth, life_path_number, destiny_number, soul_urge_number, personality_number, calculation_result, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
    )
    .bind(
      id,
      userId,
      fullName,
      dateOfBirth,
      numbers.lifePathNumber,
      numbers.destinyNumber,
      numbers.soulUrgeNumber,
      numbers.personalityNumber,
      JSON.stringify(numbers)
    )
    .run();

  return NextResponse.json({
    id,
    mode: numbers.mode,
    life_path_number: numbers.lifePathNumber,
    destiny_number: numbers.destinyNumber,
    soul_urge_number: numbers.soulUrgeNumber,
    personality_number: numbers.personalityNumber,
    personal_year_number: numbers.personalYearNumber,
    world_year_number: numbers.worldYearNumber,
    life_path_raw: numbers.lifePathRaw,
    destiny_raw: numbers.destinyRaw,
    maturity_number: numbers.maturityNumber,
    bridge_number: numbers.bridgeNumber,
    hidden_passion_number: numbers.hiddenPassionNumber,
    rational_thought_number: numbers.rationalThoughtNumber,
    karmic_lessons: numbers.karmicLessons,
    inclusion_table: numbers.inclusionTable,
    life_cycle_1: numbers.lifeCycle1,
    life_cycle_2: numbers.lifeCycle2,
    life_cycle_3: numbers.lifeCycle3,
    pinnacle_1: numbers.pinnacle1,
    pinnacle_2: numbers.pinnacle2,
    pinnacle_3: numbers.pinnacle3,
    pinnacle_4: numbers.pinnacle4,
    pinnacle_1_end: numbers.pinnacle1End,
    pinnacle_2_end: numbers.pinnacle2End,
    pinnacle_3_end: numbers.pinnacle3End,
    challenge_1: numbers.challenge1,
    challenge_2: numbers.challenge2,
    challenge_3: numbers.challenge3,
    challenge_4: numbers.challenge4,
  });
});
