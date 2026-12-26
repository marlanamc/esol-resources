'use client';

import { motion } from 'framer-motion';
import { ArrowUp, PenLine, RotateCcw, Trophy } from 'lucide-react';
import type { PathRoundResult } from '@/lib/pattern-path/engine';
import { neededToPass, type NumberTowerMode } from '@/lib/number-tower/progress';
import { correctText, isWriting, type NumberQuestion } from '@/lib/number-tower/questions';
import { Flap, NumberStrip, FlapText } from './Flaps';
import { flapFont } from './fonts';
import type { AnswerRecord } from './RoundScreen';
import { CARD, CARD_LIFT, GOLD, GOLD_BUTTON, HEADER, INK_BUTTON, MUTED } from './theme';

interface ResultsScreenProps {
  kicker: string;
  result: PathRoundResult;
  questions: NumberQuestion[];
  answers: AnswerRecord[];
  pointsAwarded: number | null;
  primaryLabel: string;
  primaryIsClimb: boolean;
  onPrimary: () => void;
  onAgain: () => void;
  onMap: () => void;
  /** This round was a warm-up: practice, with no pass or fail. */
  warmUp?: boolean;
  /** Offered after a missed floor round: practice before trying again. */
  onWarmUp?: () => void;
}

function MissedDisplay({ q }: { q: NumberQuestion }) {
  const d = q.display;
  if (d.kind === 'number') return <NumberStrip n={d.n} labels highlight={d.highlight} maxSize="md" />;
  if (d.kind === 'flaps') return <FlapText text={d.text} size="sm" />;
  if (d.kind === 'check') return <FlapText text={`$${d.dollars.toLocaleString('en-US')}`} size="sm" />;
  if (d.kind === 'words') return <span className="font-display text-xl">{d.text}</span>;
  return null;
}

export function ResultsScreen({
  kicker,
  result,
  questions,
  answers,
  pointsAwarded,
  primaryLabel,
  primaryIsClimb,
  onPrimary,
  onAgain,
  onMap,
  warmUp = false,
  onWarmUp,
}: ResultsScreenProps) {
  const mode: NumberTowerMode = result.mode === 'final' ? 'final' : 'round1';
  const needed = neededToPass(result.total, mode);
  const heading = warmUp
    ? 'Warm-up done'
    : result.earnedBadge
      ? 'Number Master!'
      : result.passed
        ? mode === 'final'
          ? 'Rooftop cleared!'
          : 'Floor cleared!'
        : 'Almost there';
  const sub = warmUp
    ? 'That was practice. Now try the floor round.'
    : result.passed
      ? ''
      : `You need ${needed} of ${result.total}. Try again: you will get new numbers.`;

  const writingIdx = questions.map((q, i) => (isWriting(q) ? i : -1)).filter((i) => i >= 0);
  const tapIdx = questions.map((q, i) => (isWriting(q) ? -1 : i)).filter((i) => i >= 0);
  const count = (idx: number[]) => idx.filter((i) => answers[i]?.correct).length;
  const missed = questions.map((q, i) => ({ q, a: answers[i] })).filter(({ a }) => a && !a.correct);

  return (
    <div className="flex min-h-full flex-col pb-10">
      <header className={`${HEADER} px-4 pb-7 pt-8 sm:px-8`}>
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mx-auto flex max-w-[38rem] flex-col items-center gap-3 text-center"
        >
          <span className={`text-xs font-bold uppercase tracking-[0.18em] ${GOLD}`}>{kicker}</span>
          <span className="flex items-center gap-1" aria-label={`${result.correct} of ${result.total} correct`}>
            {String(result.correct).split('').map((d, i) => (
              <Flap key={`c${i}`} char={d} size="lg" />
            ))}
            <span aria-hidden="true" className={`${flapFont.className} px-1 text-3xl font-bold text-[#8fa89c]`}>/</span>
            {String(result.total).split('').map((d, i) => (
              <Flap key={`t${i}`} char={d} size="lg" dim />
            ))}
          </span>
          <h1 className="m-0 flex items-center gap-2 font-display text-3xl font-bold text-[#ffffff]! sm:text-4xl">
            {result.earnedBadge ? <Trophy size={30} className="text-[#e2b33c]" aria-hidden="true" /> : null}
            {heading}
          </h1>
          {sub ? <p className="m-0 max-w-md text-base text-[#d7e2dc]">{sub}</p> : null}
          {pointsAwarded !== null && pointsAwarded > 0 ? (
            <span className="rounded-full bg-[#e2b33c] px-4 py-1.5 text-sm font-bold text-[#16211c]">+{pointsAwarded} points</span>
          ) : null}
        </motion.div>
      </header>

      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 pt-5 sm:px-8">
        <div className={`grid gap-3 ${writingIdx.length > 0 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          <div className={`${CARD} flex flex-col gap-0.5 rounded-2xl! px-4 py-3`}>
            <span className={`text-sm ${MUTED}`}>Tap questions</span>
            <span className="text-2xl font-bold">
              {count(tapIdx)} of {tapIdx.length}
            </span>
          </div>
          {writingIdx.length > 0 ? (
            <div className={`${CARD} flex flex-col gap-0.5 rounded-2xl! px-4 py-3`}>
              <span className={`flex items-center gap-1.5 text-sm ${MUTED}`}>
                <PenLine size={14} aria-hidden="true" /> Writing
              </span>
              <span className="text-2xl font-bold">
                {count(writingIdx)} of {writingIdx.length}
              </span>
            </div>
          ) : null}
        </div>

        {missed.length > 0 ? (
          <section aria-label="Look again" className="flex flex-col gap-3">
            <h2 className="m-0 font-display text-xl text-current">Look again</h2>
            {missed.map(({ q, a }, i) => (
              <div key={`${q.id}-${i}`} className={`${CARD} ${CARD_LIFT} flex flex-col gap-3 px-3 py-4`}>
                <div className="flex justify-center overflow-x-auto">
                  <MissedDisplay q={q} />
                </div>
                <div className="flex flex-col gap-1 px-1 text-base leading-snug">
                  {a?.given ? (
                    <>
                      <span className={`text-sm ${MUTED}`}>You {isWriting(q) ? 'wrote' : 'chose'}</span>
                      <span className="font-bold text-[#9b2c47] line-through decoration-2 dark:text-[#f39ab0]">{a.given}</span>
                    </>
                  ) : null}
                  <span className={`mt-1 text-sm ${MUTED}`}>Correct</span>
                  <span className="font-bold text-[#0b5f5f] dark:text-[#7fd6d0]">{correctText(q)}</span>
                  <span className={`mt-1 text-sm ${MUTED}`}>{q.explain}</span>
                </div>
              </div>
            ))}
          </section>
        ) : null}

        <div className="flex-1" />
        <div className="flex flex-col gap-3">
          <button type="button" onClick={onPrimary} className={`${GOLD_BUTTON} h-14 text-lg`} autoFocus>
            {primaryIsClimb ? <ArrowUp size={20} aria-hidden="true" /> : <RotateCcw size={20} aria-hidden="true" />}
            {primaryLabel}
          </button>
          <div className="flex gap-3">
            {primaryIsClimb ? (
              <button type="button" onClick={onAgain} className={`${INK_BUTTON} h-12 flex-1 text-base`}>
                {warmUp ? 'Warm up again' : 'Play again'}
              </button>
            ) : null}
            {onWarmUp ? (
              <button type="button" onClick={onWarmUp} className={`${INK_BUTTON} h-12 flex-1 text-base`}>
                Warm up first
              </button>
            ) : null}
            <button type="button" onClick={onMap} className={`${INK_BUTTON} h-12 flex-1 text-base`}>
              Back to the tower
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
