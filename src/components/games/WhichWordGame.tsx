'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { resolveAudioUrl } from '@/lib/audio/url';
import { saveActivityProgress } from '@/lib/activityProgress';
import { PointsToast } from '@/components/ui/PointsToast';
import {
  WHICH_WORD_TIPS,
  fillTemplate,
  whichWordAudioPath,
  type WhichWordContent,
  type WhichWordItem,
} from '@/data/pronunciation-which-word';

interface Props {
  content: WhichWordContent;
  activityId?: string;
  assignmentId?: string | null;
}

interface Round {
  item: WhichWordItem;
  /** Which of item.words the audio says. */
  spoken: 0 | 1;
  /** Display order of the two word buttons. */
  order: [0 | 1, 0 | 1];
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function buildRounds(content: WhichWordContent): Round[] {
  return shuffle(content.items)
    .slice(0, content.roundSize)
    .map((item) => ({
      item,
      spoken: Math.random() < 0.5 ? 0 : 1,
      order: Math.random() < 0.5 ? [0, 1] : [1, 0],
    }));
}

function SentenceWithWord({ template, word }: { template: string; word: string }) {
  const [before, after] = template.split('___');
  return (
    <>
      {before}
      <mark className="rounded bg-teal-100 dark:bg-teal-400/20 px-1 font-black text-teal-900 dark:text-teal-100">{word}</mark>
      {after}
    </>
  );
}

export default function WhichWordGame({ content, activityId, assignmentId }: Props) {
  const [rounds, setRounds] = useState<Round[]>([]);
  const [index, setIndex] = useState(0);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [selected, setSelected] = useState<0 | 1 | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [done, setDone] = useState(false);
  const [pointsToast, setPointsToast] = useState<{ points: number; key: number } | null>(null);

  // Built on the client only, so server and client render the same first frame.
  useEffect(() => setRounds(buildRounds(content)), [content]);

  const round = rounds[index] ?? null;
  const answered = selected !== null;
  const correctCount = useMemo(() => results.filter(Boolean).length, [results]);

  const play = useCallback(async (item: WhichWordItem, wordIndex: 0 | 1) => {
    try {
      const audio = new Audio(resolveAudioUrl(whichWordAudioPath(item.id, wordIndex)));
      await new Promise<void>((resolve, reject) => {
        audio.oncanplaythrough = () => resolve();
        audio.onerror = () => reject();
        audio.load();
      });
      await audio.play();
      return;
    } catch {
      // No recording yet: fall back to the browser voice.
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(fillTemplate(item.template, item.words[wordIndex].word));
    utterance.lang = 'en-US';
    utterance.rate = 0.8;
    window.speechSynthesis.speak(utterance);
  }, []);

  const handlePlay = useCallback(() => {
    if (!round) return;
    setHasPlayed(true);
    void play(round.item, round.spoken);
  }, [play, round]);

  const handleAnswer = useCallback(
    (wordIndex: 0 | 1) => {
      if (!round || answered) return;
      setSelected(wordIndex);
      setResults((prev) => [...prev, wordIndex === round.spoken]);
    },
    [answered, round]
  );

  const finish = useCallback(async () => {
    setDone(true);
    if (!activityId) return;
    const accuracy = rounds.length ? Math.round((correctCount / rounds.length) * 100) : 0;
    const result = await saveActivityProgress(activityId, 100, 'completed', accuracy, 'pronunciation-set:which-word', assignmentId);
    if (result?.pointsAwarded && result.pointsAwarded > 0) {
      setPointsToast({ points: result.pointsAwarded, key: Date.now() });
    }
  }, [activityId, assignmentId, correctCount, rounds.length]);

  const handleNext = useCallback(() => {
    if (index >= rounds.length - 1) {
      void finish();
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setHasPlayed(false);
  }, [finish, index, rounds.length]);

  const restart = useCallback(() => {
    setRounds(buildRounds(content));
    setIndex(0);
    setSelected(null);
    setHasPlayed(false);
    setResults([]);
    setDone(false);
  }, [content]);

  const card =
    'rounded-[32px] border border-slate-200 dark:border-slate-100/10 bg-white dark:bg-slate-100/5 px-5 py-6 shadow-xl sm:px-8';

  if (!round) return null;

  if (done) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col gap-5">
        {pointsToast ? <PointsToast points={pointsToast.points} key={pointsToast.key} /> : null}
        <section className={card}>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-6 w-6 text-emerald-500" aria-hidden />
            <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Finished</p>
          </div>
          <h2 className="mt-3 text-3xl font-black text-slate-900 dark:text-slate-100">
            {correctCount} of {rounds.length} correct
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Tap 🔊 to hear any sentence again.</p>
          <ul className="mt-5 flex flex-col gap-2">
            {rounds.map((r, i) => (
              <li
                key={r.item.id}
                className="flex items-center gap-3 rounded-xl border border-slate-100 dark:border-slate-100/10 bg-slate-50 dark:bg-slate-100/5 px-4 py-3"
              >
                {results[i] ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" aria-label="Correct" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-rose-400" aria-label="Not correct" />
                )}
                <p className="flex-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  <SentenceWithWord template={r.item.template} word={r.item.words[r.spoken].word} />
                </p>
                <button
                  type="button"
                  onClick={() => void play(r.item, r.spoken)}
                  aria-label={`Play: ${fillTemplate(r.item.template, r.item.words[r.spoken].word)}`}
                  className="rounded-full p-2 text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-400/10"
                >
                  <Volume2 className="h-4 w-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={restart}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 dark:bg-slate-600 px-5 py-2.5 text-sm font-bold text-white dark:text-slate-50 transition hover:bg-slate-800 dark:hover:bg-slate-500"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
            Play again
          </button>
        </section>
      </div>
    );
  }

  const spokenWord = round.item.words[round.spoken];
  const otherIndex: 0 | 1 = round.spoken === 0 ? 1 : 0;
  const otherWord = round.item.words[otherIndex];
  const isCorrect = selected === round.spoken;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <section className={card}>
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-300">Which word?</p>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
            {index + 1} of {rounds.length}
          </p>
        </div>

        <p className="mt-4 text-sm font-medium text-slate-700 dark:text-slate-200">{content.instructions}</p>

        <button
          type="button"
          onClick={handlePlay}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-teal-600 px-6 py-3 text-base font-bold text-white dark:text-slate-50 shadow-sm transition hover:bg-teal-500"
        >
          <Volume2 className="h-5 w-5 shrink-0" aria-hidden />
          {hasPlayed ? 'Play again' : 'Play sentence'}
        </button>

        <p className="mt-6 text-2xl font-semibold leading-snug text-slate-900 dark:text-slate-100 sm:text-3xl">
          {answered ? (
            <SentenceWithWord template={round.item.template} word={spokenWord.word} />
          ) : (
            <>
              {round.item.template.split('___')[0]}
              <span className="inline-block min-w-[4.5rem] border-b-4 border-teal-500 align-baseline" aria-label="blank">
                &nbsp;
              </span>
              {round.item.template.split('___')[1]}
            </>
          )}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          {round.order.map((wordIndex) => {
            const word = round.item.words[wordIndex];
            const state = !answered
              ? 'idle'
              : wordIndex === round.spoken
                ? 'right'
                : wordIndex === selected
                  ? 'wrong'
                  : 'idle';
            const stateClass =
              state === 'right'
                ? 'border-emerald-500 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-400/15'
                : state === 'wrong'
                  ? 'border-rose-400 bg-rose-50 dark:border-rose-300 dark:bg-rose-400/15'
                  : 'border-slate-200 bg-white dark:border-slate-100/25 dark:bg-slate-100/10';
            return (
              <button
                key={wordIndex}
                type="button"
                disabled={!hasPlayed || answered}
                onClick={() => handleAnswer(wordIndex)}
                className={`rounded-2xl border-2 px-4 py-5 text-center text-2xl font-black text-slate-900 dark:text-slate-100 transition enabled:hover:border-teal-400 disabled:cursor-default ${stateClass} ${!hasPlayed ? 'opacity-50' : ''}`}
              >
                {word.word}
              </button>
            );
          })}
        </div>
        {!hasPlayed ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Play the sentence first.</p>
        ) : null}

        {answered ? (
          <div className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-100/10 bg-slate-50 dark:bg-slate-100/5 px-5 py-4">
            <p className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
              {isCorrect ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-300" aria-hidden />
              )}
              <span>
                {isCorrect ? 'Yes!' : 'Not this time.'} You heard <span className="font-black">{spokenWord.word}</span>.
              </span>
            </p>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-200">
              {WHICH_WORD_TIPS[round.item.contrast][spokenWord.sound]}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void play(round.item, round.spoken)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 dark:border-slate-100/25 px-4 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-100/10"
              >
                <Volume2 className="h-4 w-4" aria-hidden />
                {spokenWord.word}
              </button>
              <button
                type="button"
                onClick={() => void play(round.item, otherIndex)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 dark:border-slate-100/25 px-4 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-100/10"
              >
                <Volume2 className="h-4 w-4" aria-hidden />
                Hear the other one: {otherWord.word}
              </button>
            </div>
          </div>
        ) : null}

        {answered ? (
          <button
            type="button"
            onClick={handleNext}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-slate-900 dark:bg-slate-600 px-6 py-3 text-base font-bold text-white dark:text-slate-50 transition hover:bg-slate-800 dark:hover:bg-slate-500"
          >
            {index >= rounds.length - 1 ? 'See my score' : 'Next'}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        ) : null}
      </section>
    </div>
  );
}
