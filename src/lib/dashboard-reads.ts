import { cache } from "react";
import { prisma } from "@/lib/database/prisma";
import { withPrismaReadRetry } from "@/lib/database/retry";
import { getLearnerState, type LearnerMode } from "@/lib/learner-mode";
import { getWeeklyRankForUser } from "@/lib/gamification/gamification";

// Server-render request scope only: fresh enrollment and points on the next request.
// Keep retries inside cache so a transient failure is not memoized before retrying.
export const getDashboardLearnerState = cache((userId: string) =>
    withPrismaReadRetry(() => getLearnerState(prisma, userId))
);

// Primitive keys let layout and page share matching reads; different classes
// remain isolated. null represents the independent-learners leaderboard.
export const getDashboardWeeklyRank = cache((userId: string, classId: string | null) =>
    getWeeklyRankForUser(userId, classId === null ? { independentOnly: true } : { classId })
);

export async function getStudentDashboardContext(userId: string): Promise<{
    learnerMode: LearnerMode;
    leaderboardRank: number | null;
}> {
    const learnerState = await getDashboardLearnerState(userId);

    const learnerMode = learnerState.mode;

    if (learnerMode === "independent") {
        const rank = await getDashboardWeeklyRank(userId, null);
        return {
            learnerMode,
            leaderboardRank: rank !== null && rank <= 3 ? rank : null,
        };
    }

    if (!learnerState.primaryClassId) {
        return {
            learnerMode,
            leaderboardRank: null,
        };
    }

    const rank = await getDashboardWeeklyRank(userId, learnerState.primaryClassId);
    return {
        learnerMode,
        leaderboardRank: rank !== null && rank <= 3 ? rank : null,
    };
}

