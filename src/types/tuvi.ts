export interface TuViPalace {
  index: number;       // 0-11 (palace index, not hour index)
  name: string;        // Vietnamese palace name
  majorStars: { name: string; brightness: string }[];
  minorStars: { name: string; brightness: string }[];
  isBodyPalace: boolean;
  isSoulPalace: boolean;
}

export interface TuViChart {
  palaces: TuViPalace[];
  soulPalaceName: string;  // Vietnamese name of soul palace
  bodyPalaceName: string;  // Vietnamese name of body palace
  fiveElements: string;    // Cục (五行局) in Vietnamese, e.g. "Kim Tứ Cục"
  napAm: string;           // Nạp Âm (纳音) in Vietnamese, e.g. "Kiếm Phong Kim"
  yearCanChi: string;      // Year Can Chi in Chinese, e.g. "癸酉"
}

export type TuViPhase = 'input' | 'generating' | 'chart_ready' | 'interpreting' | 'complete';
