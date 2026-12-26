import { shuffleArray } from "@/lib/shared/shuffle";
import { NUMBER_FLOORS, TONE_NAME, type NumberFloor } from "./floors";
import {
  DAYS_IN_MONTH,
  MAX_NUMBER,
  MONTHS,
  formatNumber,
  formatPrice,
  groupWithName,
  groupWords,
  numberToWords,
  withCommas,
  ordinalSuffix,
  ordinalWords,
  priceWords,
  splitGroups,
  yearWords,
} from "./words";

export type Rng = () => number;

export type QuestionType =
  | "listen"
  | "read"
  | "tiles"
  | "name-group"
  | "bigger"
  | "write-group"
  | "write-words"
  | "write-digits";

export const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  listen: "Listen & tap",
  read: "Read & pick",
  tiles: "Word tiles",
  "name-group": "Name the comma",
  bigger: "Which is bigger?",
  "write-group": "Writing",
  "write-words": "Writing",
  "write-digits": "Writing",
};

/** What the question shows above the answers. */
export type Display =
  /** A whole number in flip digits, grouped by commas, with family labels. */
  | { kind: "number"; n: number; highlight?: number; labels?: boolean }
  /** Literal text in flip digits: "$4.99", "1999", "May 22". */
  | { kind: "flaps"; text: string }
  /** A number written in words. */
  | { kind: "words"; text: string }
  /** Listening: blank flip digits and a big speaker. */
  | { kind: "hidden" }
  /** Nothing above the answers (the prompt says it all). */
  | { kind: "none" }
  /** A practice check with the amount in the box. */
  | { kind: "check"; payee: string; dollars: number };

export interface ChoiceOption {
  value: string;
  label: string;
  /** Show the label in flip-digit type (numbers), not body text (words). */
  mono?: boolean;
}

interface BaseQuestion {
  id: string;
  type: QuestionType;
  floorId: string;
  prompt: string;
  display: Display;
  /** Text read aloud by the speaker button. */
  speak?: string;
  /** Shown after answering: "3,450,000 = three million four hundred fifty thousand". */
  explain: string;
  /** The right answer as shown on screen, when it differs from the checked text (commas). */
  shownAnswer?: string;
}

export interface ChoiceQuestion extends BaseQuestion {
  kind: "choice";
  options: ChoiceOption[];
  answer: string;
}

export interface TilesQuestion extends BaseQuestion {
  kind: "tiles";
  /** Every tile in the bank, shuffled (answer tiles + a few wrong ones). */
  tiles: string[];
  answer: string[];
}

export interface WriteQuestion extends BaseQuestion {
  kind: "write";
  check: "words" | "digits";
  accepted: string[];
  /** Label above the input. */
  label: string;
  /** Words shown before the input, e.g. "three million,". */
  before?: string;
  /** Words shown after the input, e.g. "and 00/100 dollars". */
  after?: string;
  inputMode: "text" | "numeric";
}

export type NumberQuestion = ChoiceQuestion | TilesQuestion | WriteQuestion;

export const isWriting = (q: NumberQuestion): q is WriteQuestion => q.kind === "write";

export const ROUND_SIZE = 8;
export const WARM_UP_SIZE = 4;
export const CHECK_ROUND_SIZE = 6;
export const FINAL_ROUND_SIZE = NUMBER_FLOORS.length;

// ---------------------------------------------------------------- random helpers

const randInt = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
const pick = <T>(rng: Rng, items: readonly T[]): T => items[Math.floor(rng() * items.length)]!;

export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  return shuffleArray(items, rng);
}

/** A 0-999 group that reads well: often round, sometimes not. */
function niceGroup(rng: Rng, min = 0): number {
  const roll = rng();
  let v: number;
  if (roll < 0.3) v = randInt(rng, 1, 9) * 100;
  else if (roll < 0.6) v = randInt(rng, 1, 99) * 10;
  else if (roll < 0.8) v = randInt(rng, 1, 99);
  else v = randInt(rng, 101, 999);
  return Math.max(min, v);
}

// ---------------------------------------------------------------- numbers per floor

type NumberFloorId = "zero-to-99" | "hundreds" | "thousands" | "hundred-thousands" | "millions" | "billions" | "trillions";

const NUMBER_RANGE: Record<NumberFloorId, [number, number]> = {
  "zero-to-99": [0, 99],
  hundreds: [100, 999],
  thousands: [1_000, 99_999],
  "hundred-thousands": [100_000, 999_999],
  millions: [1_000_000, 999_999_999],
  billions: [1_000_000_000, 999_999_999_999],
  trillions: [1_000_000_000_000, MAX_NUMBER],
};

/** A random number for a floor, kept to two or three spoken groups so it stays readable. */
function generateNumberForFloor(floorId: NumberFloorId, rng: Rng): number {
  switch (floorId) {
    case "zero-to-99":
      return rng() < 0.75 ? randInt(rng, 21, 99) : randInt(rng, 0, 20);
    case "hundreds": {
      const h = randInt(rng, 1, 9) * 100;
      const roll = rng();
      return h + (roll < 0.3 ? randInt(rng, 1, 9) : roll < 0.5 ? randInt(rng, 1, 9) * 10 : randInt(rng, 11, 99));
    }
    case "thousands": {
      const t = rng() < 0.4 ? randInt(rng, 1, 9) : randInt(rng, 10, 99);
      const roll = rng();
      return t * 1000 + (roll < 0.25 ? 0 : roll < 0.6 ? randInt(rng, 1, 9) * 100 : randInt(rng, 1, 999));
    }
    case "hundred-thousands": {
      const t = niceGroup(rng, 100);
      const roll = rng();
      return t * 1000 + (roll < 0.5 ? 0 : roll < 0.8 ? randInt(rng, 1, 9) * 100 : randInt(rng, 1, 999));
    }
    case "millions": {
      const m = rng() < 0.5 ? randInt(rng, 1, 9) : niceGroup(rng, 10);
      return m * 1_000_000 + (rng() < 0.75 ? niceGroup(rng) * 1000 : 0) + (rng() < 0.2 ? randInt(rng, 1, 9) * 100 : 0);
    }
    case "billions": {
      const b = rng() < 0.5 ? randInt(rng, 1, 9) : niceGroup(rng, 10);
      return b * 1_000_000_000 + (rng() < 0.8 ? niceGroup(rng) * 1_000_000 : 0);
    }
    case "trillions": {
      const t = rng() < 0.6 ? randInt(rng, 1, 9) : randInt(rng, 10, 99);
      return t * 1_000_000_000_000 + (rng() < 0.8 ? niceGroup(rng) * 1_000_000_000 : 0);
    }
  }
}

// ---------------------------------------------------------------- fixed pools (recorded audio)

/**
 * Every number, year and date the game says out loud comes from a fixed pool,
 * so each one has a recorded ElevenLabs clip (public/audio/number-tower, on Blob,
 * made by scripts/number-tower/generate-audio.ts). The pools are drawn once
 * from the generators above with a fixed seed, so they keep the same mix.
 */
function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawPool<T>(size: number, seed: number, make: (rng: Rng) => T, key: (x: T) => string = String): T[] {
  const rng = seededRng(seed);
  const seen = new Map<string, T>();
  for (let tries = 0; seen.size < size && tries < size * 50; tries++) {
    const x = make(rng);
    if (!seen.has(key(x))) seen.set(key(x), x);
  }
  return [...seen.values()];
}

export const NUMBER_POOL_SIZE = 36;

export const NUMBER_POOLS: Record<NumberFloorId, number[]> = Object.fromEntries(
  (Object.keys(NUMBER_RANGE) as NumberFloorId[]).map((id, i) => [
    id,
    drawPool(NUMBER_POOL_SIZE, 1000 + i, (rng) => generateNumberForFloor(id, rng)).sort((a, b) => a - b),
  ])
) as Record<NumberFloorId, number[]>;

/** A number for a floor, from its recorded pool. */
export function numberForFloor(floorId: NumberFloorId, rng: Rng): number {
  return pick(rng, NUMBER_POOLS[floorId]);
}

const TEEN_TY: Record<number, number> = { 13: 30, 14: 40, 15: 50, 16: 60, 17: 70, 18: 80, 19: 90, 30: 13, 40: 14, 50: 15, 60: 16, 70: 17, 80: 18, 90: 19 };

/**
 * Wrong answers built from real mistakes: -teen vs -ty, the wrong comma name
 * (thousand vs million), a group in the wrong place, a digit moved.
 */
export function numberDistractors(n: number, count: number, rng: Rng, range: [number, number] = [0, MAX_NUMBER]): number[] {
  const groups = splitGroups(n);
  const candidates: number[] = [];
  const place = (i: number) => 1000 ** (groups.length - 1 - i);

  groups.forEach((g, i) => {
    const lastTwo = g.value % 100;
    if (TEEN_TY[lastTwo] !== undefined) candidates.push(n + (TEEN_TY[lastTwo]! - lastTwo) * place(i));
    if (g.value >= 10 && g.value % 10 === 0 && g.value < 100) candidates.push(n - g.value * place(i) + (g.value / 10) * place(i));
  });
  candidates.push(n * 1000, n * 10);
  if (n % 1000 === 0) candidates.push(n / 1000);
  if (n % 10 === 0) candidates.push(n / 10);
  // Move the second group one place to the right (3,450,000 → 3,000,450).
  if (groups.length >= 3 && groups[1]!.value > 0) candidates.push(n - groups[1]!.value * place(1) + groups[1]!.value * place(2));
  // Swap two digits inside the first group (45 → 54).
  const first = groups[0]!;
  if (first.value >= 10) {
    const s = String(first.value);
    const swapped = Number(s[1] + s[0] + s.slice(2));
    candidates.push(n - first.value * place(0) + swapped * place(0));
  }
  // A nearby value in one group (no borrowing, so it still reads cleanly).
  for (let k = 0; k < 6; k++) {
    const i = randInt(rng, 0, groups.length - 1);
    const delta = pick(rng, [1, 2, 10, 20, 100]) * (rng() < 0.5 ? -1 : 1);
    const next = groups[i]!.value + delta;
    if (next >= (i === 0 ? 1 : 0) && next <= 999) candidates.push(n + delta * place(i));
  }

  const seen = new Set<number>([n]);
  const out: number[] = [];
  for (const c of shuffle(candidates, rng)) {
    if (!Number.isSafeInteger(c) || c < range[0] || c > range[1] || seen.has(c)) continue;
    seen.add(c);
    out.push(c);
    if (out.length === count) break;
  }
  // Fallback: the next numbers up, then down (never loops forever).
  for (let step = 1; out.length < count && step < 1000; step++) {
    for (const c of [n + step, n - step]) {
      if (out.length < count && c >= range[0] && c <= range[1] && !seen.has(c)) {
        seen.add(c);
        out.push(c);
      }
    }
  }
  return out;
}

/** "four hundred fifty thousand" → "four hundred fifty thousands" (a wrong option worth seeing). */
function pluralMistake(words: string): string | null {
  const replaced = words.replace(/\b(hundred|thousand|million|billion|trillion)\b/, "$1s");
  return replaced === words ? null : replaced;
}

function choiceOptions(
  right: string,
  wrong: string[],
  rng: Rng,
  mono: boolean,
  show: (value: string) => string = (v) => v
): { options: ChoiceOption[]; answer: string } {
  const unique = [...new Set(wrong.filter((w) => w !== right))];
  const all = shuffle([right, ...unique.slice(0, 3)], rng);
  return { options: all.map((value) => ({ value, label: show(value), mono })), answer: right };
}

// ---------------------------------------------------------------- number-floor questions

function numberExplain(n: number): string {
  return `${formatNumber(n)} = ${withCommas(numberToWords(n))}`;
}

function listenNumber(floor: NumberFloor, n: number, rng: Rng, range: [number, number]): ChoiceQuestion {
  const wrong = numberDistractors(n, 3, rng, range).map(formatNumber);
  return {
    kind: "choice",
    id: `${floor.id}:listen:${n}`,
    type: "listen",
    floorId: floor.id,
    prompt: "Which number do you hear?",
    display: { kind: "hidden" },
    speak: numberToWords(n),
    explain: numberExplain(n),
    ...choiceOptions(formatNumber(n), wrong, rng, true),
  };
}

function readNumber(floor: NumberFloor, n: number, rng: Rng, range: [number, number]): ChoiceQuestion {
  const right = numberToWords(n);
  const wrong = [
    ...(pluralMistake(right) ? [pluralMistake(right)!] : []),
    ...numberDistractors(n, 3, rng, range).map(numberToWords),
  ];
  return {
    kind: "choice",
    id: `${floor.id}:read:${n}`,
    type: "read",
    floorId: floor.id,
    prompt: "How do you say this number?",
    display: { kind: "number", n, labels: false },
    speak: right,
    explain: numberExplain(n),
    ...choiceOptions(right, wrong, rng, false, withCommas),
  };
}

function tilesFor(id: string, floorId: string, answerWords: string, display: Display, speak: string, explain: string, wrongWords: string[], rng: Rng): TilesQuestion {
  const answer = answerWords.split(" ");
  const extras = new Set<string>();
  const plural = pluralMistake(answerWords);
  if (plural) extras.add(plural.split(" ").find((w) => w.endsWith("s") && !answer.includes(w))!);
  for (const words of wrongWords) {
    for (const w of words.split(" ")) if (!answer.includes(w)) extras.add(w);
  }
  const bank = [...answer, ...shuffle([...extras].filter(Boolean), rng).slice(0, Math.max(2, 9 - answer.length))];
  return {
    kind: "tiles",
    id,
    type: "tiles",
    floorId,
    prompt: "Tap the words in order.",
    display,
    speak,
    explain,
    tiles: shuffle(bank, rng),
    answer,
  };
}

function tilesNumber(floor: NumberFloor, n: number, rng: Rng, range: [number, number]): TilesQuestion {
  const q = tilesFor(
    `${floor.id}:tiles:${n}`,
    floor.id,
    numberToWords(n),
    { kind: "number", n, labels: true },
    numberToWords(n),
    numberExplain(n),
    numberDistractors(n, 2, rng, range).map(numberToWords),
    rng
  );
  return { ...q, shownAnswer: withCommas(numberToWords(n)) };
}

const NAME_OPTIONS = ["hundred", "thousand", "million", "billion", "trillion"];

function nameGroup(floor: NumberFloor, n: number, rng: Rng): ChoiceQuestion | null {
  const groups = splitGroups(n);
  const named = groups.map((g, i) => ({ g, i })).filter(({ g }) => g.family !== "ones" && g.value > 0);
  if (named.length === 0) return null;
  const { g, i } = pick(rng, named);
  const idx = NAME_OPTIONS.indexOf(g.family);
  const near = NAME_OPTIONS.filter((name) => name !== g.family).sort((a, b) => Math.abs(NAME_OPTIONS.indexOf(a) - idx) - Math.abs(NAME_OPTIONS.indexOf(b) - idx));
  return {
    kind: "choice",
    id: `${floor.id}:name-group:${n}:${i}`,
    type: "name-group",
    floorId: floor.id,
    prompt: `What is the name of the ${TONE_NAME[g.family]} group?`,
    display: { kind: "number", n, highlight: i, labels: false },
    speak: numberToWords(n),
    explain: `${g.digits} is followed by ${groups.length - 1 - i} ${groups.length - 1 - i === 1 ? "comma" : "commas"}: ${groupWithName(g)}.`,
    ...choiceOptions(g.family, near.slice(0, 2), rng, false),
  };
}

function bigger(floor: NumberFloor, n: number, rng: Rng, range: [number, number]): ChoiceQuestion {
  const other = numberDistractors(n, 1, rng, range)[0]!;
  const big = Math.max(n, other);
  const small = Math.min(n, other);
  return {
    kind: "choice",
    id: `${floor.id}:bigger:${small}:${big}`,
    type: "bigger",
    floorId: floor.id,
    prompt: "Read both. Which number is bigger?",
    display: { kind: "none" },
    explain: `${formatNumber(big)} is bigger than ${formatNumber(small)}.`,
    ...choiceOptions(numberToWords(big), [numberToWords(small)], rng, false, withCommas),
  };
}

function writeGroup(floor: NumberFloor, n: number, rng: Rng): WriteQuestion | null {
  const groups = splitGroups(n);
  const options = groups.map((g, i) => ({ g, i })).filter(({ g }) => g.value > 0 && g.family !== "ones");
  if (options.length === 0) return null;
  // Prefer a group that is not the first one, so there is a "before".
  const later = options.filter(({ i }) => i > 0);
  const { g, i } = later.length > 0 && rng() < 0.7 ? pick(rng, later) : pick(rng, options);
  const before = groups
    .slice(0, i)
    .filter((x) => x.value > 0)
    .map(groupWithName)
    .join(", ");
  return {
    kind: "write",
    id: `${floor.id}:write-group:${n}:${i}`,
    type: "write-group",
    floorId: floor.id,
    prompt: `Write the ${TONE_NAME[g.family]} group in words.`,
    display: { kind: "number", n, highlight: i, labels: true },
    speak: numberToWords(n),
    explain: numberExplain(n),
    check: "words",
    accepted: [groupWithName(g), groupWords(g.value)],
    label: `The ${TONE_NAME[g.family]} group and its name`,
    before: before ? `${before},` : undefined,
    inputMode: "text",
  };
}

function writeWords(floor: NumberFloor, n: number): WriteQuestion {
  return {
    kind: "write",
    id: `${floor.id}:write-words:${n}`,
    type: "write-words",
    floorId: floor.id,
    prompt: "Write the number in words.",
    display: { kind: "number", n, labels: false },
    speak: numberToWords(n),
    explain: numberExplain(n),
    check: "words",
    accepted: [numberToWords(n)],
    shownAnswer: withCommas(numberToWords(n)),
    label: "In words",
    inputMode: "text",
  };
}

function writeDigits(floor: NumberFloor, n: number): WriteQuestion {
  return {
    kind: "write",
    id: `${floor.id}:write-digits:${n}`,
    type: "write-digits",
    floorId: floor.id,
    prompt: "Write this number with digits.",
    display: { kind: "words", text: withCommas(numberToWords(n)) },
    speak: numberToWords(n),
    explain: numberExplain(n),
    check: "digits",
    // Shown with commas; the check ignores commas either way.
    accepted: [formatNumber(n)],
    label: "In digits (commas are OK)",
    inputMode: "numeric",
  };
}

type Maker = (rng: Rng) => NumberQuestion | null;

/** The question mix for each floor (8 per round, at least 2 writing). */
function floorMakers(floor: NumberFloor): Maker[] {
  switch (floor.id) {
    case "zero-to-99":
    case "hundreds": {
      const id = floor.id as NumberFloorId;
      const range = NUMBER_RANGE[id];
      const n = (rng: Rng) => numberForFloor(id, rng);
      return [
        (r) => listenNumber(floor, n(r), r, range),
        (r) => listenNumber(floor, n(r), r, range),
        (r) => readNumber(floor, n(r), r, range),
        // 0-99 is one or two words, too short for tiles: listen once more instead.
        id === "zero-to-99" ? (r) => listenNumber(floor, n(r), r, range) : (r) => tilesNumber(floor, n(r), r, range),
        (r) => bigger(floor, n(r), r, range),
        (r) => writeWords(floor, n(r)),
        (r) => writeWords(floor, n(r)),
        (r) => writeDigits(floor, n(r)),
      ];
    }
    case "thousands":
    case "hundred-thousands":
    case "millions":
    case "billions":
    case "trillions": {
      const id = floor.id as NumberFloorId;
      const range = NUMBER_RANGE[id];
      // Distractors may jump a comma (15,000 vs 15,000,000), so allow the whole tower.
      const wide: [number, number] = [1, MAX_NUMBER];
      const n = (rng: Rng) => numberForFloor(id, rng);
      return [
        (r) => listenNumber(floor, n(r), r, wide),
        (r) => listenNumber(floor, n(r), r, wide),
        (r) => readNumber(floor, n(r), r, range),
        (r) => tilesNumber(floor, n(r), r, range),
        (r) => nameGroup(floor, n(r), r),
        (r) => bigger(floor, n(r), r, range),
        (r) => writeGroup(floor, n(r), r),
        (r) => writeDigits(floor, n(r)),
      ];
    }
    case "teens-or-tens":
      return [
        (r) => teenListen(floor, r, false),
        (r) => teenListen(floor, r, false),
        (r) => teenListen(floor, r, true),
        (r) => teenListen(floor, r, true),
        (r) => teenRead(floor, r),
        (r) => teenRead(floor, r),
        (r) => writeWords(floor, teenNumber(r)),
        (r) => writeDigits(floor, teenNumber(r)),
      ];
    case "prices":
      return [
        (r) => priceListen(floor, r),
        (r) => priceListen(floor, r),
        (r) => priceRead(floor, r),
        (r) => priceRead(floor, r),
        (r) => priceTiles(floor, r),
        (r) => priceWrite(floor, r),
        (r) => priceWrite(floor, r),
        (r) => priceDigits(floor, r),
      ];
    case "years":
      return [
        (r) => yearListen(floor, r),
        (r) => yearListen(floor, r),
        (r) => yearRead(floor, r),
        (r) => yearRead(floor, r),
        (r) => yearTiles(floor, r),
        (r) => yearWrite(floor, r),
        (r) => yearWrite(floor, r),
        (r) => yearDigits(floor, r),
      ];
    case "dates":
      return [
        (r) => dateListen(floor, r),
        (r) => dateListen(floor, r),
        (r) => dateRead(floor, r),
        (r) => dateRead(floor, r),
        (r) => dateSuffix(floor, r),
        (r) => dateWrite(floor, r),
        (r) => dateWrite(floor, r),
        (r) => dateShort(floor, r),
      ];
    case "checks":
      return Array.from({ length: CHECK_ROUND_SIZE }, () => (r: Rng) => checkWrite(floor, r));
    default:
      return [];
  }
}

// ---------------------------------------------------------------- 13 or 30?

const TEENS = [13, 14, 15, 16, 17, 18, 19];
function teenNumber(rng: Rng): number {
  const t = pick(rng, TEENS);
  return rng() < 0.5 ? t : TEEN_TY[t]!;
}

function teenListen(floor: NumberFloor, rng: Rng, money: boolean): ChoiceQuestion {
  const n = teenNumber(rng);
  const pair = [n, TEEN_TY[n]!].sort((a, b) => a - b);
  const label = (x: number) => (money ? `$${x}` : String(x));
  return {
    kind: "choice",
    id: `${floor.id}:listen:${money ? "$" : ""}${n}`,
    type: "listen",
    floorId: floor.id,
    prompt: money ? "How much is it?" : "Which number do you hear?",
    display: { kind: "hidden" },
    speak: money ? `It costs ${numberToWords(n)} dollars.` : numberToWords(n),
    explain: `${label(n)} = ${numberToWords(n)}${money ? " dollars" : ""}. Listen for the strong ${n < 20 ? "-TEEN at the end" : "sound at the start"}.`,
    options: pair.map((x) => ({ value: label(x), label: label(x), mono: true })),
    answer: label(n),
  };
}

function teenRead(floor: NumberFloor, rng: Rng): ChoiceQuestion {
  const n = teenNumber(rng);
  const other = TEEN_TY[n]!;
  return {
    kind: "choice",
    id: `${floor.id}:read:${n}`,
    type: "read",
    floorId: floor.id,
    prompt: "How do you say this number?",
    display: { kind: "number", n, labels: false },
    speak: numberToWords(n),
    explain: numberExplain(n),
    options: shuffle([n, other], rng).map((x) => ({ value: numberToWords(x), label: withCommas(numberToWords(x)) })),
    answer: numberToWords(n),
  };
}

// ---------------------------------------------------------------- prices

const PRICES = [99, 149, 250, 399, 499, 650, 899, 975, 1250, 1499, 1575, 1999, 2050, 3499, 4000, 4599, 7525, 8999, 13000, 15050, 49999, 125000];

function priceListen(floor: NumberFloor, rng: Rng): ChoiceQuestion {
  const c = pick(rng, PRICES);
  const dollars = Math.floor(c / 100);
  const cents = c % 100;
  const wrong = [
    ...numberDistractors(dollars || 1, 2, rng, [1, 99_999]).map((d) => d * 100 + cents),
    dollars * 100 + (cents === 0 ? 50 : 0),
    cents > 0 ? cents * 100 + dollars : c * 10,
  ]
    .filter((x) => x !== c && x > 0)
    .map(formatPrice);
  return {
    kind: "choice",
    id: `${floor.id}:listen:${c}`,
    type: "listen",
    floorId: floor.id,
    prompt: "How much is it?",
    display: { kind: "hidden" },
    speak: priceWords(c)[0]!,
    explain: `${formatPrice(c)} = ${withCommas(priceWords(c)[0]!)}`,
    ...choiceOptions(formatPrice(c), wrong, rng, true),
  };
}

function priceRead(floor: NumberFloor, rng: Rng): ChoiceQuestion {
  const c = pick(rng, PRICES);
  const right = priceWords(c)[0]!;
  const dollars = Math.floor(c / 100);
  const cents = c % 100;
  const wrong = [
    ...numberDistractors(dollars || 1, 2, rng, [1, 99_999]).map((d) => priceWords(d * 100 + cents)[0]!),
    ...(cents > 0 ? [priceWords(cents * 100 + dollars)[0]!] : []),
  ];
  return {
    kind: "choice",
    id: `${floor.id}:read:${c}`,
    type: "read",
    floorId: floor.id,
    prompt: "How do you say this price?",
    display: { kind: "flaps", text: formatPrice(c) },
    speak: right,
    explain: `${formatPrice(c)} = ${priceWords(c).map(withCommas).join(" or ")}`,
    ...choiceOptions(right, wrong, rng, false, withCommas),
  };
}

function priceTiles(floor: NumberFloor, rng: Rng): TilesQuestion {
  const c = pick(rng, PRICES.filter((p) => p < 10_000 && p % 100 !== 0));
  const right = priceWords(c)[0]!;
  return tilesFor(
    `${floor.id}:tiles:${c}`,
    floor.id,
    right,
    { kind: "flaps", text: formatPrice(c) },
    right,
    `${formatPrice(c)} = ${right}`,
    ["dollar cent", numberToWords(Math.floor(c / 100) + 10)],
    rng
  );
}

function priceWrite(floor: NumberFloor, rng: Rng): WriteQuestion {
  const c = pick(rng, PRICES);
  return {
    kind: "write",
    id: `${floor.id}:write-words:${c}`,
    type: "write-words",
    floorId: floor.id,
    prompt: "Write the price in words.",
    display: { kind: "flaps", text: formatPrice(c) },
    speak: priceWords(c)[0],
    explain: `${formatPrice(c)} = ${priceWords(c).map(withCommas).join(" or ")}`,
    check: "words",
    accepted: priceWords(c),
    shownAnswer: withCommas(priceWords(c)[0]!),
    label: "In words (dollars and cents)",
    inputMode: "text",
  };
}

function priceDigits(floor: NumberFloor, rng: Rng): WriteQuestion {
  const c = pick(rng, PRICES);
  return {
    kind: "write",
    id: `${floor.id}:write-digits:${c}`,
    type: "write-digits",
    floorId: floor.id,
    prompt: "Write this price with digits.",
    display: { kind: "words", text: withCommas(priceWords(c)[0]!) },
    speak: priceWords(c)[0],
    explain: `${withCommas(priceWords(c)[0]!)} = ${formatPrice(c)}`,
    check: "digits",
    accepted: [formatPrice(c), (c / 100).toFixed(2)],
    label: "Like this: $4.99",
    inputMode: "text",
  };
}

// ---------------------------------------------------------------- years

function generateYear(rng: Rng): number {
  const roll = rng();
  if (roll < 0.15) return randInt(rng, 2000, 2009);
  if (roll < 0.35) return randInt(rng, 2010, 2030);
  if (roll < 0.45) return pick(rng, [1900, 1905, 1907, 1800, 1776, 1492]);
  return randInt(rng, 1910, 1999);
}

/** 36 years, plus 6 from 1921-1999 kept for word tiles. */
export const YEAR_POOL: number[] = [
  ...new Set([
    ...drawPool(36, 2000, generateYear),
    ...drawPool(6, 2001, (rng) => randInt(rng, 1921, 1999)),
  ]),
].sort((a, b) => a - b);
const TILE_YEARS = YEAR_POOL.filter((y) => y >= 1921 && y <= 1999);

function randomYear(rng: Rng): number {
  return pick(rng, YEAR_POOL);
}

function yearDistractors(y: number, rng: Rng): number[] {
  const last = y % 100;
  const out = new Set<number>();
  if (TEEN_TY[last] !== undefined) out.add(y - last + TEEN_TY[last]!);
  out.add(y + (y < 2000 ? 100 : -100));
  out.add(y + pick(rng, [-10, 10]));
  if (last >= 10) out.add(y - last + Number(String(last).split("").reverse().join("")));
  out.add(y + pick(rng, [-1, 1, -2, 2]));
  out.delete(y);
  return shuffle([...out].filter((x) => x > 1000 && x < 2100), rng);
}

function yearListen(floor: NumberFloor, rng: Rng): ChoiceQuestion {
  const y = randomYear(rng);
  return {
    kind: "choice",
    id: `${floor.id}:listen:${y}`,
    type: "listen",
    floorId: floor.id,
    prompt: "Which year do you hear?",
    display: { kind: "hidden" },
    speak: yearWords(y)[0],
    explain: `${y} = ${yearWords(y).join(" or ")}`,
    ...choiceOptions(String(y), yearDistractors(y, rng).map(String), rng, true),
  };
}

function yearRead(floor: NumberFloor, rng: Rng): ChoiceQuestion {
  const y = randomYear(rng);
  const right = yearWords(y)[0]!;
  const wrong = [
    ...yearDistractors(y, rng).map((x) => yearWords(x)[0]!),
    // A common mistake: reading the year as one big number.
    ...(y < 2000 ? [numberToWords(y)] : []),
  ];
  const opts = choiceOptions(right, wrong, rng, false);
  return {
    kind: "choice",
    id: `${floor.id}:read:${y}`,
    type: "read",
    floorId: floor.id,
    prompt: "How do you say this year?",
    display: { kind: "flaps", text: String(y) },
    speak: right,
    explain: `${y} = ${yearWords(y).join(" or ")}`,
    ...opts,
  };
}

function yearTiles(floor: NumberFloor, rng: Rng): TilesQuestion {
  const y = pick(rng, TILE_YEARS);
  const right = yearWords(y)[0]!;
  return tilesFor(
    `${floor.id}:tiles:${y}`,
    floor.id,
    right,
    { kind: "flaps", text: String(y) },
    right,
    `${y} = ${right}`,
    [numberToWords(y), ...yearDistractors(y, rng).map((x) => yearWords(x)[0]!)],
    rng
  );
}

function yearWrite(floor: NumberFloor, rng: Rng): WriteQuestion {
  const y = randomYear(rng);
  return {
    kind: "write",
    id: `${floor.id}:write-words:${y}`,
    type: "write-words",
    floorId: floor.id,
    prompt: "Write the year in words.",
    display: { kind: "flaps", text: String(y) },
    speak: yearWords(y)[0],
    explain: `${y} = ${yearWords(y).join(" or ")}`,
    check: "words",
    accepted: yearWords(y),
    label: "In words",
    inputMode: "text",
  };
}

function yearDigits(floor: NumberFloor, rng: Rng): WriteQuestion {
  const y = randomYear(rng);
  return {
    kind: "write",
    id: `${floor.id}:write-digits:${y}`,
    type: "write-digits",
    floorId: floor.id,
    prompt: "Write this year with digits.",
    display: { kind: "words", text: yearWords(y)[0]! },
    speak: yearWords(y)[0],
    explain: `${yearWords(y)[0]} = ${y}`,
    check: "digits",
    accepted: [String(y)],
    label: "In digits",
    inputMode: "numeric",
  };
}

// ---------------------------------------------------------------- dates

function generateDate(rng: Rng): { month: string; day: number } {
  const m = randInt(rng, 0, 11);
  // Lean on the days people mix up: 1st-3rd, teens, 20s, 30s.
  const day = rng() < 0.6 ? pick(rng, [1, 2, 3, 12, 13, 15, 20, 21, 22, 23, 30, 31]) : randInt(rng, 1, 31);
  return { month: MONTHS[m]!, day: Math.min(day, DAYS_IN_MONTH[m]!) };
}

export const DATE_POOL: Array<{ month: string; day: number }> = drawPool(36, 3000, generateDate, (d) => `${d.month} ${d.day}`);

function randomDate(rng: Rng): { month: string; day: number } {
  return pick(rng, DATE_POOL);
}

function dayDistractors(day: number, rng: Rng): number[] {
  const out = new Set<number>();
  if (TEEN_TY[day] !== undefined) out.add(TEEN_TY[day]!);
  if (day > 20) out.add(day - 20);
  if (day < 10) out.add(day + 20);
  out.add(day + 10 <= 31 ? day + 10 : day - 10);
  out.add(day === 1 ? 2 : day - 1);
  out.delete(day);
  return shuffle([...out].filter((d) => d >= 1 && d <= 31), rng);
}

function dateListen(floor: NumberFloor, rng: Rng): ChoiceQuestion {
  const { month, day } = randomDate(rng);
  return {
    kind: "choice",
    id: `${floor.id}:listen:${month}-${day}`,
    type: "listen",
    floorId: floor.id,
    prompt: "Which date do you hear?",
    display: { kind: "hidden" },
    speak: `${month} ${ordinalWords(day)}`,
    explain: `${month} ${day} = ${month} ${ordinalWords(day)}`,
    ...choiceOptions(`${month} ${day}`, dayDistractors(day, rng).map((d) => `${month} ${d}`), rng, true),
  };
}

function dateRead(floor: NumberFloor, rng: Rng): ChoiceQuestion {
  const { month, day } = randomDate(rng);
  const right = `${month} ${ordinalWords(day)}`;
  const wrong = [
    // The most common mistake: a counting number instead of an order word.
    `${month} ${numberToWords(day)}`,
    ...dayDistractors(day, rng).map((d) => `${month} ${ordinalWords(d)}`),
  ];
  return {
    kind: "choice",
    id: `${floor.id}:read:${month}-${day}`,
    type: "read",
    floorId: floor.id,
    prompt: "How do you say this date?",
    display: { kind: "flaps", text: `${month.slice(0, 3)} ${day}` },
    speak: right,
    explain: `${month} ${day} = ${right}`,
    ...choiceOptions(right, wrong, rng, false),
  };
}

const SUFFIX_DAYS = [1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 24, 30, 31];

function dateSuffix(floor: NumberFloor, rng: Rng): ChoiceQuestion {
  const day = pick(rng, SUFFIX_DAYS);
  const right = ordinalSuffix(day);
  return {
    kind: "choice",
    id: `${floor.id}:suffix:${day}`,
    type: "read",
    floorId: floor.id,
    prompt: `Which is the short way to write "${ordinalWords(day)}"?`,
    display: { kind: "words", text: ordinalWords(day) },
    speak: ordinalWords(day),
    explain: `${ordinalWords(day)} = ${right}`,
    options: ["st", "nd", "rd", "th"].map((s) => ({ value: `${day}${s}`, label: `${day}${s}`, mono: true })),
    answer: right,
  };
}

function dateWrite(floor: NumberFloor, rng: Rng): WriteQuestion {
  const { month, day } = randomDate(rng);
  return {
    kind: "write",
    id: `${floor.id}:write-words:${month}-${day}`,
    type: "write-words",
    floorId: floor.id,
    prompt: "Write the day as an order word.",
    display: { kind: "flaps", text: `${month.slice(0, 3)} ${day}` },
    speak: `${month} ${ordinalWords(day)}`,
    explain: `${month} ${day} = ${month} ${ordinalWords(day)}`,
    check: "words",
    accepted: [ordinalWords(day), `${month} ${ordinalWords(day)}`],
    label: "The day in words",
    before: month,
    inputMode: "text",
  };
}

function dateShort(floor: NumberFloor, rng: Rng): WriteQuestion {
  const { month, day } = randomDate(rng);
  return {
    kind: "write",
    id: `${floor.id}:write-digits:${month}-${day}`,
    type: "write-digits",
    floorId: floor.id,
    prompt: "Write the day the short way.",
    display: { kind: "words", text: `${month} ${ordinalWords(day)}` },
    speak: `${month} ${ordinalWords(day)}`,
    explain: `${ordinalWords(day)} = ${ordinalSuffix(day)}`,
    check: "digits",
    accepted: [ordinalSuffix(day)],
    label: "Like this: 22nd",
    before: month,
    inputMode: "text",
  };
}

// ---------------------------------------------------------------- checks

const CHECK_BILLS: Array<{ payee: string; what: string; dollars: number }> = [
  { payee: "Oak Street Apartments", what: "Your rent is", dollars: 1250 },
  { payee: "City Electric", what: "Your electric bill is", dollars: 96 },
  { payee: "Bright Smile Dental", what: "The dentist costs", dollars: 340 },
  { payee: "Main Street Motors", what: "The used car costs", dollars: 4800 },
  { payee: "Riverside Community College", what: "Your class costs", dollars: 2175 },
  { payee: "Home Comfort Furniture", what: "The new sofa costs", dollars: 615 },
  { payee: "Green Valley Water", what: "Your water bill is", dollars: 58 },
  { payee: "Sunrise Child Care", what: "Child care this month is", dollars: 1400 },
  { payee: "Harbor Insurance", what: "Your car insurance is", dollars: 1019 },
  { payee: "Oak Street Apartments", what: "The deposit is", dollars: 2500 },
];

function checkWrite(floor: NumberFloor, rng: Rng): WriteQuestion {
  const bill = pick(rng, CHECK_BILLS);
  const words = numberToWords(bill.dollars);
  return {
    kind: "write",
    id: `${floor.id}:check:${bill.payee}:${bill.dollars}`,
    type: "write-words",
    floorId: floor.id,
    prompt: `${bill.what} $${formatNumber(bill.dollars)}. Write the amount in words.`,
    display: { kind: "check", payee: bill.payee, dollars: bill.dollars },
    speak: `${words} dollars`,
    explain: `$${formatNumber(bill.dollars)}.00 = ${words} and 00/100 dollars`,
    check: "words",
    accepted: [words, `${words} dollars`],
    label: "Amount in words",
    after: "and 00/100 dollars",
    inputMode: "text",
  };
}

// ---------------------------------------------------------------- rounds

function makeOne(maker: Maker, rng: Rng, avoid: Set<string>): NumberQuestion | null {
  let fallback: NumberQuestion | null = null;
  for (let tries = 0; tries < 8; tries++) {
    const q = maker(rng);
    if (!q) continue;
    fallback ??= q;
    if (!avoid.has(q.id)) return q;
  }
  return fallback;
}

/** Choices first, so a round never opens on a writing question. */
function orderRound(questions: NumberQuestion[], rng: Rng): NumberQuestion[] {
  const mixed = shuffle(questions, rng);
  const firstChoice = mixed.findIndex((q) => !isWriting(q));
  if (firstChoice > 0) mixed.unshift(...mixed.splice(firstChoice, 1));
  return mixed;
}

export interface RoundOptions {
  rng?: Rng;
  /** Question ids from recent rounds, to keep replays fresh. */
  recentIds?: string[];
}

export function buildFloorRound(floor: NumberFloor, opts: RoundOptions = {}): NumberQuestion[] {
  const rng = opts.rng ?? Math.random;
  const avoid = new Set(opts.recentIds ?? []);
  const out: NumberQuestion[] = [];
  for (const maker of floorMakers(floor)) {
    const q = makeOne(maker, rng, avoid);
    if (!q) continue;
    avoid.add(q.id);
    out.push(q);
  }
  return floor.id === "checks" ? out : orderRound(out, rng);
}

/**
 * A warm-up: a few tap questions (no writing) from the floor's own mix, to
 * practice before the scored round. "Write a check" is all writing, so its
 * warm-up reads dollar amounts from the Prices floor instead.
 */
export function buildWarmUpRound(floor: NumberFloor, opts: RoundOptions = {}): NumberQuestion[] {
  const rng = opts.rng ?? Math.random;
  const avoid = new Set(opts.recentIds ?? []);
  const source = floor.id === "checks" ? NUMBER_FLOORS.find((f) => f.id === "prices") ?? floor : floor;
  const makers = floorMakers(source);
  const out: NumberQuestion[] = [];
  const inRound = new Set<string>();
  for (let tries = 0; out.length < WARM_UP_SIZE && tries < 60 && makers.length > 0; tries++) {
    const q = makeOne(makers[tries % makers.length]!, rng, avoid);
    if (!q || isWriting(q) || inRound.has(q.id)) continue;
    avoid.add(q.id);
    inRound.add(q.id);
    out.push(q);
  }
  return shuffle(out, rng);
}

/** True when a floor can offer a warm-up (it has tap questions to practice). */
export function hasWarmUp(floor: NumberFloor): boolean {
  return buildWarmUpRound(floor, { rng: () => 0.5 }).length > 0;
}

/** Number Master: one question from every floor, bottom to top, then Main Street. */
export function buildFinalRound(opts: RoundOptions = {}): NumberQuestion[] {
  const rng = opts.rng ?? Math.random;
  const avoid = new Set(opts.recentIds ?? []);
  const out: NumberQuestion[] = [];
  for (const floor of NUMBER_FLOORS) {
    const q = makeOne(pick(rng, floorMakers(floor)), rng, avoid);
    if (!q) continue;
    avoid.add(q.id);
    out.push(q);
  }
  return out;
}

/** How a floor's round splits into tap and writing questions (for the rule card). */
export function roundMix(floor: NumberFloor): { total: number; writing: number } {
  const makers = floorMakers(floor);
  const sample = buildFloorRound(floor, { rng: () => 0.5 });
  return { total: makers.length, writing: sample.filter(isWriting).length };
}

// ---------------------------------------------------------------- audio

/** Every line the game can say out loud: the list of clips to record. */
export function allSpokenTexts(): string[] {
  const out = new Set<string>();
  for (const floor of NUMBER_FLOORS) out.add(floor.rule.say);
  for (const pool of Object.values(NUMBER_POOLS)) for (const n of pool) out.add(numberToWords(n));
  for (const t of TEENS) {
    for (const n of [t, TEEN_TY[t]!]) {
      out.add(numberToWords(n));
      out.add(`It costs ${numberToWords(n)} dollars.`);
    }
  }
  for (const c of PRICES) out.add(priceWords(c)[0]!);
  for (const y of YEAR_POOL) out.add(yearWords(y)[0]!);
  for (const { month, day } of DATE_POOL) out.add(`${month} ${ordinalWords(day)}`);
  for (const day of SUFFIX_DAYS) out.add(ordinalWords(day));
  for (const bill of CHECK_BILLS) out.add(`${numberToWords(bill.dollars)} dollars`);
  return [...out];
}

/** The recorded clip for a spoken line (falls back to the browser voice if missing). */
export function numberTowerAudioPath(text: string): string {
  const slug = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `/audio/number-tower/${slug}.mp3`;
}

// ---------------------------------------------------------------- answers

/** The right answer as one string, for "Look again" on the results screen. */
export function correctText(q: NumberQuestion): string {
  if (q.shownAnswer) return q.shownAnswer;
  if (q.kind === "choice") return q.options.find((o) => o.value === q.answer)?.label ?? q.answer;
  if (q.kind === "tiles") return q.answer.join(" ");
  return q.accepted[0]!;
}
