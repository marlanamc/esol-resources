/**
 * "Which word?" listening game: a sentence with a blank where BOTH words of a
 * minimal pair make sense. The audio says one version; the learner picks the
 * word they heard. Nothing on screen gives the answer away (no spelling of the
 * spoken word until after they answer).
 *
 * Recordings: public/audio/pronunciation-which-word/<item id>-<0|1>.mp3, made by
 * scripts/content/generate-which-word-audio.ts. Word 0 / word 1 match `words`.
 *
 * Avoid pairs where a mispronounced word is a swear word (sheet, beach, piece).
 */

export type WhichWordContrast = "short-i-long-e" | "b-v";

export interface WhichWordOption {
  word: string;
  /** Sound label shown after answering, e.g. "Short i". */
  sound: string;
}

export interface WhichWordItem {
  id: string;
  contrast: WhichWordContrast;
  /** Sentence with "___" where the word goes. */
  template: string;
  words: [WhichWordOption, WhichWordOption];
}

export interface WhichWordContent {
  type: "pronunciation-listening";
  mode: "which-word";
  title: string;
  instructions: string;
  roundSize: number;
  items: WhichWordItem[];
}

export const WHICH_WORD_TIPS: Record<WhichWordContrast, Record<string, string>> = {
  "short-i-long-e": {
    "Short i": "Short i is quick and relaxed: sit, ship.",
    "Long e": "Long e is held longer, with a smile: seat, sheep.",
  },
  "b-v": {
    B: "B: both lips close, then pop open.",
    V: "V: top teeth touch your bottom lip, and it buzzes.",
  },
};

const sie = (id: string, template: string, shortI: string, longE: string): WhichWordItem => ({
  id,
  contrast: "short-i-long-e",
  template,
  words: [
    { word: shortI, sound: "Short i" },
    { word: longE, sound: "Long e" },
  ],
});

const bv = (id: string, template: string, b: string, v: string): WhichWordItem => ({
  id,
  contrast: "b-v",
  template,
  words: [
    { word: b, sound: "B" },
    { word: v, sound: "V" },
  ],
});

export const WHICH_WORD_ITEMS: WhichWordItem[] = [
  sie("ship-sheep", "Look at that big ___!", "ship", "sheep"),
  sie("fill-feel", "Can you ___ it?", "fill", "feel"),
  sie("live-leave", "They want to ___ here.", "live", "leave"),
  sie("hill-heel", "The ___ is too high.", "hill", "heel"),
  sie("slip-sleep", "Don't ___ on the floor.", "slip", "sleep"),
  sie("hit-heat", "Did you ___ it?", "hit", "heat"),
  bv("curb-curve", "I need to fix the ___.", "curb", "curve"),
  bv("boat-vote", "The ___ was close.", "boat", "vote"),
  bv("base-vase", "The ___ is broken.", "base", "vase"),
  bv("bet-vet", "That's a good ___.", "bet", "vet"),
  bv("ban-van", "We have a new ___.", "ban", "van"),
  bv("best-vest", "That's the ___ I have.", "best", "vest"),
];

/** Week 13 review: Short i vs Long e + B vs V. */
export const WHICH_WORD_WEEK13_CONTENT: WhichWordContent = {
  type: "pronunciation-listening",
  mode: "which-word",
  title: "Which word? Short i, Long e, B and V",
  instructions: "Play the sentence. Which word do you hear?",
  roundSize: 10,
  items: WHICH_WORD_ITEMS,
};

export function fillTemplate(template: string, word: string): string {
  return template.replace("___", word);
}

export function whichWordAudioPath(itemId: string, wordIndex: 0 | 1): string {
  return `/audio/pronunciation-which-word/${itemId}-${wordIndex}.mp3`;
}

export function isWhichWordContent(value: unknown): value is WhichWordContent {
  return (
    !!value &&
    typeof value === "object" &&
    (value as { mode?: unknown }).mode === "which-word" &&
    Array.isArray((value as { items?: unknown }).items)
  );
}
