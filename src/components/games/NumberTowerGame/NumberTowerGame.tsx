'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PointsToast } from '@/components/ui/PointsToast';
import { useResolvedLearnerReturnHref } from '@/hooks/useResolvedLearnerReturnHref';
import { resolveAudioUrl } from '@/lib/audio/url';
import { practiceAttemptKey } from '@/lib/practice-attempt-key';
import {
  emptyProgress,
  getStep,
  normalizeProgress,
  toServerRoundMode,
  type PathProgress,
  type PathRoundResult,
} from '@/lib/pattern-path/engine';
import { NUMBER_TOWER_FINAL_ID, getFloor } from '@/lib/number-tower/floors';
import { getSummary, getUpNext, isMapGoalMet, processRound, warmUpStepId, type NumberTowerMode } from '@/lib/number-tower/progress';
import {
  buildFinalRound,
  buildFloorRound,
  buildWarmUpRound,
  hasWarmUp,
  numberTowerAudioPath,
  type NumberQuestion,
} from '@/lib/number-tower/questions';
import { MapScreen } from './MapScreen';
import { ResultsScreen } from './ResultsScreen';
import { RoundScreen, type AnswerRecord } from './RoundScreen';
import { RuleCardScreen } from './RuleCardScreen';
import { PAPER, PAPER_GRID } from './theme';

interface NumberTowerGameProps {
  activityId: string;
  /** The original Numbers Game, linked as free practice. */
  extraPracticeActivityId?: string;
}

/** A warm-up is tap-only practice for a floor, saved apart from the floor itself. */
type Selection = { kind: 'floor'; floorId: string } | { kind: 'warmup'; floorId: string } | { kind: 'final' };
type Phase = 'loading' | 'map' | 'rule' | 'round' | 'results';

const stepIdFor = (sel: Selection) =>
  sel.kind === 'floor' ? sel.floorId : sel.kind === 'warmup' ? warmUpStepId(sel.floorId) : NUMBER_TOWER_FINAL_ID;
const modeFor = (sel: Selection): NumberTowerMode => (sel.kind === 'final' ? 'final' : 'round1');
const titleFor = (sel: Selection) => {
  if (sel.kind === 'final') return 'Number Master';
  const title = getFloor(sel.floorId)?.title ?? 'Number Tower';
  return sel.kind === 'warmup' ? `${title}: warm-up` : title;
};
const tagFor = (sel: Selection) => {
  if (sel.kind === 'final') return 'Rooftop';
  const floor = getFloor(sel.floorId);
  return floor?.zone === 'street' ? 'Main Street' : `Floor ${floor?.number ?? ''}`;
};

function speakWithBrowser(text: string, slow: boolean) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = slow ? 0.55 : 0.85;
  utterance.lang = 'en-US';
  const voice = window.speechSynthesis
    .getVoices()
    .find((v) => v.lang.startsWith('en-US') || v.name.includes('US') || v.name.includes('American'));
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

/**
 * Recorded ElevenLabs clip for each line (public/audio/number-tower, on Blob), slowed
 * down for "Play slowly". Falls back to the browser voice if a clip is missing.
 */
function useSpeak() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  useEffect(
    () => () => {
      audioRef.current?.pause();
      audioRef.current = null;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    },
    []
  );
  return useCallback((text: string, slow = false) => {
    if (typeof window === 'undefined') return;
    audioRef.current?.pause();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    const audio = new Audio(resolveAudioUrl(numberTowerAudioPath(text)));
    audio.playbackRate = slow ? 0.7 : 1;
    audioRef.current = audio;
    let fellBack = false;
    const fallBack = () => {
      if (fellBack || audioRef.current !== audio) return;
      fellBack = true;
      speakWithBrowser(text, slow);
    };
    audio.addEventListener('error', fallBack, { once: true });
    audio.play().catch((err: unknown) => {
      // NotAllowedError = no user tap yet; the browser voice would be blocked too.
      if (err instanceof DOMException && err.name === 'NotAllowedError') return;
      fallBack();
    });
  }, []);
}

export function NumberTowerGame({ activityId, extraPracticeActivityId }: NumberTowerGameProps) {
  const router = useRouter();
  const returnHref = useResolvedLearnerReturnHref({ fallbackHref: '/dashboard' });
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const speak = useSpeak();

  const [phase, setPhase] = useState<Phase>('loading');
  const [progress, setProgress] = useState<PathProgress>(emptyProgress);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [questions, setQuestions] = useState<NumberQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [roundResult, setRoundResult] = useState<PathRoundResult | null>(null);
  const [pointsAwarded, setPointsAwarded] = useState<number | null>(null);
  const [toast, setToast] = useState<{ points: number; key: number } | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/activity/progress?activityId=${encodeURIComponent(activityId)}`);
        const data = res.ok ? ((await res.json()) as { categoryData?: unknown }) : null;
        if (!cancelled) setProgress(normalizeProgress(data?.categoryData));
      } catch {
        if (!cancelled) setSaveError('Your saved progress could not load. You can still play.');
      } finally {
        if (!cancelled) setPhase('map');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activityId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [phase, index]);

  const startRound = useCallback(
    (sel: Selection) => {
      const recentIds = getStep(progress, stepIdFor(sel)).recentIds;
      const floor = sel.kind === 'final' ? undefined : getFloor(sel.floorId);
      const qs =
        sel.kind === 'final'
          ? buildFinalRound({ recentIds })
          : !floor
            ? []
            : sel.kind === 'warmup'
              ? buildWarmUpRound(floor, { recentIds })
              : buildFloorRound(floor, { recentIds });
      setSelection(sel);
      setQuestions(qs);
      setIndex(0);
      setAnswers([]);
      setRoundResult(null);
      setPointsAwarded(null);
      setPhase('round');
    },
    [progress]
  );

  /** Floors open on their rule card; the rooftop starts right away. */
  const open = useCallback(
    (sel: Selection) => {
      if (sel.kind === 'floor') {
        setSelection(sel);
        setPhase('rule');
      } else {
        startRound(sel);
      }
    },
    [startRound]
  );

  const save = useCallback(
    async (result: PathRoundResult) => {
      try {
        const res = await fetch('/api/activity/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Idempotency-Key': practiceAttemptKey(result) },
          body: JSON.stringify({
            activityId,
            progress: getSummary(result.progress).percent,
            status: isMapGoalMet(result.progress) ? 'completed' : 'in_progress',
            categoryData: result.progress,
            groupId: result.stepId,
            roundMode: toServerRoundMode(result.mode),
            roundAccuracy: result.accuracy,
            roundExercisesCompleted: result.total,
          }),
        });
        if (!res.ok) throw new Error('save failed');
        const data = (await res.json()) as { pointsAwarded?: number };
        const points = data.pointsAwarded ?? 0;
        setPointsAwarded(points);
        if (points > 0) setToast({ points, key: Date.now() });
      } catch {
        setPointsAwarded(0);
        setSaveError('Progress could not be saved. Check your internet and play again.');
      }
    },
    [activityId]
  );

  const handleAnswered = useCallback(
    (record: AnswerRecord) => {
      setAnswers((prev) => (prev.length > index ? prev : [...prev, record]));
    },
    [index]
  );

  const handleNext = useCallback(() => {
    if (!selection) return;
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      return;
    }
    const result = processRound(
      progress,
      stepIdFor(selection),
      modeFor(selection),
      questions.map((q, i) => ({ questionId: q.id, correct: answers[i]?.correct === true }))
    );
    setProgress(result.progress);
    setRoundResult(result);
    setPhase('results');
    void save(result);
  }, [index, questions, answers, selection, progress, save]);

  const nextAction = useMemo(() => {
    if (!roundResult || !selection) return null;
    if (selection.kind === 'warmup') {
      const floorSel: Selection = { kind: 'floor', floorId: selection.floorId };
      return { label: 'Start the floor round', climb: true, run: () => startRound(floorSel) };
    }
    if (!roundResult.passed) return { label: 'Try again', climb: false, run: () => startRound(selection) };
    const next = getUpNext(roundResult.progress);
    if (next.kind === 'floor') {
      const floor = getFloor(next.floorId);
      const label = floor ? (floor.zone === 'tower' ? `Up to Floor ${floor.number}: ${floor.title}` : `Next: ${floor.title}`) : 'Next floor';
      return { label, climb: true, run: () => open({ kind: 'floor', floorId: next.floorId }) };
    }
    if (next.kind === 'final') return { label: 'Up to the rooftop', climb: true, run: () => open({ kind: 'final' }) };
    return { label: 'Back to the tower', climb: false, run: () => setPhase('map') };
  }, [roundResult, selection, startRound, open]);

  const floor = selection && selection.kind !== 'final' ? getFloor(selection.floorId) : undefined;
  const warmUpFor = (floorId: string) => () => startRound({ kind: 'warmup', floorId });
  const canWarmUp = floor ? hasWarmUp(floor) : false;

  return (
    <div
      ref={scrollRef}
      className={`fixed inset-0 overflow-y-auto overscroll-contain touch-manipulation ${PAPER}`}
      style={{ ...PAPER_GRID, WebkitOverflowScrolling: 'touch' }}
    >
      {toast ? <PointsToast key={toast.key} points={toast.points} onComplete={() => setToast(null)} /> : null}

      {saveError ? (
        <div role="status" className="mx-auto mt-3 max-w-2xl rounded-xl border border-solid border-[#c2415f]/40 bg-[#fbe6ea] px-4 py-2 text-center text-sm font-bold text-[#7d1f37]">
          {saveError}
        </div>
      ) : null}

      {phase === 'loading' ? (
        <div className="flex min-h-dvh items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-5 h-14 w-14 animate-spin rounded-full border-4 border-solid border-[#d8d1bb] border-t-[#0e3b2e]" aria-hidden="true" />
            <p className="m-0 font-display text-lg">Opening the tower…</p>
          </div>
        </div>
      ) : null}

      {phase === 'map' ? (
        <MapScreen
          progress={progress}
          extraPracticeHref={extraPracticeActivityId ? `/activity/${extraPracticeActivityId}` : undefined}
          onBack={() => router.push(returnHref)}
          onPlayFloor={(floorId) => open({ kind: 'floor', floorId })}
          onPlayFinal={() => open({ kind: 'final' })}
        />
      ) : null}

      {phase === 'rule' && floor && selection ? (
        <RuleCardScreen
          floor={floor}
          speak={speak}
          onStart={() => startRound({ kind: 'floor', floorId: floor.id })}
          onWarmUp={canWarmUp ? warmUpFor(floor.id) : undefined}
          onBack={() => setPhase('map')}
        />
      ) : null}

      {phase === 'round' && selection ? (
        <RoundScreen
          title={titleFor(selection)}
          tag={tagFor(selection)}
          questions={questions}
          index={index}
          results={answers}
          onAnswered={handleAnswered}
          onNext={handleNext}
          onQuit={() => setPhase('map')}
          speak={speak}
        />
      ) : null}

      {phase === 'results' && roundResult && selection && nextAction ? (
        <ResultsScreen
          kicker={`${tagFor(selection)} · ${titleFor(selection)}`}
          result={roundResult}
          questions={questions}
          answers={answers}
          pointsAwarded={pointsAwarded}
          primaryLabel={nextAction.label}
          primaryIsClimb={nextAction.climb}
          onPrimary={nextAction.run}
          onAgain={() => startRound(selection)}
          onMap={() => setPhase('map')}
          warmUp={selection.kind === 'warmup'}
          onWarmUp={selection.kind === 'floor' && !roundResult.passed && canWarmUp ? warmUpFor(selection.floorId) : undefined}
        />
      ) : null}
    </div>
  );
}
