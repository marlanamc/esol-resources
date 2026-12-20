import { RESCUE_COLLECTIONS } from '@/lib/word-rescue/content';
import type { CourseMapActivity, CourseMapUnit } from "@/lib/course-map";
import { parseCategoryData } from "@/lib/categoryData";
import { normalizeProgress } from "@/lib/pattern-path/engine";
import { getSummary as getTensePathSummary } from "@/lib/tense-path/progress";
import { getSummary as getSoundPathSummary } from "@/lib/sound-path/progress";
import { getSummary as getNumberTowerSummary } from "@/lib/number-tower/progress";
import {
    isVocabCategoryData,
    mergeVocabProgressRecords,
} from "@/lib/vocab/progress-merge";

const GRAMMAR_READER_PREFIX = "/grammar-reader/";

export type CourseMapProgressEntry = {
    status: string | null;
    categoryData: Record<string, unknown> | null;
};

/** Per activityId progress used by the course map (status + optional vocab mode data). */
export type CourseMapProgressState = Record<string, CourseMapProgressEntry>;

type CourseMapProgressRow = {
    activityId: string;
    status: string;
    categoryData: string | null;
    updatedAt?: Date;
};

function resolveProgressEntry(
    progress: CourseMapProgressState | Record<string, string | null>,
    activityId: string
): CourseMapProgressEntry | null {
    const value = progress[activityId];
    if (value === undefined) return null;
    if (typeof value === "string" || value === null) {
        return { status: value, categoryData: null };
    }
    return value;
}

export function buildCourseMapProgressState(rows: CourseMapProgressRow[]): CourseMapProgressState {
    const grouped = new Map<string, CourseMapProgressRow[]>();

    for (const row of rows) {
        const list = grouped.get(row.activityId) ?? [];
        list.push(row);
        grouped.set(row.activityId, list);
    }

    const state: CourseMapProgressState = {};

    for (const [activityId, activityRows] of grouped.entries()) {
        let merged: CourseMapProgressRow | null = null;

        for (const row of activityRows) {
            if (!merged) {
                merged = row;
                continue;
            }

            if (activityId === 'word-rescue') {
                // Account state is cumulative; select the newest snapshot, not the first completed row.
                merged = (row.updatedAt?.getTime() ?? 0) >= (merged.updatedAt?.getTime() ?? 0) ? row : merged;
                continue;
            }

            if (activityId === 'parts-of-speech-game') {
                const latest: CourseMapProgressRow = merged.updatedAt && row.updatedAt && row.updatedAt > merged.updatedAt ? row : merged;
                const older: CourseMapProgressRow = latest === merged ? row : merged;
                const latestData = parseCategoryData(latest.categoryData) ?? {};
                const olderData = parseCategoryData(older.categoryData) ?? {};
                const latestReview = latestData._partsOfSpeechReview as { version?: number; lessons?: object } | undefined;
                const olderReview = olderData._partsOfSpeechReview as { version?: number; lessons?: object } | undefined;
                const lessons = {
                    ...(olderReview?.version === 1 ? olderReview.lessons : {}),
                    ...(latestReview?.version === 1 ? latestReview.lessons : {}),
                };
                merged = { ...latest, status: merged.status === 'completed' || row.status === 'completed' ? 'completed' : latest.status,
                    categoryData: JSON.stringify({ ...latestData, _partsOfSpeechReview: { version: 1, lessons } }) };
                continue;
            }

            const vocabMerged = mergeVocabProgressRecords(
                {
                    progress: merged.status === "completed" ? 100 : 0,
                    status: merged.status,
                    categoryData: merged.categoryData,
                    updatedAt: merged.updatedAt ?? new Date(0),
                },
                {
                    progress: row.status === "completed" ? 100 : 0,
                    status: row.status,
                    categoryData: row.categoryData,
                    updatedAt: row.updatedAt ?? new Date(0),
                }
            );

            if (vocabMerged) {
                merged = {
                    activityId,
                    status: vocabMerged.status,
                    categoryData: vocabMerged.categoryData,
                    updatedAt: vocabMerged.updatedAt,
                };
                continue;
            }

            const mergedData = parseCategoryData(merged.categoryData);
            const rowData = parseCategoryData(row.categoryData);
            if (isVocabCategoryData(mergedData) || isVocabCategoryData(rowData)) {
                merged = row.updatedAt && merged.updatedAt && row.updatedAt > merged.updatedAt ? row : merged;
            } else if (row.status === "completed" || merged.status !== "completed") {
                merged = row.status === "completed" ? row : merged;
            }
        }

        state[activityId] = {
            status: merged?.status ?? null,
            categoryData: parseCategoryData(merged?.categoryData ?? null),
        };
    }

    return state;
}

export function parseGrammarReaderSlug(href?: string): string | null {
    if (!href?.startsWith(GRAMMAR_READER_PREFIX)) return null;
    const slug = href.slice(GRAMMAR_READER_PREFIX.length).split("?")[0]?.split("#")[0];
    return slug || null;
}

export function getMapActivityProgressId(activity: CourseMapActivity): string | null {
    if (activity.activityId) return activity.activityId;
    // A canonical library activity can be linked by href without a map-only ID.
    if (activity.href?.split('?')[0] === '/activity/word-rescue') return 'word-rescue';
    if (activity.href?.split('?')[0] === '/activity/parts-of-speech-game') return 'parts-of-speech-game';
    return null;
}

export function isMapActivityActionable(activity: CourseMapActivity): boolean {
    return (
        activity.status !== "planned" &&
        activity.status !== "locked" &&
        Boolean(activity.activityId || activity.href)
    );
}

export function isMapActivityCompleted(
    activity: CourseMapActivity,
    progress: CourseMapProgressState | Record<string, string | null>
): boolean {
    const progressId = getMapActivityProgressId(activity);
    if (!progressId) return false;

    if (hasFinishedMinimalPairRound(progressId, progress)) return true;

    const entry = resolveProgressEntry(progress, progressId);
    if (!entry) return false;

    if (progressId === 'word-rescue') {
        const collectionId = new URL(activity.href ?? '/', 'https://class-companion.local').searchParams.get('collection');
        const collection = RESCUE_COLLECTIONS.find(set => set.id === collectionId);
        const rescue = entry.categoryData?.wordRescue as { words?: Record<string, { attempts?: number }> } | undefined;
        if (!collection) return false;
        return collection.wordIds.filter(id => (rescue?.words?.[id]?.attempts ?? 0) > 0).length >= collection.wordIds.length;
    }

    // Weekly lessons share the activity but have independent completion records.
    if (progressId === 'parts-of-speech-game' && activity.href) {
        const lesson = new URL(activity.href, 'https://class-companion.local').searchParams.get('lesson');
        if (lesson) {
            const review = entry.categoryData?._partsOfSpeechReview as {
                version?: number; lessons?: Record<string, { completed?: boolean }>;
            } | undefined;
            return review?.version === 1 && review.lessons?.[lesson]?.completed === true;
        }
    }

    if (activity.vocabUi && entry.categoryData) {
        const modeData = entry.categoryData[activity.vocabUi] as { completed?: boolean } | undefined;
        if (modeData?.completed) return true;
    }

    if (hasFinishedPronunciationRound(entry.categoryData)) return true;

    return entry.status === "completed";
}

/** Minimal Pair Labs: `pron-<contrast>-listening` (library) and its `-map` copy. */
const MINIMAL_PAIR_LAB_ID = /^pron-(.+)-listening(?:-map)?$/;

/** The library twin of a Course Map lab copy; they share content, so a round on either counts. */
function minimalPairLabTwinIds(progressId: string): string[] {
    const contrast = progressId.match(MINIMAL_PAIR_LAB_ID)?.[1];
    return contrast ? [`pron-${contrast}-listening`, `pron-${contrast}-listening-map`] : [];
}

/**
 * The minimal-pairs game saves a finished round as `<contrast>: { attempts }`,
 * with `completed` only after every contrast in the game is done, and the
 * server holds the lab at "in_progress" anyway. One finished round of the
 * lab's own contrast, on the map copy or the library copy, makes it done.
 * (The map copies only arrived Dec 6 2026, so earlier rounds sit on the
 * library rows.)
 */
function hasFinishedMinimalPairRound(
    progressId: string,
    progress: CourseMapProgressState | Record<string, string | null>
): boolean {
    const contrast = progressId.match(MINIMAL_PAIR_LAB_ID)?.[1];
    if (!contrast) return false;
    return minimalPairLabTwinIds(progressId).some((id) => {
        const round = resolveProgressEntry(progress, id)?.categoryData?.[contrast] as
            | { completed?: unknown; attempts?: unknown }
            | undefined;
        return round?.completed === true || (typeof round?.attempts === "number" && round.attempts > 0);
    });
}

/** categoryData key prefix the pronunciation labs save a finished round under. */
export const PRONUNCIATION_ROUND_CATEGORY_PREFIX = "pronunciation-set:";

/**
 * The server holds pronunciation labs at "in_progress" forever (they are
 * open-ended practice, see resolveFinalProgressState), so their status never
 * reaches "completed". A finished round is recorded as
 * `pronunciation-set:<set>: { completed: true }` instead, and that is what
 * makes a lab done on the course map.
 */
function hasFinishedPronunciationRound(categoryData: Record<string, unknown> | null): boolean {
    if (!categoryData) return false;
    return Object.entries(categoryData).some(
        ([key, value]) =>
            key.startsWith(PRONUNCIATION_ROUND_CATEGORY_PREFIX) &&
            (value as { completed?: unknown } | null)?.completed === true
    );
}

/** Level games that can be "done" on the map before the whole game is finished. */
const PATH_GAME_SUMMARY: Record<string, typeof getTensePathSummary> = {
    "tense-path": getTensePathSummary,
    "sound-path": getSoundPathSummary,
    "number-tower": getNumberTowerSummary,
};

/**
 * "Done, keep going": a level game that met its map goal (counts as done) but
 * still has levels left. Returns a short label like "1 of 13 levels", or null
 * when the item is not done, is not a level game, or the final is passed.
 */
export function getMapActivityKeepGoing(
    activity: CourseMapActivity,
    progress: CourseMapProgressState | Record<string, string | null>
): string | null {
    const levels = getMapActivityKeepGoingLevels(activity, progress);
    const unit = getMapActivityLevelUnit(activity);
    return levels ? `${levels.passed} of ${levels.total} ${unit}` : null;
}

/** The same "done, keep going" state as numbers, for drawing a progress ring. */
export function getMapActivityKeepGoingLevels(
    activity: CourseMapActivity,
    progress: CourseMapProgressState | Record<string, string | null>
): { passed: number; total: number } | null {
    const progressId = getMapActivityProgressId(activity);
    const summarize = progressId ? PATH_GAME_SUMMARY[progressId] : undefined;
    if (!progressId || !summarize) return null;
    if (!isMapActivityCompleted(activity, progress)) return null;
    const entry = resolveProgressEntry(progress, progressId);
    const summary = summarize(normalizeProgress(entry?.categoryData ?? null));
    if (summary.finalPassed) return null;
    return { passed: summary.passed, total: summary.totalLevels };
}

/**
 * Levels passed so far in a level game that is NOT done yet, so the map can
 * show progress dots from the first passed level. Null when it isn't a level
 * game, nothing is passed yet, or the final is passed.
 */
export function getMapActivityLevelProgress(
    activity: CourseMapActivity,
    progress: CourseMapProgressState | Record<string, string | null>
): { passed: number; total: number } | null {
    const progressId = getMapActivityProgressId(activity);
    const summarize = progressId ? PATH_GAME_SUMMARY[progressId] : undefined;
    if (!progressId || !summarize) return null;
    const entry = resolveProgressEntry(progress, progressId);
    if (!entry) return null;
    const summary = summarize(normalizeProgress(entry.categoryData ?? null));
    if (summary.finalPassed || summary.passed === 0) return null;
    return { passed: summary.passed, total: summary.totalLevels };
}

/** "levels", or "floors" for Number Tower. */
export function getMapActivityLevelUnit(activity: CourseMapActivity): "levels" | "floors" {
    return getMapActivityProgressId(activity) === "number-tower" ? "floors" : "levels";
}

export function getActionableRequiredActivities(units: CourseMapUnit[]): CourseMapActivity[] {
    return units.flatMap((unit) =>
        unit.levels.flatMap((level) =>
            level.requiredActivities.filter(isMapActivityActionable)
        )
    );
}

export function collectGrammarReaderSlugs(units: CourseMapUnit[]): string[] {
    const slugs = new Set<string>();
    for (const unit of units) {
        for (const level of unit.levels) {
            for (const activity of [
                ...level.requiredActivities,
                ...(level.extraPractice ?? []),
            ]) {
                if (activity.activityId) continue;
                const slug = parseGrammarReaderSlug(activity.href);
                if (slug) slugs.add(slug);
            }
        }
    }
    return [...slugs];
}

export function enrichActivity(
    activity: CourseMapActivity,
    slugToActivityId: Map<string, string>
): CourseMapActivity {
    if (activity.activityId) return activity;

    const slug = parseGrammarReaderSlug(activity.href);
    if (slug) {
        const resolvedId = slugToActivityId.get(slug);
        if (resolvedId) {
            return { ...activity, activityId: resolvedId };
        }
    }

    if (!activity.href && !activity.activityId) {
        return { ...activity, status: "planned" };
    }

    return activity;
}

export function getCourseMapProgressActivityIds(units: CourseMapUnit[]): string[] {
    return Array.from(
        new Set(
            units
                .flatMap((unit) => unit.levels)
                .flatMap((level) => [
                    ...level.requiredActivities,
                    ...(level.extraPractice ?? []),
                ])
                .map(getMapActivityProgressId)
                .filter((id): id is string => Boolean(id))
                .flatMap((id) => [id, ...minimalPairLabTwinIds(id)])
        )
    );
}

/** Test helper: enrich units with a pre-built slug → activityId map (no DB). */
export function enrichCourseMapUnitsWithGrammarIdMap(
    units: CourseMapUnit[],
    slugToActivityId: Record<string, string>
): CourseMapUnit[] {
    const map = new Map(Object.entries(slugToActivityId));
    return units.map((unit) => ({
        ...unit,
        levels: unit.levels.map((level) => ({
            ...level,
            requiredActivities: level.requiredActivities.map((activity) =>
                enrichActivity(activity, map)
            ),
            extraPractice: level.extraPractice?.map((activity) =>
                enrichActivity(activity, map)
            ),
        })),
    }));
}
