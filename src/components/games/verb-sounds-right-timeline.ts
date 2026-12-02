import type { VerbSoundsRightItem } from "./matching-game-parse";

/**
 * Builds a small read-only timeline for the "Pick the word that sounds right" feedback panel.
 * Each verb gets its own row, and all rows share one PAST | NOW | FUTURE axis, so two-verb
 * sentences show how the actions relate (at the same time, interrupted, one before the other).
 *
 * Positions are in timeline units: 0 = far past, NOW_X = now, 100 = far future.
 * Only blanks 0..upToBlankIndex are drawn, so feedback on blank 1 never reveals blank 2.
 */

export const NOW_X = 60;

export type VerbTimelineTone = "past" | "present" | "future";

export type VerbTimelineShape =
  /** One action at one moment. */
  | { kind: "dot"; at: number }
  /** An action in progress from `from` to `to`. `toNow` adds an arrow head into NOW. */
  | { kind: "bar"; from: number; to: number; toNow?: boolean }
  /** The same action again and again. */
  | { kind: "dots"; from: number; to: number }
  /** A finished action connected to NOW. */
  | { kind: "arc"; from: number; to: number };

export interface VerbTimelineRow {
  word: string;
  meaning: string;
  tone: VerbTimelineTone;
  shape: VerbTimelineShape;
}

const FUTURE_TENSES = new Set(["future-simple", "future-continuous", "future-perfect"]);
const PAST_PERFECT_TENSES = new Set(["past-perfect", "past-perfect-continuous"]);

/** Words between two blanks that mean the second action happened first. */
const SECOND_HAPPENED_FIRST = /\b(after|because|since)\b/i;

const MEANINGS: Record<string, string> = {
  "present-simple": "again and again (a habit or fact)",
  "present-continuous": "in progress now",
  "present-perfect": "happened before now, still connected to now",
  "present-perfect-continuous": "in progress from the past until now",
  "past-simple": "one finished action in the past",
  "past-continuous": "in progress in the past",
  "past-perfect": "finished before another past action",
  "past-perfect-continuous": "in progress until another past action",
  "future-simple": "one action in the future",
  "future-continuous": "in progress at a future time",
  "future-perfect": "finished before a future time",
};

function baseRow(tense: string): Pick<VerbTimelineRow, "tone" | "shape"> | null {
  switch (tense) {
    case "present-simple":
      return { tone: "present", shape: { kind: "dots", from: 8, to: 96 } };
    case "present-continuous":
      return { tone: "present", shape: { kind: "bar", from: NOW_X - 9, to: NOW_X + 9 } };
    case "present-perfect":
      return { tone: "present", shape: { kind: "arc", from: 26, to: NOW_X } };
    case "present-perfect-continuous":
      return { tone: "present", shape: { kind: "bar", from: 22, to: NOW_X, toNow: true } };
    case "past-simple":
      return { tone: "past", shape: { kind: "dot", at: 32 } };
    case "past-continuous":
      return { tone: "past", shape: { kind: "bar", from: 12, to: 48 } };
    case "past-perfect":
      return { tone: "past", shape: { kind: "dot", at: 14 } };
    case "past-perfect-continuous":
      return { tone: "past", shape: { kind: "bar", from: 6, to: 38 } };
    case "future-simple":
      return { tone: "future", shape: { kind: "dot", at: 80 } };
    case "future-continuous":
      return { tone: "future", shape: { kind: "bar", from: 70, to: 92 } };
    case "future-perfect":
      return { tone: "future", shape: { kind: "dot", at: 76 } };
    default:
      return null;
  }
}

export function buildVerbTimeline(
  item: VerbSoundsRightItem,
  upToBlankIndex: number
): VerbTimelineRow[] | null {
  const allTenses = item.blanks.map((b) => b.tense ?? "");
  const hasFuture = allTenses.some((t) => FUTURE_TENSES.has(t));
  const hasPastPerfect = allTenses.some((t) => PAST_PERFECT_TENSES.has(t));
  const twoPastSimple =
    item.blanks.length === 2 && allTenses[0] === "past-simple" && allTenses[1] === "past-simple";

  // Text between the two blanks decides the order of two finished past actions.
  const parts = item.sentence.split("_____");
  const secondHappenedFirst = parts.length >= 3 && SECOND_HAPPENED_FIRST.test(parts[1] ?? "");

  const rows: VerbTimelineRow[] = [];
  const lastIndex = Math.min(upToBlankIndex, item.blanks.length - 1);

  for (let i = 0; i <= lastIndex; i++) {
    const blank = item.blanks[i];
    const tense = blank?.tense ?? "";
    const base = baseRow(tense);
    if (!blank || !base) return null;

    let row: VerbTimelineRow = { ...base, word: blank.correctWord, meaning: MEANINGS[tense] ?? "" };

    if (tense === "present-simple" && hasFuture) {
      // "By the time you arrive, I will have finished": present form, future moment.
      row = {
        ...row,
        tone: "future",
        shape: { kind: "dot", at: 88 },
        meaning: 'one action in the future (after "by the time", "when", "after")',
      };
    } else if (tense === "past-simple" && hasPastPerfect) {
      // The later past moment; past perfect (continuous) leads up to it.
      row = { ...row, shape: { kind: "dot", at: 38 } };
    } else if (twoPastSimple) {
      const isEarlier = secondHappenedFirst ? i === 1 : i === 0;
      row = { ...row, shape: { kind: "dot", at: isEarlier ? 20 : 42 } };
    }

    rows.push(row);
  }

  return rows.length > 0 ? rows : null;
}
