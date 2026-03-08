// NOTE: client-side only — iztro uses browser APIs and must NOT be imported in API routes
import { astro } from 'iztro';
import type { TuViChart, TuViPalace } from '@/types/tuvi';
import {
  PALACE_VI_NAMES,
  MAJOR_STAR_VI_NAMES,
  FIVE_ELEMENTS_VI,
} from './tuvi-palace-labels';
import { getNapAm } from './nap-am';
import { parseISODate } from '@/lib/utils/date-validator';

/** Minimal shape we read from iztro palace objects */
interface IztroPalace {
  index: number;
  name: string;
  isBodyPalace: boolean;
  isOriginalPalace: boolean;
  majorStars: { name: string; brightness?: string }[];
  minorStars: { name: string; brightness?: string }[];
}

/** Map a single iztro palace to our TuViPalace shape (soul flag set later) */
function mapPalace(p: IztroPalace): TuViPalace {
  return {
    index: p.index,
    name: PALACE_VI_NAMES[p.name] ?? p.name,
    majorStars: p.majorStars.map((s) => ({
      name: MAJOR_STAR_VI_NAMES[s.name] ?? s.name,
      brightness: s.brightness ?? '',
    })),
    // preserve all minor stars — UI layer applies display cap
    minorStars: p.minorStars.map((s) => ({
      name: s.name,
      brightness: s.brightness ?? '',
    })),
    isBodyPalace: p.isBodyPalace,
    isSoulPalace: false, // patched below
  };
}

/**
 * Generate a TuViChart from solar birth date, hour index and gender.
 *
 * @param solarDate  ISO date string, e.g. "1995-09-16"
 * @param hourIndex  0–12 earthly-branch index (Tý đầu=0 … Tý cuối=12)
 * @param gender     'male' | 'female'
 */
export function generateTuViChart(
  solarDate: string,
  hourIndex: number,
  gender: 'male' | 'female'
): TuViChart {
  const genderChar = gender === 'male' ? '男' : '女';

  // Parse and validate ISO date with calendar correctness check
  // This rejects impossible dates like 2023-02-31, non-leap 2023-02-29, etc.
  const { year, month, day } = parseISODate(solarDate);
  
  // Convert to iztro format "2000-8-16" (no leading zeros)
  const iztroDate = `${year}-${month}-${day}`;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const astrolabe = astro.bySolar(iztroDate, hourIndex, genderChar) as any;

  const rawPalaces: IztroPalace[] = astrolabe.palaces;
  const palaces = rawPalaces.map(mapPalace);

  // Mark soul palace — 命宫 is always the life/soul palace in Zi Wei
  const soulIdx = rawPalaces.findIndex((p) => p.name === '命宫');
  if (soulIdx !== -1) palaces[soulIdx].isSoulPalace = true;

  const soulRaw = soulIdx !== -1 ? rawPalaces[soulIdx] : rawPalaces[0];
  const bodyRaw = rawPalaces.find((p) => p.isBodyPalace);

  // Extract year Can Chi for Nạp Âm calculation
  const yearlyCanChi: [string, string] = astrolabe.rawDates?.chineseDate?.yearly ?? ['', ''];
  const yearCanChiStr = yearlyCanChi[0] + yearlyCanChi[1];
  const napAm = getNapAm(yearlyCanChi);

  return {
    palaces,
    soulPalaceName: PALACE_VI_NAMES[soulRaw?.name ?? ''] ?? 'Mệnh',
    bodyPalaceName: PALACE_VI_NAMES[bodyRaw?.name ?? ''] ?? '',
    fiveElements: FIVE_ELEMENTS_VI[astrolabe.fiveElementsClass ?? ''] ?? (astrolabe.fiveElementsClass ?? ''),
    napAm,
    yearCanChi: yearCanChiStr,
  };
}
