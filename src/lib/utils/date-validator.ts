/**
 * Strict ISO date validation with calendar correctness check.
 * Rejects impossible dates like 2023-02-31, non-leap 2023-02-29, etc.
 */
export function validateISODate(dateStr: string): { valid: boolean; error?: string } {
  // Check format: YYYY-MM-DD
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { valid: false, error: 'Invalid format: expected YYYY-MM-DD' };
  }

  const parts = dateStr.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  // Check numeric conversion succeeded
  if (isNaN(year) || isNaN(month) || isNaN(day)) {
    return { valid: false, error: 'Invalid date: non-numeric values' };
  }

  // Check year bounds (reasonable range)
  if (year < 1900 || year > 2100) {
    return { valid: false, error: `Invalid year: ${year} (must be 1900-2100)` };
  }

  // Check month bounds
  if (month < 1 || month > 12) {
    return { valid: false, error: `Invalid month: ${month} (must be 1-12)` };
  }

  // Check day bounds
  if (day < 1 || day > 31) {
    return { valid: false, error: `Invalid day: ${day} (must be 1-31)` };
  }

  // Calendar correctness check via Date.UTC round-trip
  // This catches: Feb 31, Apr 31, non-leap Feb 29, etc.
  const timestamp = Date.UTC(year, month - 1, day);
  const roundTrip = new Date(timestamp);
  
  if (
    roundTrip.getUTCFullYear() !== year ||
    roundTrip.getUTCMonth() !== month - 1 ||
    roundTrip.getUTCDate() !== day
  ) {
    return { valid: false, error: `Invalid calendar date: ${dateStr} does not exist` };
  }

  return { valid: true };
}

/**
 * Parse and validate ISO date, returning numeric components.
 * Throws on invalid date.
 */
export function parseISODate(dateStr: string): { year: number; month: number; day: number } {
  const validation = validateISODate(dateStr);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const parts = dateStr.split('-');
  return {
    year: Number(parts[0]),
    month: Number(parts[1]),
    day: Number(parts[2]),
  };
}
