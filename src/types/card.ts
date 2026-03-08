/** Tarot card data structure matching D1 schema */
export interface Card {
  id: number;
  name_en: string;
  name_vi: string;
  arcana: 'major' | 'minor';
  suit: 'cups' | 'wands' | 'swords' | 'pentacles' | null;
  number: number;
  image_key: string;
  meaning_upright_vi: string;
  meaning_reversed_vi: string;
  meaning_upright_en: string;
  meaning_reversed_en: string;
  keywords_vi: string[];
  keywords_en: string[];
}
