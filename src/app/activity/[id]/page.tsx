import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import Script from "next/script";
import { isInteractiveGuideContent, isLegacyGuideContent, isVocabularyContent } from "@/types/activity";
import ActivityRenderer from "@/components/renderers/ActivityRenderer";
import { ActivityProgressBadge } from "@/components/renderers/ActivityProgressBadge";
import { CategoryProgressDisplay } from "@/components/renderers/CategoryProgressDisplay";
import { GrammarReader } from "@/components/grammar-reader/GrammarReader";
import { completionKeyFromActivityTitle } from "@/utils/completionKey";
import { numbersGameCategoryNames } from "@/data/numbersGameCategories";
import { resolveActivityGameUi } from "@/lib/gamification/activity-points";
import NetworkStatusBanner from "@/components/system/NetworkStatusBanner";
import SubmissionOutboxManager from "@/components/system/SubmissionOutboxManager";
import { ContextualBackButton } from "@/components/navigation/ContextualBackButton";
import { LearnerMenu } from "@/components/navigation/LearnerMenu";
import { getVocabActivityDisplayTitle } from "@/lib/vocab/display";
import { loadActivityPageData } from "./activity-page-data";
import { loadGuideQuestionsWeek } from "@/lib/learner/class-questions-data";

interface Props {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ assignment?: string; ui?: string; returnTo?: string }>;
}

export default async function ActivityPage({ params, searchParams }: Props) {
    const { id } = await params;
    const { assignment: assignmentId, ui, returnTo } = await searchParams;

    const { activity, parsedContent, submission, progressValue, categoryData, viewer } = await loadActivityPageData({
        activityId: id,
        assignmentId,
        returnTo,
    });
    const isVerbQuiz =
        !!parsedContent &&
        typeof parsedContent === "object" &&
        "type" in parsedContent &&
        parsedContent.type === "verb-quiz";
    const isWeeklyQuiz =
        !!parsedContent &&
        typeof parsedContent === "object" &&
        "type" in parsedContent &&
        parsedContent.type === "weekly-quiz";
    const userRole = viewer.userRole;
    // Every signed-in role can queue a submission (the outbox only needs a session),
    // so every role needs the manager that replays it. Teachers and admins taking a
    // quiz otherwise keep a queued attempt forever, and it blocks later attempts.
    const studentReliabilityOverlays = (
        <>
            {userRole === "student" && <NetworkStatusBanner />}
            <SubmissionOutboxManager />
        </>
    );

    // If activity is an external URL wrapper, redirect server-side to avoid flash
    // Skip for gerund-infinitive game - always show the game (bypasses maintenance redirect)
    const isGerundInfinitiveGame =
        id === "gerund-infinitive-game" ||
        activity.ui === "gerund-infinitive" ||
        (parsedContent && typeof parsedContent === "object" && "type" in parsedContent && (parsedContent as Record<string, unknown>).type === "gerund-infinitive");
    if (!isGerundInfinitiveGame && parsedContent && typeof parsedContent === "object") {
        const externalUrl = (parsedContent as Record<string, unknown>).externalUrl;
        if (typeof externalUrl === "string") {
            redirect(externalUrl);
        }
    }

    // Check if this is an interactive or legacy guide
    const isInteractiveGuide =
        parsedContent && (isInteractiveGuideContent(parsedContent) || isLegacyGuideContent(parsedContent));
    const shouldShowHeaderProgressBadge = activity.type !== "vocabulary";
    const activityForRender = { ...activity, ui: ui || activity.ui };
    const gameUi = activity.type === "game"
        ? resolveActivityGameUi(activityForRender)
        : null;
    const isComparisonBattleGame = gameUi === "comparison-battle";
    const standardPageClassName = "min-h-dvh bg-bg";
    const standardHeaderClassName = "bg-white dark:bg-[#162b3d] shadow-sm border-b border-gray-200 dark:border-white/10";
    const standardTitleClassName = "text-text";
    const standardContentCardClassName = isVerbQuiz
        ? "p-0 bg-transparent shadow-none border-0"
        : isComparisonBattleGame || isWeeklyQuiz
            ? "bg-transparent p-0 shadow-none border-0 sm:bg-white sm:dark:bg-[#162b3d] sm:shadow sm:rounded-lg sm:p-6 sm:dark:border sm:dark:border-white/10"
        : "bg-white dark:bg-[#162b3d] shadow sm:rounded-lg p-6 dark:border dark:border-white/10";
    const standardMainClassName = isComparisonBattleGame || isWeeklyQuiz
        ? "max-w-7xl mx-auto py-0 sm:py-6 sm:px-6 lg:px-8"
        : "max-w-7xl mx-auto py-6 sm:px-6 lg:px-8";
    const standardInnerClassName = isComparisonBattleGame
        ? "px-0 py-0 sm:px-0 sm:py-6 space-y-6"
        : isWeeklyQuiz
            ? "px-4 py-5 sm:px-0 sm:py-6 space-y-6"
            : "px-4 py-6 sm:px-0 space-y-6";

    // Grammar interactive guides should use the dedicated GrammarReader (newer UI + correct HTML rendering).
    if (activity.category === "grammar" && parsedContent && isInteractiveGuideContent(parsedContent)) {
        // Classroom learners can ask about the guide at the end; a failed lookup just hides the box.
        const questionsWeek = viewer.userRole === "student" ? await loadGuideQuestionsWeek(viewer.userId, id).catch(() => null) : null;
        return (
            <div className="min-h-dvh bg-bg">
                {studentReliabilityOverlays}
                <GrammarReader
                    content={parsedContent}
                    completionKey={completionKeyFromActivityTitle(activity.title)}
                    activityId={id}
                    questionsWeek={questionsWeek}
                />
            </div>
        );
    }

    // Vocabulary activities use the immersive shell for both the picker and the sub-activities.
    if (!isVerbQuiz && activity.type === "vocabulary" && parsedContent && isVocabularyContent(parsedContent)) {
        return renderImmersiveActivity(
            studentReliabilityOverlays,
            activityForRender,
            assignmentId,
            submission,
            id,
            progressValue,
            userRole,
            shouldShowHeaderProgressBadge
        );
    }

    if (gameUi === "word-rescue") {
        return <>{studentReliabilityOverlays}<ActivityRenderer activity={activityForRender} assignmentId={assignmentId} userRole={userRole} /></>;
    }

    // Immersive games should render in the full-screen themed shell instead of the standard light activity page.
    if (
        !isVerbQuiz &&
        (
            gameUi === "irregular-verbs" ||
            gameUi === "gerund-infinitive" ||
            gameUi === "matching" ||
            gameUi === "timeline-tenses" ||
            gameUi === "ed-pronunciation" ||
            gameUi === "minimal-pairs" ||
            gameUi === "pronunciation-listening" ||
            gameUi === "parts-of-speech" ||
            gameUi === "emotion-spin-wheel" ||
            gameUi === "cafe-catch-up" ||
            gameUi === "grammar-hospital" ||
            gameUi === "sentence-builder" ||
            gameUi === "tense-path" ||
            gameUi === "sound-path" ||
            gameUi === "number-tower" ||
            gameUi === "verb-speed-round"
        )
    ) {
        return renderImmersiveActivity(
            studentReliabilityOverlays,
            activityForRender,
            assignmentId,
            submission,
            id,
            progressValue,
            userRole,
            shouldShowHeaderProgressBadge
        );
    }

    // Full screen layout for interactive guides
    if (isInteractiveGuide) {
        return (
            <div className="fixed inset-0 bg-bg flex flex-col overflow-hidden">
                {studentReliabilityOverlays}
                {/* Minimal Header */}
                <header className="bg-white dark:bg-[#162b3d] border-b border-gray-200 dark:border-white/10 px-4 sm:px-6 py-3 sm:py-4 z-10 flex-shrink-0">
                    {/* Mobile Layout: Stacked */}
                    <div className="flex flex-col gap-2 sm:hidden">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <LearnerMenu mode="quiet" />
                                <ContextualBackButton className="flex-shrink-0" aria-label="Return to previous page" />
                            </div>
                            <h1 className="text-lg font-bold text-gray-900 dark:text-white truncate flex-1 min-w-0 text-center px-2">
                                {activity.title}
                            </h1>
                            {shouldShowHeaderProgressBadge && (
                                <ActivityProgressBadge activityId={id} initialProgress={progressValue} userRole={userRole} />
                            )}
                        </div>
                        {activity.description && (
                            <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-1">{activity.description}</p>
                        )}
                    </div>

                    {/* Desktop Layout: Horizontal */}
                    <div className="hidden sm:flex items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-4 mb-1">
                                <LearnerMenu mode="quiet" />
                                <ContextualBackButton aria-label="Return to previous page" />
                                <h1 className="text-xl font-bold text-gray-900 dark:text-white truncate">{activity.title}</h1>
                            </div>
                            {activity.description && (
                                <p className="text-sm text-gray-600 dark:text-gray-400 ml-0 mt-1 line-clamp-2">{activity.description}</p>
                            )}
                        </div>
                        <div className="ml-4 flex-shrink-0">
                            {shouldShowHeaderProgressBadge && (
                                <ActivityProgressBadge activityId={id} initialProgress={progressValue} userRole={userRole} />
                            )}
                        </div>
                    </div>
                </header>

                {/* Full Screen Guide */}
                <div className="flex-1 overflow-hidden min-h-0">
                    <ActivityRenderer
                        activity={activityForRender}
                        assignmentId={assignmentId}
                        existingSubmission={submission}
                        userRole={userRole}
                    />
                </div>

                {/* Load presentation mode scripts */}
                <Script src="/assets/js/guide-presentation.js" strategy="afterInteractive" />
            </div>
        );
    }

    // Full-screen layout for comparison battle game
    if (isComparisonBattleGame) {
        return (
            <div className="fixed inset-0 bg-bg flex flex-col overflow-hidden">
                {studentReliabilityOverlays}
                <header className={standardHeaderClassName}>
                    <div className="relative py-4 px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col gap-2 sm:hidden">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <LearnerMenu mode="quiet" />
                                    <ContextualBackButton className="flex-shrink-0" aria-label="Return to previous page" />
                                </div>
                                {shouldShowHeaderProgressBadge && (
                                    <ActivityProgressBadge activityId={id} initialProgress={progressValue} userRole={userRole} />
                                )}
                            </div>
                            <h1 className={`text-base font-bold line-clamp-2 leading-snug ${standardTitleClassName}`}>{activity.title}</h1>
                        </div>
                        <div className="hidden sm:flex items-center justify-between gap-4">
                            <div className="flex shrink-0 items-center gap-3">
                                <LearnerMenu mode="quiet" />
                                <ContextualBackButton aria-label="Return to previous page" />
                            </div>
                            <h1 className={`min-w-0 flex-1 break-words text-center text-2xl font-bold ${standardTitleClassName}`}>{activity.title}</h1>
                            {shouldShowHeaderProgressBadge && (
                                <ActivityProgressBadge activityId={id} initialProgress={progressValue} userRole={userRole} />
                            )}
                        </div>
                    </div>
                </header>
                <div className="flex-1 overflow-y-auto">
                    <ActivityRenderer
                        activity={activityForRender}
                        assignmentId={assignmentId}
                        existingSubmission={submission}
                        userRole={userRole}
                    />
                </div>
            </div>
        );
    }

    // Standard layout for other activities
    return (
        <div className={standardPageClassName}>
            {studentReliabilityOverlays}
            <header className={standardHeaderClassName}>
                <div className="relative py-4 px-4 sm:px-6 lg:px-8">
                    {/* Mobile Layout: Stacked */}
                    <div className="flex flex-col gap-2 sm:hidden">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                                <LearnerMenu mode="quiet" />
                                <ContextualBackButton className="flex-shrink-0" aria-label="Return to previous page" />
                            </div>
                            {shouldShowHeaderProgressBadge && (
                                <ActivityProgressBadge activityId={id} initialProgress={progressValue} userRole={userRole} />
                            )}
                        </div>
                        <h1 className={`text-base sm:text-lg font-bold line-clamp-2 leading-snug ${standardTitleClassName}`}>
                            {activity.title}
                        </h1>
                    </div>

                    {/* Desktop Layout: Horizontal */}
                    <div className="hidden sm:flex items-center justify-between gap-4">
                        <div className="flex shrink-0 items-center gap-3">
                            <LearnerMenu mode="quiet" />
                            <ContextualBackButton aria-label="Return to previous page" />
                        </div>

                        {/* Keep long titles in flow so the header grows with them. */}
                        <h1 className={`min-w-0 flex-1 break-words text-center text-2xl font-bold ${standardTitleClassName}`}>
                            {activity.title}
                        </h1>

                        {/* Progress Badge */}
                        {shouldShowHeaderProgressBadge && (
                            <ActivityProgressBadge activityId={id} initialProgress={progressValue} userRole={userRole} />
                        )}
                    </div>
                </div>
            </header>
                <main className={standardMainClassName}>
                    <div className={standardInnerClassName}>

                    {/* Activity Content */}
                    <div className={standardContentCardClassName}>
                        <ActivityRenderer
                            activity={activityForRender}
                            assignmentId={assignmentId}
                            existingSubmission={submission}
                            userRole={userRole}
                        />
                    </div>

                    {/* Category Progress for Numbers Game */}
                    {id === 'numbers-game' && categoryData && (
                        <CategoryProgressDisplay
                            activityId={id}
                            categoryNames={numbersGameCategoryNames}
                            initialCategoryData={categoryData}
                        />
                    )}

                    {/* Submission Status */}
                    {submission && submission.status === "graded" && (
                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/50 rounded-lg p-6">
                            <h3 className="text-lg font-semibold text-green-900 dark:text-green-300 mb-2">Graded</h3>
                            {submission.score !== null && (
                                <p className="text-2xl font-bold text-green-700 dark:text-green-400 mb-2">
                                    Score: {submission.score}%
                                </p>
                            )}
                            {submission.feedback && (
                                <div className="mt-4">
                                    <p className="text-sm font-medium text-green-800 dark:text-green-400 mb-1">Feedback:</p>
                                    <p className="text-green-700 dark:text-green-300">{submission.feedback}</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

function renderImmersiveActivity(
    overlays: ReactNode,
    activity: Parameters<typeof ActivityRenderer>[0]["activity"],
    assignmentId: string | undefined,
    submission: Parameters<typeof ActivityRenderer>[0]["existingSubmission"],
    activityId: string,
    progressValue: number | null | undefined,
    userRole: string | null | undefined,
    shouldShowHeaderProgressBadge: boolean
) {
    const immersiveGameUi = activity.type === "game" ? resolveActivityGameUi(activity) : null;
    const headerTitle =
        activity.type === "vocabulary"
            ? getVocabActivityDisplayTitle({
                id: activityId,
                title: activity.title,
                description: activity.description,
            })
            : activity.title;
    const shouldRenderImmersiveHeader =
        !(activity.type === "vocabulary" && activity.ui) &&
        immersiveGameUi !== "irregular-verbs" &&
        immersiveGameUi !== "gerund-infinitive" &&
        immersiveGameUi !== "parts-of-speech" &&
        immersiveGameUi !== "timeline-tenses" &&
        immersiveGameUi !== "emotion-spin-wheel" &&
        immersiveGameUi !== "grammar-hospital" &&
        immersiveGameUi !== "sentence-builder" &&
        immersiveGameUi !== "tense-path" &&
        immersiveGameUi !== "sound-path" &&
        immersiveGameUi !== "number-tower" &&
        immersiveGameUi !== "cafe-catch-up";
    return (
        <div className="min-h-dvh bg-bg flex flex-col">
            {overlays}
            {shouldRenderImmersiveHeader && (
                <header className={`border-b border-white/10 bg-bg/95 backdrop-blur-md shadow-sm flex-shrink-0 ${activity.type === "vocabulary" ? "hidden md:block" : ""}`}>
                    <div className="relative px-4 py-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col gap-2 sm:hidden">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <LearnerMenu mode="quiet" />
                                    <ContextualBackButton className="flex-shrink-0" aria-label="Return to previous page" />
                                </div>
                                {shouldShowHeaderProgressBadge && (
                                    <ActivityProgressBadge activityId={activityId} initialProgress={progressValue} userRole={userRole} />
                                )}
                            </div>
                            <h1
                                className="text-base font-bold line-clamp-2 leading-snug"
                                style={{ color: "var(--text-color)" }}
                            >
                                {headerTitle}
                            </h1>
                        </div>

                        <div className="hidden sm:flex items-center justify-between gap-4">
                            <div className="flex shrink-0 items-center gap-3">
                                <LearnerMenu mode="quiet" />
                                <ContextualBackButton aria-label="Return to previous page" />
                            </div>

                            <h1
                                className="min-w-0 flex-1 break-words text-center text-2xl font-bold"
                                style={{ color: "var(--text-color)" }}
                            >
                                {headerTitle}
                            </h1>

                            {shouldShowHeaderProgressBadge && (
                                <ActivityProgressBadge activityId={activityId} initialProgress={progressValue} userRole={userRole} />
                            )}
                        </div>
                    </div>
                </header>
            )}

            <div className="flex-1 min-h-0 bg-bg">
                <ActivityRenderer
                    activity={activity}
                    assignmentId={assignmentId}
                    existingSubmission={submission}
                    userRole={userRole}
                />
            </div>
        </div>
    );
}
