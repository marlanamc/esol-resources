/**
 * Number words for Number Tower: American English, no "and" inside whole
 * numbers ("one hundred five"), hyphens for 21-99 ("forty-five").
 */

const ONES = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

/** The name each comma group takes, from the right. */
export const FAMILIES = ["ones", "thousand", "million", "billion", "trillion"] as const;
export type Family = (typeof FAMILIES)[number];

export const MAX_NUMBER = 999_999_999_999_999;

export interface NumberGroup {
  /** The group as written, e.g. "450" or "3" (the first group has no leading zeros). */
  digits: string;
  value: number;
  family: Family;
}

/** 0-99 in words. */
function underHundred(n: number): string {
  if (n < 20) return ONES[n]!;
  const tens = TENS[Math.floor(n / 10)]!;
  const ones = n % 10;
  return ones === 0 ? tens : `${tens}-${ONES[ones]}`;
}

/** 1-999 in words ("four hundred fifty"). 0 gives "". */
export function groupWords(n: number): string {
  if (n <= 0) return "";
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const parts: string[] = [];
  if (hundreds > 0) parts.push(`${ONES[hundreds]} hundred`);
  if (rest > 0) parts.push(underHundred(rest));
  return parts.join(" ");
}

/** Split a whole number into comma groups, biggest first. */
export function splitGroups(n: number): NumberGroup[] {
  if (!Number.isSafeInteger(n) || n < 0 || n > MAX_NUMBER) throw new Error(`Number out of range: ${n}`);
  const groups: NumberGroup[] = [];
  let rest = n;
  let i = 0;
  do {
    const value = rest % 1000;
    rest = Math.floor(rest / 1000);
    groups.unshift({ value, digits: rest > 0 ? String(value).padStart(3, "0") : String(value), family: FAMILIES[i]! });
    i += 1;
  } while (rest > 0);
  return groups;
}

/** "3450000" → "3,450,000". */
export function formatNumber(n: number): string {
  return splitGroups(n).map((g) => g.digits).join(",");
}

/** Whole number in words: 3,450,000 → "three million four hundred fifty thousand". */
export function numberToWords(n: number): string {
  if (n === 0) return "zero";
  return splitGroups(n)
    .filter((g) => g.value > 0)
    .map((g) => (g.family === "ones" ? groupWords(g.value) : `${groupWords(g.value)} ${g.family}`))
    .join(" ");
}

/**
 * Words for the screen, with a comma after each big family name:
 * "two billion, seven hundred thousand". Only for showing words. Keep
 * numberToWords for speech and checking, because the audio clips and the
 * accepted answers use the exact text without commas.
 */
export function withCommas(words: string): string {
  return words.replace(/\b(thousand|million|billion|trillion) (?!(?:dollars?|cents?|and)\b)(?=[a-z])/g, "$1, ");
}

/** The words for one group with its name: "four hundred fifty thousand". */
export function groupWithName(group: NumberGroup): string {
  return group.family === "ones" ? groupWords(group.value) : `${groupWords(group.value)} ${group.family}`;
}

// ---------------------------------------------------------------- ordinals

const ORDINAL_ONES: Record<string, string> = {
  one: "first", two: "second", three: "third", four: "fourth", five: "fifth", six: "sixth",
  seven: "seventh", eight: "eighth", nine: "ninth", ten: "tenth", eleven: "eleventh", twelve: "twelfth",
  thirteen: "thirteenth", fourteen: "fourteenth", fifteen: "fifteenth", sixteen: "sixteenth",
  seventeen: "seventeenth", eighteen: "eighteenth", nineteen: "nineteenth",
  twenty: "twentieth", thirty: "thirtieth", forty: "fortieth", fifty: "fiftieth",
  sixty: "sixtieth", seventy: "seventieth", eighty: "eightieth", ninety: "ninetieth",
  hundred: "hundredth",
};

/** 22 → "twenty-second". Works for 1-999. */
export function ordinalWords(n: number): string {
  const words = numberToWords(n);
  const match = /([a-z]+)$/.exec(words);
  if (!match) return words;
  const last = match[1]!;
  return words.slice(0, words.length - last.length) + (ORDINAL_ONES[last] ?? `${last}th`);
}

/** 22 → "22nd". */
export function ordinalSuffix(n: number): string {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  const last = n % 10;
  return `${n}${last === 1 ? "st" : last === 2 ? "nd" : last === 3 ? "rd" : "th"}`;
}

// ---------------------------------------------------------------- years

/**
 * Ways to say a year, the most common first.
 * 1999 → nineteen ninety-nine · 1905 → nineteen oh five · 1900 → nineteen hundred
 * 2007 → two thousand seven · 2026 → twenty twenty-six / two thousand twenty-six
 */
export function yearWords(year: number): string[] {
  if (year >= 2000 && year < 2010) return [numberToWords(year)];
  const first = Math.floor(year / 100);
  const last = year % 100;
  if (year >= 2010 && year < 2100) {
    return [`${underHundred(first)} ${underHundred(last)}`, numberToWords(year)];
  }
  if (last === 0) return [`${underHundred(first)} hundred`];
  if (last < 10) return [`${underHundred(first)} oh ${ONES[last]}`];
  return [`${underHundred(first)} ${underHundred(last)}`];
}

// ---------------------------------------------------------------- money

/** Price in cents → "$1,250.00" / "$4.99". */
export function formatPrice(cents: number): string {
  const dollars = Math.floor(cents / 100);
  const rest = cents % 100;
  return `$${formatNumber(dollars)}.${String(rest).padStart(2, "0")}`;
}

/**
 * Ways to say a price, the full form first.
 * 499 → "four dollars and ninety-nine cents", "four ninety-nine"
 * 1200 → "twelve dollars"
 */
export function priceWords(cents: number): string[] {
  const dollars = Math.floor(cents / 100);
  const rest = cents % 100;
  const dollarPart = dollars > 0 ? `${numberToWords(dollars)} ${dollars === 1 ? "dollar" : "dollars"}` : "";
  const centPart = rest > 0 ? `${numberToWords(rest)} ${rest === 1 ? "cent" : "cents"}` : "";
  if (!centPart) return [dollarPart];
  if (!dollarPart) return [centPart];
  const forms = [`${dollarPart} and ${centPart}`];
  // The short way people say prices: "four ninety-nine", "twelve fifty".
  if (dollars < 100) {
    forms.push(`${numberToWords(dollars)} ${rest < 10 ? `oh ${ONES[rest]}` : underHundred(rest)}`);
  }
  return forms;
}

// ---------------------------------------------------------------- dates

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

export const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

// ---------------------------------------------------------------- checking answers

/** Lowercase, no punctuation, hyphens as spaces, no "and", one space between words. */
export function normalizeWords(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‐-―-]/g, " ")
    .replace(/[.,!?;:'"’$]/g, " ")
    .replace(/\band\b/g, " ")
    .replace(/\bo\b/g, "oh")
    .replace(/^a /, "one ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Digits only (commas, spaces and "$" ignored). */
export function normalizeDigits(text: string): string {
  return text.replace(/[\s,$]/g, "").trim();
}

const FAMILY_PLURAL = /\b(hundreds|thousands|millions|billions|trillions)\b/;

/** Common spellings to point out by name. */
const KNOWN_MISSPELLINGS: Record<string, string> = {
  fourty: "forty",
  ninty: "ninety",
  nintey: "ninety",
  eigth: "eight",
  twelth: "twelfth",
  fiveth: "fifth",
  nineth: "ninth",
  hundret: "hundred",
  hundered: "hundred",
  houndred: "hundred",
  thousend: "thousand",
  tousand: "thousand",
  thousant: "thousand",
  milion: "million",
  millon: "million",
  bilion: "billion",
  trilion: "trillion",
  fivety: "fifty",
  twinty: "twenty",
  thirdy: "thirty",
  threeteen: "thirteen",
  fiveteen: "fifteen",
  twoteen: "twelve",
};

export type WritingVerdict =
  | { result: "correct" }
  | { result: "almost"; hint: string }
  | { result: "wrong" };

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = temp;
    }
  }
  return row[b.length]!;
}

/**
 * Check a written answer. "almost" is a near miss worth one more try: an
 * extra "s" on a number name, a common misspelling, or a small typo.
 */
export function checkWords(input: string, accepted: string[]): WritingVerdict {
  const typed = normalizeWords(input);
  if (!typed) return { result: "wrong" };
  const targets = accepted.map(normalizeWords);
  if (targets.includes(typed)) return { result: "correct" };

  const plural = FAMILY_PLURAL.exec(typed);
  if (plural) {
    const singular = plural[1]!.slice(0, -1);
    if (targets.includes(typed.replace(FAMILY_PLURAL, singular))) {
      return { result: "almost", hint: `Number names don't take an "s": ${singular}, not ${plural[1]}.` };
    }
  }

  const words = typed.split(" ");
  const fixed = words.map((w) => KNOWN_MISSPELLINGS[w] ?? w);
  if (fixed.join(" ") !== typed && targets.includes(fixed.join(" "))) {
    const wrong = words.find((w, i) => w !== fixed[i])!;
    return { result: "almost", hint: `Check the spelling: ${KNOWN_MISSPELLINGS[wrong]}, not ${wrong}.` };
  }

  const closest = Math.min(...targets.map((t) => editDistance(typed.replace(/ /g, ""), t.replace(/ /g, ""))));
  if (closest <= 2) return { result: "almost", hint: "So close! Check your spelling." };
  return { result: "wrong" };
}

/** Check a digits answer: "3,450,000", "3450000" and "$3,450,000" all match 3450000. */
export function checkDigits(input: string, accepted: string[]): WritingVerdict {
  const typed = normalizeDigits(input).toLowerCase();
  if (!typed) return { result: "wrong" };
  return accepted.some((a) => normalizeDigits(a).toLowerCase() === typed) ? { result: "correct" } : { result: "wrong" };
}
