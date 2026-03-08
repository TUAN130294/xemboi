import { type Card } from "@/types/card";

const CARD_NUMBER_SLUGS: Record<number, string> = {
  1: "ace",
  2: "two",
  3: "three",
  4: "four",
  5: "five",
  6: "six",
  7: "seven",
  8: "eight",
  9: "nine",
  10: "ten",
  11: "page",
  12: "knight",
  13: "queen",
  14: "king",
};

const MAJOR_SLUGS: Record<number, string> = {
  0: "fool",
  1: "magician",
  2: "high-priestess",
  3: "empress",
  4: "emperor",
  5: "hierophant",
  6: "lovers",
  7: "chariot",
  8: "strength",
  9: "hermit",
  10: "wheel-of-fortune",
  11: "justice",
  12: "hanged-man",
  13: "death",
  14: "temperance",
  15: "devil",
  16: "tower",
  17: "star",
  18: "moon",
  19: "sun",
  20: "judgement",
  21: "world",
};

/** Build the /cards/ image path for a given card */
export function getCardImagePath(card: Card): string {
  const num = String(card.number).padStart(2, "0");

  if (card.arcana === "major") {
    const slug = MAJOR_SLUGS[card.number] ?? "unknown";
    return `/cards/major/${num}-${slug}.jpg`;
  }

  const slug = CARD_NUMBER_SLUGS[card.number] ?? "unknown";
  return `/cards/minor/${card.suit}/${num}-${slug}.jpg`;
}
