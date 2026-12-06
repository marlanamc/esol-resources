import { describe, expect, it } from "vitest";
import { comparePronunciationActivities, getPronunciationActivityDescriptor } from "@/lib/pronunciation-activity";
import { resolveActivityGameUi } from "@/lib/gamification/activity-points";

describe("pronunciation expansion metadata", () => {
  it("resolves the sentence listening game ui from content", () => {
    const gameUi = resolveActivityGameUi({
      content: JSON.stringify({
        type: "pronunciation-listening",
        targetSound: "B vs V",
        sentences: [],
      }),
    });

    expect(gameUi).toBe("pronunciation-listening");
  });

  it("uses pronunciation metadata to build explicit card copy", () => {
    const descriptor = getPronunciationActivityDescriptor({
      id: "pron-b-v-listening",
      title: "B vs V Listening",
      ui: "minimal-pairs",
      content: JSON.stringify({
        type: "minimal-pairs",
        contrastId: "b-v",
        meta: {
          skillFamily: "minimal-pairs",
          practiceMode: "listening",
          targetLabel: "B vs V",
          targetDescription: "hear the lip-and-teeth /v/ clearly before you move into sentence listening",
          recommendedOrder: 2,
        },
      }),
    });

    expect(descriptor.friendlyTitle).toBe("B vs V listening");
    expect(descriptor.pathChip).toBe("Path 2");
    expect(descriptor.motif).toBe("minimal-pairs");
  });

  it("sorts pronunciation activities by recommended order before title", () => {
    const activities = [
      {
        id: "pron-r-l-listening",
        title: "R vs L Listening",
        ui: "minimal-pairs",
        content: JSON.stringify({
          type: "minimal-pairs",
          contrastId: "r-l",
          meta: {
            skillFamily: "minimal-pairs",
            practiceMode: "listening",
            targetLabel: "R vs L",
            recommendedOrder: 3,
          },
        }),
      },
      {
        id: "pron-short-i-long-e-listening",
        title: "Short i vs Long e Listening",
        ui: "minimal-pairs",
        content: JSON.stringify({
          type: "minimal-pairs",
          contrastId: "short-i-long-e",
          meta: {
            skillFamily: "minimal-pairs",
            practiceMode: "listening",
            targetLabel: "Short i vs Long e",
            recommendedOrder: 1,
          },
        }),
      },
    ];

    const sorted = [...activities].sort(comparePronunciationActivities);

    expect(sorted.map((activity) => activity.id)).toEqual([
      "pron-short-i-long-e-listening",
      "pron-r-l-listening",
    ]);
  });
});

describe("pronunciation labs on the Course Map", () => {
  it("links the contentKind=map copies, not the Practice Library rows", async () => {
    // getVisibleMap drops activityIds whose activity isn't contentKind=map, so a
    // map tile pointing at a library lab is silently inert. The "-map" copies are
    // made by scripts/course-map/sync-pronunciation-map-wrappers.ts.
    const { COURSE_MAP_UNITS } = await import("@/lib/course-map-data");
    const pronIds = COURSE_MAP_UNITS.flatMap((u) => u.weeks)
      .flatMap((w) => w.items)
      .map((i) => i.activityId)
      .filter((id): id is string => !!id && id.startsWith("pron-"));
    expect(pronIds.length).toBeGreaterThan(0);
    for (const id of pronIds) expect(id).toMatch(/-map$/);
  });
});

describe("sentence listening audio", () => {
  it("plays a single-set recording with the same text for every mixed-review sentence", async () => {
    const { PRONUNCIATION_SENTENCE_LISTENING_SETS: sets, sentenceAudioId } = await import("@/data/pronunciation-sentence-listening");
    const textById = new Map(Object.values(sets).flatMap((s) => s.sentences.map((q) => [q.id, q.audioPrompt] as const)));
    for (const q of sets["mixed-review"].sentences) {
      const audioId = sentenceAudioId(q);
      expect(audioId.startsWith("mix-")).toBe(false);
      expect(textById.get(audioId)).toBe(q.audioPrompt);
    }
    expect(sentenceAudioId(sets["b-v"].sentences[0])).toBe(sets["b-v"].sentences[0].id);
  });
});
