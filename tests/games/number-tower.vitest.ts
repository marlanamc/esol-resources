import { describe, expect, it } from "vitest";
import { emptyProgress } from "@/lib/pattern-path/engine";
import { MAP_GOAL_FLOOR_IDS, NUMBER_FLOORS, NUMBER_TOWER_FINAL_ID } from "@/lib/number-tower/floors";
import { getSummary, getUpNext, isMapGoalMet, neededToPass, processRound, warmUpStepId } from "@/lib/number-tower/progress";
import { normalizeProgress } from "@/lib/pattern-path/engine";
import {
  FINAL_ROUND_SIZE,
  WARM_UP_SIZE,
  buildFinalRound,
  buildFloorRound,
  buildWarmUpRound,
  correctText,
  isWriting,
  numberDistractors,
  type NumberQuestion,
} from "@/lib/number-tower/questions";
import {
  checkDigits,
  checkWords,
  formatNumber,
  numberToWords,
  ordinalSuffix,
  ordinalWords,
  priceWords,
  splitGroups,
  withCommas,
  yearWords,
} from "@/lib/number-tower/words";
import { resolveActivityGameUi } from "@/lib/gamification/activity-points";

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const passAll = (qs: NumberQuestion[]) => qs.map((q) => ({ questionId: q.id, correct: true }));

describe("number words", () => {
  it.each([
    [0, "zero"],
    [15, "fifteen"],
    [47, "forty-seven"],
    [705, "seven hundred five"],
    [26_400, "twenty-six thousand four hundred"],
    [350_000, "three hundred fifty thousand"],
    [3_450_000, "three million four hundred fifty thousand"],
    [7_080_000, "seven million eighty thousand"],
    [4_200_000_000, "four billion two hundred million"],
    [1_500_000_000_000, "one trillion five hundred billion"],
  ])("%i → %s", (n, words) => {
    expect(numberToWords(n)).toBe(words);
  });

  it("splits comma groups with their names", () => {
    expect(formatNumber(3_450_000)).toBe("3,450,000");
    expect(splitGroups(3_450_000).map((g) => [g.digits, g.family])).toEqual([
      ["3", "million"],
      ["450", "thousand"],
      ["000", "ones"],
    ]);
  });

  it("says years, prices and dates the way people do", () => {
    expect(yearWords(1999)).toEqual(["nineteen ninety-nine"]);
    expect(yearWords(1905)).toEqual(["nineteen oh five"]);
    expect(yearWords(2007)).toEqual(["two thousand seven"]);
    expect(yearWords(2026)).toEqual(["twenty twenty-six", "two thousand twenty-six"]);
    expect(priceWords(499)).toEqual(["four dollars and ninety-nine cents", "four ninety-nine"]);
    expect(priceWords(100)).toEqual(["one dollar"]);
    expect(ordinalWords(22)).toBe("twenty-second");
    expect(ordinalWords(30)).toBe("thirtieth");
    expect([1, 2, 3, 11, 12, 13, 21, 22, 23].map(ordinalSuffix)).toEqual(["1st", "2nd", "3rd", "11th", "12th", "13th", "21st", "22nd", "23rd"]);
  });
});

describe("commas in long number words", () => {
  it("puts a comma after billion, million and thousand when more words follow", () => {
    expect(withCommas(numberToWords(2_000_700_000))).toBe("two billion, seven hundred thousand");
    expect(withCommas(numberToWords(3_450_000))).toBe("three million, four hundred fifty thousand");
    expect(withCommas(numberToWords(1_000_005))).toBe("one million, five");
    expect(withCommas(numberToWords(7_000_000))).toBe("seven million");
    expect(withCommas(numberToWords(705))).toBe("seven hundred five");
    expect(withCommas("one thousand two hundred fifty dollars")).toBe("one thousand, two hundred fifty dollars");
    expect(withCommas("five thousand dollars and ten cents")).toBe("five thousand dollars and ten cents");
  });

  it("students can still type the words with or without commas", () => {
    const accepted = [numberToWords(2_000_700_000)];
    expect(checkWords("two billion seven hundred thousand", accepted).result).toBe("correct");
    expect(checkWords("two billion, seven hundred thousand", accepted).result).toBe("correct");
  });

  it("shows commas on screen but keeps the spoken text and the checked answers the same", () => {
    const familyComma = /(thousand|million|billion|trillion),/;
    let shownWithComma = 0;
    for (let seed = 1; seed <= 40; seed++) {
      for (const floor of NUMBER_FLOORS) {
        for (const q of buildFloorRound(floor, { rng: seeded(seed) })) {
          if (q.speak) expect(q.speak).not.toMatch(familyComma);
          if (q.kind === "choice") {
            expect(q.answer).not.toMatch(familyComma);
            for (const o of q.options) expect(o.value).not.toMatch(familyComma);
          }
          if (q.kind === "tiles") for (const t of q.answer) expect(t).not.toMatch(/,/);
          if (q.kind === "write") for (const a of q.accepted) expect(a).not.toMatch(familyComma);
          if (familyComma.test(correctText(q))) shownWithComma++;
          if (q.display.kind === "words" && familyComma.test(q.display.text)) shownWithComma++;
        }
      }
    }
    expect(shownWithComma).toBeGreaterThan(0);
  });
});

describe("checking writing", () => {
  it("accepts commas, hyphens, capitals and 'and'", () => {
    expect(checkWords("One thousand, two hundred and fifty", ["one thousand two hundred fifty"]).result).toBe("correct");
    expect(checkWords("forty seven", ["forty-seven"]).result).toBe("correct");
  });

  it("gives an 'almost' hint for an extra s or a common misspelling", () => {
    const plural = checkWords("four hundred fifty thousands", ["four hundred fifty thousand"]);
    expect(plural.result).toBe("almost");
    expect(plural.result === "almost" && plural.hint).toContain('"s"');
    const fourty = checkWords("fourty-seven", ["forty-seven"]);
    expect(fourty.result === "almost" && fourty.hint).toContain("forty");
  });

  it("marks a different number wrong, not almost", () => {
    expect(checkWords("seventeen", ["seventy"]).result).toBe("wrong");
    expect(checkWords("three million", ["three thousand"]).result).toBe("wrong");
  });

  it("checks digits with or without commas", () => {
    expect(checkDigits("3,450,000", ["3450000"]).result).toBe("correct");
    expect(checkDigits("345000", ["3450000"]).result).toBe("wrong");
    expect(checkDigits("22ND", ["22nd"]).result).toBe("correct");
  });
});

describe("rounds", () => {
  it("never offers the right answer as a distractor", () => {
    const rng = seeded(3);
    for (const n of [13, 705, 26_400, 3_450_000, 4_200_000_000]) {
      const wrong = numberDistractors(n, 3, rng);
      expect(wrong).toHaveLength(3);
      expect(wrong).not.toContain(n);
      expect(new Set(wrong).size).toBe(3);
    }
  });

  for (const floor of NUMBER_FLOORS) {
    it(`${floor.id}: a full round with writing mixed in and well-formed questions`, () => {
      for (let seed = 1; seed <= 25; seed++) {
        const round = buildFloorRound(floor, { rng: seeded(seed) });
        const expected = floor.id === "checks" ? 6 : 8;
        expect(round).toHaveLength(expected);
        expect(round.filter(isWriting).length).toBeGreaterThanOrEqual(2);
        if (floor.id !== "checks") expect(isWriting(round[0]!)).toBe(false);
        expect(new Set(round.map((q) => q.id)).size).toBe(round.length);

        for (const q of round) {
          expect(q.floorId).toBe(floor.id);
          expect(correctText(q).length).toBeGreaterThan(0);
          if (q.kind === "choice") {
            expect(q.options.length).toBeGreaterThanOrEqual(2);
            expect(q.options.map((o) => o.value)).toContain(q.answer);
            expect(new Set(q.options.map((o) => o.value)).size).toBe(q.options.length);
          } else if (q.kind === "tiles") {
            const bank = [...q.tiles];
            for (const word of q.answer) {
              const at = bank.indexOf(word);
              expect(at, `${q.id} needs tile "${word}"`).toBeGreaterThanOrEqual(0);
              bank.splice(at, 1);
            }
            expect(bank.length).toBeGreaterThan(0);
          } else {
            // The model answer passes its own check.
            const verdict = q.check === "digits" ? checkDigits(q.accepted[0]!, q.accepted) : checkWords(q.accepted[0]!, q.accepted);
            expect(verdict.result).toBe("correct");
          }
        }
      }
    });
  }

  it("keeps replays fresh by skipping recent questions", () => {
    const floor = NUMBER_FLOORS.find((f) => f.id === "millions")!;
    const first = buildFloorRound(floor, { rng: seeded(11) });
    const second = buildFloorRound(floor, { rng: seeded(11), recentIds: first.map((q) => q.id) });
    const repeats = second.filter((q) => first.some((f) => f.id === q.id));
    expect(repeats.length).toBeLessThanOrEqual(1);
  });

  it("the rooftop asks one question from every floor", () => {
    const round = buildFinalRound({ rng: seeded(5) });
    expect(round).toHaveLength(FINAL_ROUND_SIZE);
    expect(new Set(round.map((q) => q.floorId)).size).toBe(NUMBER_FLOORS.length);
  });
});

describe("progress: nothing is locked", () => {
  it("suggests the floors in order, then the rooftop", () => {
    let progress = emptyProgress();
    expect(getUpNext(progress)).toEqual({ kind: "floor", floorId: NUMBER_FLOORS[0]!.id });
    for (const floor of NUMBER_FLOORS) {
      expect(getUpNext(progress)).toEqual({ kind: "floor", floorId: floor.id });
      progress = processRound(progress, floor.id, "round1", passAll(buildFloorRound(floor, { rng: seeded(1) }))).progress;
    }
    expect(getUpNext(progress)).toEqual({ kind: "final" });
    const final = processRound(progress, NUMBER_TOWER_FINAL_ID, "final", passAll(buildFinalRound({ rng: seeded(2) })));
    expect(final.earnedBadge).toBe(true);
    expect(getUpNext(final.progress)).toEqual({ kind: "done" });
    expect(getSummary(final.progress).percent).toBe(100);
  });

  it("any floor can be played first; skipped floors stay up next", () => {
    const trillions = NUMBER_FLOORS.find((f) => f.id === "trillions")!;
    const progress = processRound(emptyProgress(), trillions.id, "round1", passAll(buildFloorRound(trillions))).progress;
    expect(getSummary(progress).passed).toBe(1);
    expect(getUpNext(progress)).toEqual({ kind: "floor", floorId: "zero-to-99" });
  });

  it("passes at 5 of 8 (4 of 6 checks, 9 of 12 rooftop), and the map item needs millions, billions and trillions", () => {
    expect(neededToPass(8, "round1")).toBe(5);
    expect(neededToPass(6, "round1")).toBe(4);
    expect(neededToPass(12, "final")).toBe(9);
    const answers = (right: number, total = 8) => Array.from({ length: total }, (_, i) => ({ questionId: `q${i}`, correct: i < right }));
    expect(processRound(emptyProgress(), "millions", "round1", answers(5)).passed).toBe(true);
    expect(processRound(emptyProgress(), "millions", "round1", answers(4)).passed).toBe(false);
    expect(processRound(emptyProgress(), "checks", "round1", answers(4, 6)).passed).toBe(true);
    expect(processRound(emptyProgress(), "checks", "round1", answers(3, 6)).passed).toBe(false);
    expect(processRound(emptyProgress(), NUMBER_TOWER_FINAL_ID, "final", answers(9, 12)).passed).toBe(true);
    expect(processRound(emptyProgress(), NUMBER_TOWER_FINAL_ID, "final", answers(8, 12)).passed).toBe(false);

    let progress = emptyProgress();
    for (const id of MAP_GOAL_FLOOR_IDS) {
      expect(isMapGoalMet(progress)).toBe(false);
      progress = processRound(progress, id, "round1", answers(8)).progress;
    }
    expect(isMapGoalMet(progress)).toBe(true);
  });

  it("keeps every saved floor and badge from before the change", () => {
    // Progress saved under the old 6-of-8 mark, as the server stores it.
    const saved = JSON.stringify({
      steps: {
        "zero-to-99": { passed: true, mastered: false, attempts: 3, bestAccuracy: 88, recentIds: ["a"] },
        millions: { passed: true, mastered: false, attempts: 5, bestAccuracy: 75, recentIds: [] },
        billions: { passed: false, mastered: false, attempts: 4, bestAccuracy: 50, recentIds: [] },
        "number-master": { passed: true, mastered: false, attempts: 1, bestAccuracy: 83, recentIds: [] },
      },
      badges: { numberMaster: true },
    });
    const before = normalizeProgress(saved);
    expect(getSummary(before).passed).toBe(2);
    // A missed round never takes a passed floor away.
    const missed = processRound(before, "millions", "round1", Array.from({ length: 8 }, (_, i) => ({ questionId: `m${i}`, correct: false })));
    expect(missed.progress.steps.millions!.passed).toBe(true);
    expect(missed.progress.steps.millions!.attempts).toBe(6);
    expect(missed.progress.badges.numberMaster).toBe(true);
    expect(getSummary(missed.progress)).toEqual(getSummary(before));
  });

  it("routes the activity to the Number Tower game", () => {
    expect(resolveActivityGameUi({ ui: "number-tower", content: JSON.stringify({ type: "number-tower" }) })).toBe("number-tower");
    expect(resolveActivityGameUi({ ui: null, content: JSON.stringify({ type: "number-tower" }) })).toBe("number-tower");
  });
});

describe("warm-ups", () => {
  for (const floor of NUMBER_FLOORS) {
    it(`${floor.id}: ${WARM_UP_SIZE} tap questions, no writing`, () => {
      for (let seed = 1; seed <= 25; seed++) {
        const round = buildWarmUpRound(floor, { rng: seeded(seed) });
        expect(round).toHaveLength(WARM_UP_SIZE);
        expect(round.some(isWriting)).toBe(false);
        expect(new Set(round.map((q) => q.id)).size).toBe(round.length);
      }
    });
  }

  it("never counts as a floor, never changes the map, and never takes a passed floor away", () => {
    const millions = NUMBER_FLOORS.find((f) => f.id === "millions")!;
    let progress = emptyProgress();
    for (let i = 0; i < 3; i++) {
      progress = processRound(progress, warmUpStepId(millions.id), "round1", passAll(buildWarmUpRound(millions, { rng: seeded(i + 1) }))).progress;
    }
    expect(getSummary(progress)).toEqual(getSummary(emptyProgress()));
    expect(getUpNext(progress)).toEqual({ kind: "floor", floorId: "zero-to-99" });
    expect(isMapGoalMet(progress)).toBe(false);
    expect(progress.steps[warmUpStepId(millions.id)]!.attempts).toBe(3);

    // Warm-ups round-trip through the saved shape alongside real floors.
    const withFloor = processRound(progress, millions.id, "round1", passAll(buildFloorRound(millions, { rng: seeded(9) }))).progress;
    const reloaded = normalizeProgress(JSON.stringify(withFloor));
    expect(reloaded.steps.millions!.passed).toBe(true);
    expect(reloaded.steps[warmUpStepId(millions.id)]!.attempts).toBe(3);
    expect(getSummary(reloaded).passed).toBe(1);
  });
});

describe("Number Tower recorded audio", () => {
  it("every spoken line in any round has a recorded clip on the list", async () => {
    const { allSpokenTexts, buildFloorRound, buildFinalRound, buildWarmUpRound } = await import("@/lib/number-tower/questions");
    const { NUMBER_FLOORS } = await import("@/lib/number-tower/floors");
    const recorded = new Set(allSpokenTexts());
    const missing = new Set<string>();
    for (let i = 0; i < 300; i++) {
      const rounds = [
        ...NUMBER_FLOORS.map((floor) => buildFloorRound(floor)),
        ...NUMBER_FLOORS.map((floor) => buildWarmUpRound(floor)),
        buildFinalRound(),
      ];
      for (const q of rounds.flat()) if (q.speak && !recorded.has(q.speak)) missing.add(q.speak);
    }
    expect([...missing]).toEqual([]);
  });

  it("no two lines share a clip file", async () => {
    const { allSpokenTexts, numberTowerAudioPath } = await import("@/lib/number-tower/questions");
    const texts = allSpokenTexts();
    expect(new Set(texts.map(numberTowerAudioPath)).size).toBe(texts.length);
  });
});
