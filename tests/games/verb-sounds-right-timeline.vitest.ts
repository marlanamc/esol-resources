import { describe, expect, it } from "vitest";
import { buildVerbTimeline } from "@/components/games/verb-sounds-right-timeline";
import type { VerbSoundsRightItem } from "@/components/games/matching-game-parse";

function item(sentence: string, blanks: Array<[string, string]>): VerbSoundsRightItem {
  return {
    id: 1,
    sentence,
    blanks: blanks.map(([correctWord, tense]) => ({ correctWord, wrongWord: "x", explanation: "", tense })),
  };
}

describe("buildVerbTimeline", () => {
  it("only draws blanks up to the current one, so blank 2 is not revealed", () => {
    const it2 = item("At 3am last night, I _____ when the phone _____.", [
      ["was sleeping", "past-continuous"],
      ["rang", "past-simple"],
    ]);
    expect(buildVerbTimeline(it2, 0)?.map((r) => r.word)).toEqual(["was sleeping"]);
    const [bar, dot] = buildVerbTimeline(it2, 1)!;
    // The interruption sits inside the ongoing action.
    expect(bar.shape.kind).toBe("bar");
    expect(dot.shape.kind).toBe("dot");
    if (bar.shape.kind === "bar" && dot.shape.kind === "dot") {
      expect(dot.shape.at).toBeGreaterThan(bar.shape.from);
      expect(dot.shape.at).toBeLessThan(bar.shape.to);
    }
  });

  it("puts the second past action first after 'after' / 'because'", () => {
    const t = buildVerbTimeline(
      item("Yesterday, she _____ home after she _____ shopping.", [
        ["went", "past-simple"],
        ["finished", "past-simple"],
      ]),
      1
    )!;
    const at = t.map((r) => (r.shape.kind === "dot" ? r.shape.at : NaN));
    expect(at[1]).toBeLessThan(at[0]);
  });

  it("keeps sentence order for two past actions otherwise", () => {
    const t = buildVerbTimeline(
      item("She _____ the door and _____ inside.", [
        ["opened", "past-simple"],
        ["walked", "past-simple"],
      ]),
      1
    )!;
    const at = t.map((r) => (r.shape.kind === "dot" ? r.shape.at : NaN));
    expect(at[0]).toBeLessThan(at[1]);
  });

  it("draws present simple after 'by the time' as a future moment", () => {
    const t = buildVerbTimeline(
      item("By the time you _____ tonight, I _____ dinner.", [
        ["arrive", "present-simple"],
        ["will have finished", "future-perfect"],
      ]),
      1
    )!;
    expect(t[0]).toMatchObject({ tone: "future", shape: { kind: "dot" } });
    expect(t[1]).toMatchObject({ tone: "future", shape: { kind: "dot" } });
    // Dinner is finished before you arrive.
    expect(t[1].shape.kind === "dot" && t[0].shape.kind === "dot" && t[1].shape.at < t[0].shape.at).toBe(true);
  });

  it("ends past perfect continuous at the later past action", () => {
    const t = buildVerbTimeline(
      item("Yesterday, we _____ for two hours when she finally _____.", [
        ["had been waiting", "past-perfect-continuous"],
        ["arrived", "past-simple"],
      ]),
      1
    )!;
    const [waiting, arrived] = t;
    expect(waiting.shape.kind === "bar" && arrived.shape.kind === "dot" && waiting.shape.to === arrived.shape.at).toBe(true);
  });

  it("returns null when a tense is missing", () => {
    expect(buildVerbTimeline(item("I _____ it.", [["did", ""]]), 0)).toBeNull();
  });
});
