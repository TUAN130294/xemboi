import type { SpreadPosition, SpreadType } from '@/types/reading';

/** All spread position definitions with Vietnamese and English labels */
export const SPREAD_POSITIONS: Record<SpreadType, SpreadPosition[]> = {
  one_card: [
    { index: 0, label_vi: 'Thông điệp chính', label_en: 'Main Message' },
  ],

  three_card: [
    { index: 0, label_vi: 'Quá khứ', label_en: 'Past' },
    { index: 1, label_vi: 'Hiện tại', label_en: 'Present' },
    { index: 2, label_vi: 'Tương lai', label_en: 'Future' },
  ],

  yes_no: [
    { index: 0, label_vi: 'Câu trả lời', label_en: 'Answer' },
  ],

  celtic_cross: [
    { index: 0, label_vi: 'Hiện tại',           label_en: 'Present' },
    { index: 1, label_vi: 'Thử thách',           label_en: 'Challenge' },
    { index: 2, label_vi: 'Nền tảng',            label_en: 'Foundation' },
    { index: 3, label_vi: 'Quá khứ',             label_en: 'Past' },
    { index: 4, label_vi: 'Vương miện',          label_en: 'Crown' },
    { index: 5, label_vi: 'Tương lai gần',       label_en: 'Near Future' },
    { index: 6, label_vi: 'Bản thân',            label_en: 'Self' },
    { index: 7, label_vi: 'Môi trường',          label_en: 'Environment' },
    { index: 8, label_vi: 'Hy vọng & Sợ hãi',   label_en: 'Hopes & Fears' },
    { index: 9, label_vi: 'Kết quả',             label_en: 'Outcome' },
  ],
};

/** Get required card count for a given spread type */
export function getCardCount(spreadType: SpreadType): number {
  return SPREAD_POSITIONS[spreadType].length;
}

/** Spread metadata — name, description, card count, premium flag */
export const SPREAD_CONFIGS: Record<
  SpreadType,
  { name_vi: string; card_count: number; description: string; premium: boolean }
> = {
  one_card: {
    name_vi: 'Một lá bài',
    card_count: 1,
    description: 'Thông điệp nhanh cho ngày hôm nay',
    premium: false,
  },
  three_card: {
    name_vi: 'Ba lá bài',
    card_count: 3,
    description: 'Quá khứ – Hiện tại – Tương lai',
    premium: false,
  },
  yes_no: {
    name_vi: 'Có / Không',
    card_count: 1,
    description: 'Câu trả lời nhanh cho một câu hỏi',
    premium: false,
  },
  celtic_cross: {
    name_vi: 'Celtic Cross',
    card_count: 10,
    description: 'Trải bài chuyên sâu 10 lá bài',
    premium: true,
  },
};
