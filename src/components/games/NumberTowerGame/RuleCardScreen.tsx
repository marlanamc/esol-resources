'use client';

import { ArrowLeft, PenLine, Volume2 } from 'lucide-react';
import type { NumberFloor } from '@/lib/number-tower/floors';
import { WARM_UP_SIZE, roundMix } from '@/lib/number-tower/questions';
import { FlapText, NumberStrip } from './Flaps';
import { CARD, CARD_LIFT, GOLD, GOLD_BUTTON, HEADER, HEADER_ICON_BUTTON, INK_BUTTON, MUTED } from './theme';

/** "Read **three**" → Read <b>three</b>. */
export function RichText({ text }: { text: string }) {
  const parts = text.split('**');
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <b key={i} className="font-bold text-current">
            {part}
          </b>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export function RuleExample({ floor, compact = false }: { floor: NumberFloor; compact?: boolean }) {
  const example = floor.rule.example;
  return typeof example === 'number' ? (
    <NumberStrip n={example} labels zeroLabel="say nothing" maxSize={compact ? 'md' : 'lg'} />
  ) : (
    <div className="flex justify-center">
      <FlapText text={example} size={compact ? 'md' : example.length > 7 ? 'md' : 'lg'} />
    </div>
  );
}

interface RuleCardScreenProps {
  floor: NumberFloor;
  onStart: () => void;
  /** Tap-only practice before the round; hidden when the floor has none. */
  onWarmUp?: () => void;
  onBack: () => void;
  speak: (text: string) => void;
}

export function RuleCardScreen({ floor, onStart, onWarmUp, onBack, speak }: RuleCardScreenProps) {
  const mix = roundMix(floor);
  return (
    <div className="flex min-h-full flex-col pb-10">
      <header className={`${HEADER} px-4 pb-5 pt-4 sm:px-8`}>
        <div className="mx-auto flex max-w-[38rem] items-center gap-3">
          <button type="button" onClick={onBack} aria-label="Back to the tower" className={HEADER_ICON_BUTTON}>
            <ArrowLeft size={22} aria-hidden="true" />
          </button>
          <div className="flex flex-col">
            <span className={`text-xs font-bold uppercase tracking-[0.14em] ${GOLD}`}>
              {floor.zone === 'tower' ? `Floor ${floor.number}` : 'Main Street'}
            </span>
            <h1 className="m-0 font-display text-3xl font-bold text-[#ffffff]!">{floor.title}</h1>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 pt-5 sm:px-8">
        <section className={`${CARD} ${CARD_LIFT} flex flex-col gap-4 px-4 py-5`}>
          <h2 className="m-0 text-center font-display text-2xl text-current">{floor.rule.heading}</h2>
          <RuleExample floor={floor} />
          <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
            {floor.rule.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-base leading-snug sm:text-lg">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ece7d6] text-sm font-bold text-[#3f3d35] dark:bg-white/10 dark:text-[#f2efe3]">
                  {i + 1}
                </span>
                <span className="pt-0.5">
                  <RichText text={step} />
                </span>
              </li>
            ))}
          </ol>
          <div className="flex items-center gap-3 rounded-xl bg-[#f7f5ec] p-3 dark:bg-white/5">
            <button
              type="button"
              onClick={() => speak(floor.rule.say)}
              aria-label="Listen"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0e3b2e]! text-[#f7f1dc]!"
            >
              <Volume2 size={22} aria-hidden="true" />
            </button>
            <span className="text-lg leading-snug">{floor.rule.say}</span>
          </div>
        </section>

        {floor.rule.tip ? (
          <div className="rounded-2xl border border-dashed border-[#c99a2a] bg-[#fff8e3] px-4 py-3 text-base leading-snug text-[#16211c] dark:bg-[#d49a1a]/15 dark:text-[#f2efe3]">
            <RichText text={floor.rule.tip} />
          </div>
        ) : null}

        <div className="flex-1" />
        <div className="flex flex-col gap-2.5">
          <p className={`m-0 flex items-center justify-center gap-1.5 text-sm ${MUTED}`}>
            {mix.total} questions ·{mix.total > mix.writing ? ` ${mix.total - mix.writing} tap ·` : ''}
            <PenLine size={14} aria-hidden="true" /> {mix.writing === mix.total ? 'all writing' : `${mix.writing} writing`}
          </p>
          <button type="button" onClick={onStart} className={`${GOLD_BUTTON} h-14 text-lg`} autoFocus>
            Start the round
          </button>
          {onWarmUp ? (
            <button type="button" onClick={onWarmUp} className={`${INK_BUTTON} h-12 text-base`}>
              Warm up first: {WARM_UP_SIZE} practice questions
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
