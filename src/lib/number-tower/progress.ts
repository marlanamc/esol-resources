import {
  createPathEngine,
  getStep,
  type PathProgress,
  type PathRoundMode,
  type PathRoundResult,
} from "@/lib/pattern-path/engine";
import { MAP_GOAL_FLOOR_IDS, NUMBER_FLOORS, NUMBER_TOWER_FINAL_ID } from "./floors";

/**
 * Number Tower keeps the path games' saved shape (steps + badges) and their
 * round scoring, with two differences: nothing is locked, and each floor is
 * one round (no Round 2). A floor is "done" once its round is passed.
 */

export const NUMBER_MASTER_BADGE = "numberMaster";

export type NumberTowerUpNext = { kind: "floor"; floorId: string } | { kind: "final" } | { kind: "done" };

/** Floors use the Round 1 pass mark; Number Master uses the final's. */
export type NumberTowerMode = Extract<PathRoundMode, "round1" | "final">;

/**
 * Number Tower's own pass marks, gentler than the other path games (Dec 2026,
 * after students found it too hard): 5 of 8 or 4 of 6 on a floor, 9 of 12 on
 * Number Master. Passing is never undone, so lowering these keeps every
 * student's passed floors. The server uses the same marks for points.
 */
export const NUMBER_TOWER_PASS_ACCURACY: Record<NumberTowerMode, number> = {
  round1: 60,
  final: 75,
};

/**
 * Warm-ups: short tap-only practice before a floor's round. Each is saved under
 * its own step id, so it never counts as a floor, never changes the summary,
 * the map or "up next", and keeps its own recent questions.
 */
export const WARM_UP_PREFIX = "warmup-";
export const warmUpStepId = (floorId: string) => `${WARM_UP_PREFIX}${floorId}`;
export const isWarmUpStepId = (stepId: string) => stepId.startsWith(WARM_UP_PREFIX);

const engine = createPathEngine<"tower">({
  worlds: [{ id: "tower" }],
  levels: NUMBER_FLOORS.map((f) => ({ id: f.id, world: "tower" as const })),
  finalId: NUMBER_TOWER_FINAL_ID,
  badgeKey: NUMBER_MASTER_BADGE,
  passAccuracy: NUMBER_TOWER_PASS_ACCURACY,
});

export function isFloorDone(progress: PathProgress, floorId: string): boolean {
  return getStep(progress, floorId).passed;
}

/** The next floor up that is not done yet, then the roof. Every floor stays playable. */
export function getUpNext(progress: PathProgress): NumberTowerUpNext {
  const floor = NUMBER_FLOORS.find((f) => !isFloorDone(progress, f.id));
  if (floor) return { kind: "floor", floorId: floor.id };
  if (!getStep(progress, NUMBER_TOWER_FINAL_ID).passed) return { kind: "final" };
  return { kind: "done" };
}

/**
 * Same shape as the other path games' summaries, so the course map and the
 * teacher view can read it. Floors have no Round 2 or checkpoints.
 */
export function getSummary(progress: PathProgress) {
  const passed = NUMBER_FLOORS.filter((f) => isFloorDone(progress, f.id)).length;
  const finalPassed = getStep(progress, NUMBER_TOWER_FINAL_ID).passed;
  const total = NUMBER_FLOORS.length + 1;
  return {
    passed,
    mastered: 0,
    totalLevels: NUMBER_FLOORS.length,
    checkpoints: 0,
    finalPassed,
    percent: Math.round(((passed + (finalPassed ? 1 : 0)) / total) * 100),
  };
}

/** "Done" on the course map: the week is "through trillions", so Millions, Billions and Trillions. */
export function isMapGoalMet(progress: PathProgress): boolean {
  return MAP_GOAL_FLOOR_IDS.every((id) => isFloorDone(progress, id));
}

export function processRound(
  progress: PathProgress,
  stepId: string,
  mode: NumberTowerMode,
  answers: Array<{ questionId: string; correct: boolean }>
): PathRoundResult {
  return engine.processRound(progress, stepId, mode, answers);
}

/** Correct answers needed to pass a round of this size. */
export function neededToPass(total: number, mode: NumberTowerMode): number {
  return Math.ceil((total * NUMBER_TOWER_PASS_ACCURACY[mode]) / 100);
}
