import { prisma } from "@/lib/database/prisma";
import { withPrismaReadRetry } from "@/lib/database/retry";
import { getVisibleMap, type VisibleMapMode } from "@/lib/course-map";
import {
    getActionableRequiredActivities,
    getMapActivityKeepGoingLevels,
    isMapActivityActionable,
    isMapActivityCompleted,
    type CourseMapProgressState,
} from "@/lib/course-map-progress";
import {
    enrichCourseMapUnitsWithGrammarIds,
    loadCourseMapProgressState,
} from "@/lib/course-map-progress.server";
import {
    buildCourseMapCatchUp,
    buildMapActivityHref,
    limitCatchUpToStartWeek,
    type CatchUpWeek,
    findFirstIncompleteRequired,
    resolveWeekActivityLaunch,
} from "@/lib/course-map-navigation";
import {
    resolveCurrentWeek,
    resolveEarlyAccessWeek,
    resolveScheduledTeachingWeek,
    visibleWeekNumbers,
} from "@/lib/course-map-current-week";
import {
    formatNextUpActivityTitle,
    getCourseMapEstimatedMinutesForActivity,
} from "@/lib/course-map-hero";
import { isLearnerVisibleActivity } from "@/lib/learner/visibility";
import { getEffectiveLearnerMode } from "@/lib/learner-preview";
import type { TimelineItem, TimelineStatus } from "@/components/dashboard/ActivityTimeline";
import type { CourseMapActivity, CourseMapUnit } from "@/lib/course-map";

function buildItemHref(activity: CourseMapActivity): string {
    return buildMapActivityHref(activity) ?? "/dashboard/map";
}

/**
 * How many weeks (in the student's visible map) are fully finished — every
 * actionable required activity done. Unlike `weekComplete`, this isn't scoped
 * to the current calendar week: a week counted here stays counted once the
 * calendar moves on, so a student doesn't lose credit for finishing early.
 */
function countCompletedWeeks(
    units: CourseMapUnit[],
    guidedProgress: CourseMapProgressState
): number {
    let count = 0;
    for (const unit of units) {
        for (const level of unit.levels) {
            const actionable = level.requiredActivities.filter(
                (activity) => activity.status !== "planned" && isMapActivityActionable(activity)
            );
            if (actionable.length === 0) continue;
            const done = actionable.filter((activity) =>
                isMapActivityCompleted(activity, guidedProgress)
            ).length;
            if (done >= actionable.length) count++;
        }
    }
    return count;
}

function toTimelineItem(activity: CourseMapActivity, status: TimelineStatus): TimelineItem {
    return {
        activityId: activity.id,
        title: activity.title,
        type: activity.activityType,
        vocabUi: activity.vocabUi,
        estMinutes: getCourseMapEstimatedMinutesForActivity(activity),
        status,
        href: buildItemHref(activity),
    };
}

interface CurrentWeekSnapshot {
    weekNumber: number;
    weekTitle: string;
    weekGoal?: string;
    unitNumber: number;
    unitTitle: string;
    unitMonth: string;
    progress: { done: number; total: number };
    items: TimelineItem[];
    mode: VisibleMapMode;
    units: CourseMapUnit[];
    guidedProgress: CourseMapProgressState;
    /** Next week, when it is open before class moves to it. */
    earlyAccessWeekNumber: number | null;
}

async function buildCurrentWeekSnapshot(
    user: { id: string; role?: string | null },
    options?: { mode?: VisibleMapMode; now?: Date; weekNumber?: number }
): Promise<CurrentWeekSnapshot | null> {
    const learnerMode = options?.mode ?? (await getEffectiveLearnerMode(user.id, user));
    const { units: rawUnits } = await getVisibleMap(user, { mode: learnerMode });
    if (rawUnits.length === 0) return null;

    const units = await enrichCourseMapUnitsWithGrammarIds(rawUnits);
    const guidedProgress = await loadCourseMapProgressState(user.id, units);

    // Classroom learners follow the school calendar; independent learners keep
    // their progress-based week. resolveCurrentWeek owns that choice.
    const progressMatch = findFirstIncompleteRequired(units, guidedProgress);
    const visibleWeeks = visibleWeekNumbers(units);
    const resolved = resolveCurrentWeek({
        mode: learnerMode,
        visibleWeeks,
        progressWeek: progressMatch?.weekNumber ?? null,
        ...(options?.now ? { now: options.now } : {}),
    });
    if (!resolved) return null;

    const targetWeekNumber = options?.weekNumber ?? resolved.weekNumber;
    const currentUnit = units.find((u) =>
        u.levels.some((l) => l.levelNumber === targetWeekNumber)
    );
    const currentLevel = currentUnit?.levels.find((l) => l.levelNumber === targetWeekNumber);

    if (!currentUnit || !currentLevel) return null;

    let foundCurrent = false;
    const actionable = currentLevel.requiredActivities.filter((a) => a.status !== "planned");

    const items: TimelineItem[] = actionable.map((activity) => {
        if (!isMapActivityActionable(activity)) {
            return toTimelineItem(activity, "locked");
        }
        if (isMapActivityCompleted(activity, guidedProgress)) {
            const keepGoingLevels = getMapActivityKeepGoingLevels(activity, guidedProgress);
            return {
                ...toTimelineItem(activity, "done"),
                ...(keepGoingLevels
                    ? { keepGoing: `${keepGoingLevels.passed} of ${keepGoingLevels.total} levels`, keepGoingLevels }
                    : {}),
            };
        }
        if (!foundCurrent) {
            foundCurrent = true;
            return toTimelineItem(activity, "current");
        }
        return toTimelineItem(activity, "todo");
    });

    const done = items.filter((i) => i.status === "done").length;
    const total = items.filter((i) => i.status !== "locked").length;

    return {
        weekNumber: currentLevel.levelNumber,
        weekTitle: currentLevel.levelTitle,
        weekGoal: currentLevel.levelGoal,
        unitNumber: currentUnit.unitNumber,
        unitTitle: currentUnit.unitTitle,
        unitMonth: currentUnit.month,
        progress: { done, total },
        items,
        mode: learnerMode,
        units,
        guidedProgress,
        earlyAccessWeekNumber: resolveEarlyAccessWeek(resolved, visibleWeeks, options?.now),
    };
}

async function loadAssignmentByActivityId(userId: string): Promise<
    Record<string, { assignmentId: string }>
> {
    const enrollments = await withPrismaReadRetry(() =>
        prisma.classEnrollment.findMany({
            where: { studentId: userId, status: "active" },
            include: {
                class: {
                    include: {
                        assignments: {
                            select: {
                                id: true,
                                activityId: true,
                                activity: {
                                    select: {
                                        isReleased: true,
                                        content: true,
                                        deletedAt: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        })
    );

    const assignmentByActivityId: Record<string, { assignmentId: string }> = {};
    for (const enrollment of enrollments) {
        for (const assignment of enrollment.class.assignments) {
            if (!isLearnerVisibleActivity(assignment.activity)) continue;
            if (!assignmentByActivityId[assignment.activityId]) {
                assignmentByActivityId[assignment.activityId] = { assignmentId: assignment.id };
            }
        }
    }
    return assignmentByActivityId;
}

/** Completion markers for the current week, or an explicit course week (including catch-up work). */
export async function getCurrentWeekCompletion(
    user: { id: string; role?: string | null },
    options?: { now?: Date; weekNumber?: number }
): Promise<{ weekComplete: boolean; weeklyQuizComplete: boolean; completedWeeksCount: number }> {
    const snapshot = await buildCurrentWeekSnapshot(user, options);
    if (!snapshot) return { weekComplete: false, weeklyQuizComplete: false, completedWeeksCount: 0 };
    const quizzes = snapshot.items.filter(item => item.type === "quiz");
    return {
        weekComplete: snapshot.progress.total > 0 && snapshot.progress.done >= snapshot.progress.total,
        weeklyQuizComplete: quizzes.length > 0 && quizzes.every(item => item.status === "done"),
        completedWeeksCount: countCompletedWeeks(snapshot.units, snapshot.guidedProgress),
    };
}

/** Has this learner finished every actionable required activity in their current course-map week? */
export async function isCurrentWeekComplete(
    user: { id: string; role?: string | null },
    options?: { now?: Date }
): Promise<boolean> {
    const snapshot = await buildCurrentWeekSnapshot(user, options);
    if (!snapshot) return false;
    return snapshot.progress.total > 0 && snapshot.progress.done >= snapshot.progress.total;
}

export interface StudentCourseMapStatus {
    currentWeek: { number: number; title: string; done: number; total: number; percent: number };
    /** Finished every actionable required activity in the current week. */
    weekComplete: boolean;
    /** Progress across every actionable required activity in the student's visible map. */
    overall: { done: number; total: number; percent: number };
    /** Count of visible weeks fully finished — persists once earned, regardless of which week is current. */
    completedWeeksCount: number;
    /** Every visible week up to the current one, oldest first, for the teacher's week grid. */
    weeks: StudentCourseMapWeek[];
}

export interface StudentCourseMapWeek {
    number: number;
    title: string;
    done: number;
    total: number;
    /** Titles of the required items not done yet, in map order. */
    left: string[];
}

/** Required-item progress for each visible week up to `throughWeek`, the same test the map uses. */
export function summarizeCourseMapWeeks(
    units: CourseMapUnit[],
    guidedProgress: CourseMapProgressState,
    throughWeek: number
): StudentCourseMapWeek[] {
    return units
        .flatMap((unit) => unit.levels)
        .filter((level) => level.levelNumber <= throughWeek)
        .sort((a, b) => a.levelNumber - b.levelNumber)
        .map((level) => {
            const actionable = level.requiredActivities.filter(
                (activity) => activity.status !== "planned" && isMapActivityActionable(activity)
            );
            const left = actionable
                .filter((activity) => !isMapActivityCompleted(activity, guidedProgress))
                .map((activity) => activity.title);
            return {
                number: level.levelNumber,
                title: level.levelTitle,
                done: actionable.length - left.length,
                total: actionable.length,
                left,
            };
        });
}

/**
 * Current-week completion plus overall progress through the visible course
 * map, from one shared snapshot load instead of two separate ones.
 */
export async function getStudentCourseMapStatus(
    user: { id: string; role?: string | null },
    options?: { now?: Date }
): Promise<StudentCourseMapStatus | null> {
    const snapshot = await buildCurrentWeekSnapshot(user, options);
    if (!snapshot) return null;

    const weekComplete =
        snapshot.progress.total > 0 && snapshot.progress.done >= snapshot.progress.total;

    const actionable = getActionableRequiredActivities(snapshot.units);
    const total = actionable.length;
    const done = actionable.filter((activity) =>
        isMapActivityCompleted(activity, snapshot.guidedProgress)
    ).length;
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;

    return {
        currentWeek: {
            number: snapshot.weekNumber,
            title: snapshot.weekTitle,
            ...snapshot.progress,
            percent: snapshot.progress.total > 0 ? Math.round(snapshot.progress.done / snapshot.progress.total * 100) : 0,
        },
        weekComplete,
        overall: { done, total, percent },
        completedWeeksCount: countCompletedWeeks(snapshot.units, snapshot.guidedProgress),
        weeks: summarizeCourseMapWeeks(snapshot.units, snapshot.guidedProgress, snapshot.weekNumber),
    };
}

export interface ProfileCourseMapProgress {
    currentWeekNumber: number;
    /** Weeks up to and including the current one, oldest first. */
    weeks: CatchUpWeek[];
    /** Count of visible weeks fully finished, same as getCurrentWeekCompletion. */
    completedWeeksCount: number;
}

/** Course-map progress for the student profile: past weeks to finish plus this week. */
export async function getProfileCourseMapProgress(
    user: { id: string; role?: string | null },
    options?: { now?: Date }
): Promise<ProfileCourseMapProgress | null> {
    const snapshot = await buildCurrentWeekSnapshot(user, options);
    if (!snapshot) return null;

    const [assignmentByActivityId, startWeek] = await Promise.all([
        loadAssignmentByActivityId(user.id),
        snapshot.mode === "classroom" ? loadClassroomStartWeek(user.id) : Promise.resolve(null),
    ]);
    return {
        currentWeekNumber: snapshot.weekNumber,
        weeks: limitCatchUpToStartWeek(
            buildCourseMapCatchUp(
                snapshot.units,
                snapshot.guidedProgress,
                snapshot.weekNumber,
                assignmentByActivityId
            ),
            startWeek
        ),
        completedWeeksCount: countCompletedWeeks(snapshot.units, snapshot.guidedProgress),
    };
}

/**
 * The course week a classroom student started in: their current class
 * enrollment (or the class start, if later) mapped onto the school calendar.
 * Null when there is no active enrollment, so nothing is hidden.
 */
async function loadClassroomStartWeek(userId: string): Promise<number | null> {
    const enrollment = await withPrismaReadRetry(() =>
        prisma.classEnrollment.findFirst({
            where: { studentId: userId, status: "active" },
            orderBy: { joinedAt: "desc" },
            select: { joinedAt: true, class: { select: { createdAt: true } } },
        })
    ).catch(() => null);
    if (!enrollment) return null;
    const startedAt = new Date(Math.max(enrollment.joinedAt.getTime(), enrollment.class.createdAt.getTime()));
    return resolveScheduledTeachingWeek(startedAt)?.weekNumber ?? null;
}

export interface ThisWeekPanelData {
    weekNumber: number;
    weekTitle: string;
    weekGoal?: string;
    unitNumber: number;
    unitTitle: string;
    unitMonth: string;
    progress: { done: number; total: number };
    items: TimelineItem[];
}

export async function getThisWeekPanelData(user: {
    id: string;
    role?: string | null;
}): Promise<ThisWeekPanelData | null> {
    const snapshot = await buildCurrentWeekSnapshot(user);
    if (!snapshot) return null;

    const {
        mode: _mode,
        units: _units,
        guidedProgress: _guidedProgress,
        earlyAccessWeekNumber: _earlyAccessWeekNumber,
        ...data
    } = snapshot;
    return data;
}

export interface DashboardResumeData {
    weekNumber: number;
    weekTitle: string;
    weekGoal?: string;
    unitNumber: number;
    unitTitle: string;
    unitMonth: string;
    showUnitMonths: boolean;
    progress: { done: number; total: number };
    currentItem: TimelineItem;
    continueHref: string;
    continueLabel: "Start here" | "Continue" | "Review this week";
    mapHref: string;
    weekItems: TimelineItem[];
    /** Next week, when it is open before class moves to it. */
    earlyAccessWeekNumber: number | null;
}

export async function getDashboardResumeData(
    user: { id: string; role?: string | null },
    options?: { now?: Date }
): Promise<DashboardResumeData | null> {
    const snapshot = await buildCurrentWeekSnapshot(user, options);
    if (!snapshot) return null;

    const learnerMode = snapshot.mode;
    const assignmentByActivityId = await loadAssignmentByActivityId(user.id);
    // Scoped to the week the calendar put us on, so the button never jumps the
    // learner into a different week than the one the card is titled with.
    const launch = resolveWeekActivityLaunch(
        snapshot.units,
        snapshot.guidedProgress,
        snapshot.weekNumber,
        assignmentByActivityId
    );

    const currentItem =
        snapshot.items.find((item) => item.status === "current") ??
        snapshot.items.find((item) => item.status === "todo") ??
        snapshot.items[snapshot.items.length - 1];

    if (!currentItem) return null;

    const continueHref = launch?.href ?? currentItem.href;
    const mapHref = `/dashboard/map?week=${snapshot.weekNumber}&focus=next#week-${snapshot.weekNumber}`;

    const weekComplete =
        snapshot.progress.total > 0 && snapshot.progress.done >= snapshot.progress.total;
    const continueLabel = weekComplete
        ? "Review this week"
        : snapshot.progress.done === 0
          ? "Start here"
          : "Continue";

    return {
        weekNumber: snapshot.weekNumber,
        weekTitle: snapshot.weekTitle,
        weekGoal: snapshot.weekGoal,
        unitNumber: snapshot.unitNumber,
        unitTitle: snapshot.unitTitle,
        unitMonth: snapshot.unitMonth,
        showUnitMonths: learnerMode === "classroom",
        progress: snapshot.progress,
        currentItem: {
            ...currentItem,
            ...(launch?.isReview ? { status: "done" as const } : {}),
            title: formatNextUpActivityTitle(launch?.title ?? currentItem.title),
        },
        continueHref,
        continueLabel,
        mapHref,
        weekItems: snapshot.items
            .filter((item) => item.status !== "locked")
            .map((item) => ({
                ...item,
                title: formatNextUpActivityTitle(item.title),
            })),
        earlyAccessWeekNumber: snapshot.earlyAccessWeekNumber,
    };
}
