'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, PenLine, Play, Triangle, Trophy } from 'lucide-react';
import type { PathProgress } from '@/lib/pattern-path/engine';
import { getStep } from '@/lib/pattern-path/engine';
import {
  NUMBER_FLOORS,
  NUMBER_TOWER_FINAL_BONUS_POINTS,
  NUMBER_TOWER_FINAL_ID,
  STREET_FLOORS,
  TOWER_FLOORS,
  getFloor,
  type NumberFloor,
} from '@/lib/number-tower/floors';
import { getSummary, getUpNext, isFloorDone } from '@/lib/number-tower/progress';
import { roundMix } from '@/lib/number-tower/questions';
import { FlapText, MiniFlaps, NumberStrip } from './Flaps';
import { CARD, CARD_LIFT, CARD_SOFT, FAMILY_THEME, GOLD, GOLD_BUTTON, HEADER, HEADER_ICON_BUTTON, MUTED } from './theme';

interface MapScreenProps {
  progress: PathProgress;
  extraPracticeHref?: string;
  onBack: () => void;
  onPlayFloor: (floorId: string) => void;
  onPlayFinal: () => void;
}

export function MapScreen({ progress, extraPracticeHref, onBack, onPlayFloor, onPlayFinal }: MapScreenProps) {
  const summary = getSummary(progress);
  const upNext = getUpNext(progress);
  const upNextFloorId = upNext.kind === 'floor' ? upNext.floorId : null;
  const finalPassed = getStep(progress, NUMBER_TOWER_FINAL_ID).passed;

  return (
    <div className="pb-14">
      <header className={`${HEADER} px-4 pb-7 pt-4 sm:px-8`}>
        <div className="mx-auto flex max-w-[38rem] flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <button type="button" onClick={onBack} aria-label="Go back" className={HEADER_ICON_BUTTON}>
              <ArrowLeft size={22} aria-hidden="true" />
            </button>
            <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold">
              {summary.passed} of {summary.totalLevels} floors done
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <span className={`text-xs font-bold uppercase tracking-[0.18em] ${GOLD}`}>Numbers through trillions</span>
            <h1 className="m-0 font-display text-4xl leading-none text-[#ffffff]! sm:text-5xl">The Number Tower</h1>
            <p className="m-0 text-base text-[#d7e2dc] sm:text-lg">Climb from zero to a trillion. Read it, hear it, write it.</p>
          </div>
          <div className="flex justify-center pt-1">
            <FlapText text="1,000,000,000,000" label="One trillion" size="sm" />
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-2xl flex-col gap-5 px-4 pt-5 sm:px-8">
        <UpNextCard upNext={upNext} onPlayFloor={onPlayFloor} onPlayFinal={onPlayFinal} />

        <p className={`m-0 text-center text-sm ${MUTED}`}>
          Start at the bottom and climb. <span className="font-bold text-current">Every floor is open.</span>
        </p>

        <section aria-label="The tower" className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onPlayFinal}
            className="flex min-h-16 items-center justify-between gap-3 rounded-t-2xl rounded-b-md bg-[#16211c]! px-4 py-3 text-left text-[#f7f1dc]! hover:brightness-110 dark:bg-[#050a08]!"
          >
            <span className="flex flex-col">
              <span className={`text-xs font-bold uppercase tracking-[0.14em] ${GOLD}`}>Rooftop</span>
              <span className="whitespace-nowrap font-display text-lg font-bold">Number Master</span>
            </span>
            <span className="flex items-center gap-2 text-right text-xs text-[#c9d5ce] sm:text-sm">
              {finalPassed ? (
                <>
                  <Trophy size={18} className="text-[#e2b33c]" aria-hidden="true" /> Done
                </>
              ) : (
                <>Every floor mixed · +{NUMBER_TOWER_FINAL_BONUS_POINTS} bonus</>
              )}
            </span>
          </button>

          <ol className="relative m-0 flex list-none flex-col gap-2 p-0 py-1">
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-[15px] top-0 w-0.5"
              style={{ backgroundImage: 'repeating-linear-gradient(var(--nt-rail, #16211c) 0 6px, transparent 6px 10px)' }}
            />
            {[...TOWER_FLOORS].reverse().map((floor) => (
              <li key={floor.id}>
                <FloorRow floor={floor} done={isFloorDone(progress, floor.id)} next={floor.id === upNextFloorId} onPlay={() => onPlayFloor(floor.id)} />
              </li>
            ))}
          </ol>

          <div className={`${HEADER} flex flex-col gap-3 rounded-b-2xl rounded-t-md px-3 pb-3 pt-3`}>
            <div className="flex items-baseline justify-between gap-2 px-1">
              <span className="font-display text-lg font-bold">Main Street</span>
              <span className={`text-xs font-bold uppercase tracking-[0.14em] ${GOLD}`}>Numbers in real life</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {STREET_FLOORS.map((floor) => (
                <ShopButton
                  key={floor.id}
                  floor={floor}
                  done={isFloorDone(progress, floor.id)}
                  next={floor.id === upNextFloorId}
                  onPlay={() => onPlayFloor(floor.id)}
                />
              ))}
            </div>
          </div>
        </section>

        {extraPracticeHref ? (
          <p className={`m-0 flex flex-wrap justify-center gap-x-3 gap-y-1 text-base ${MUTED}`}>
            <span>Extra practice:</span>
            <Link href={extraPracticeHref} className="font-bold text-[#0e3b2e] underline-offset-4 hover:underline dark:text-[#7fd6d0]">
              Numbers Game (free practice)
            </Link>
          </p>
        ) : null}
      </div>
    </div>
  );
}

function UpNextCard({
  upNext,
  onPlayFloor,
  onPlayFinal,
}: {
  upNext: ReturnType<typeof getUpNext>;
  onPlayFloor: (floorId: string) => void;
  onPlayFinal: () => void;
}) {
  if (upNext.kind === 'done') {
    return (
      <div className={`${CARD} ${CARD_LIFT} flex flex-col items-center gap-2 p-6 text-center`}>
        <Trophy size={40} className="text-[#d49a1a]" aria-hidden="true" />
        <div className="font-display text-3xl font-bold">Number Master!</div>
        <p className={`m-0 ${MUTED}`}>You climbed the whole tower. Play any floor again to keep your numbers sharp.</p>
      </div>
    );
  }
  const floor = upNext.kind === 'floor' ? getFloor(upNext.floorId) : undefined;
  const mix = floor ? roundMix(floor) : { total: NUMBER_FLOORS.length, writing: 0 };
  const kicker = floor ? (floor.zone === 'tower' ? `Up next · Floor ${floor.number}` : 'Up next · Main Street') : 'Up next · The rooftop';

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`${CARD} ${CARD_LIFT} flex flex-col gap-3 p-4 sm:p-5`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#7a5600] dark:text-[#f0c860]">{kicker}</span>
        <span className={`flex items-center gap-1 text-xs font-bold ${MUTED}`}>
          {mix.total} questions
          {mix.writing > 0 ? (
            <>
              {' '}
              · <PenLine size={13} aria-hidden="true" /> {mix.writing} writing
            </>
          ) : null}
        </span>
      </div>
      <div className="font-display text-3xl font-bold">{floor ? floor.title : 'Number Master'}</div>
      {floor ? (
        <div className="py-1">
          {typeof floor.rule.example === 'number' ? (
            <NumberStrip n={floor.rule.example} labels zeroLabel="" maxSize="md" />
          ) : (
            <div className="flex justify-center">
              <FlapText text={floor.rule.example} size="md" />
            </div>
          )}
        </div>
      ) : (
        <p className={`m-0 ${MUTED}`}>One question from every floor and every shop on Main Street.</p>
      )}
      <button
        type="button"
        onClick={() => (floor ? onPlayFloor(floor.id) : onPlayFinal())}
        className={`${GOLD_BUTTON} h-14 text-lg`}
      >
        <Play size={18} className="fill-current" aria-hidden="true" />
        Take the elevator
      </button>
    </motion.div>
  );
}

function FloorRow({ floor, done, next, onPlay }: { floor: NumberFloor; done: boolean; next: boolean; onPlay: () => void }) {
  const tone = FAMILY_THEME[floor.tone];
  return (
    <div className="flex items-stretch gap-2.5">
      <div className="relative flex w-8 shrink-0 items-center justify-center" aria-hidden="true">
        {done ? (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f7a7a] text-[#ffffff]">
            <Check size={17} strokeWidth={3} />
          </span>
        ) : next ? (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e2b33c] text-[#16211c] shadow-[0_0_0_4px_rgba(226,179,60,0.35)]">
            <Triangle size={13} className="fill-current" />
          </span>
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-solid border-[#b5ad95] bg-[#f7f5ec] text-sm font-bold text-[#5c5a4e] dark:bg-[#0c1612] dark:text-[#bdb9aa]">
            {floor.number}
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={onPlay}
        aria-label={`Floor ${floor.number}: ${floor.title}${done ? ', done' : next ? ', up next' : ''}`}
        className={`flex flex-1 items-stretch overflow-hidden text-left ${
          next
            ? `${CARD} rounded-2xl! ${CARD_LIFT} bg-[#fffdf5]! dark:bg-[#172a22]!`
            : CARD_SOFT
        } transition-transform hover:-translate-y-0.5`}
      >
        <span aria-hidden="true" className={`w-2 shrink-0 ${tone.bar}`} />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5 px-3 py-2.5">
          <span className="flex items-center justify-between gap-2">
            <span className="text-base font-bold">{floor.title}</span>
            {done ? (
              <span className="text-xs font-bold text-[#0b5f5f] dark:text-[#7fd6d0]">Done</span>
            ) : next ? (
              <span className="rounded-full bg-[#f7e8bd] px-2 py-0.5 text-xs font-bold text-[#7a5600]">Up next</span>
            ) : (
              <span className={`text-xs font-bold ${MUTED}`}>Open</span>
            )}
          </span>
          <span className="overflow-hidden">
            <MiniFlaps text={floor.sample} />
          </span>
        </span>
      </button>
    </div>
  );
}

function ShopButton({ floor, done, next, onPlay }: { floor: NumberFloor; done: boolean; next: boolean; onPlay: () => void }) {
  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`${floor.title}${done ? ', done' : next ? ', up next' : ''}`}
      className={`flex min-h-20 flex-col items-start gap-1.5 overflow-hidden rounded-xl bg-white! pb-2.5 text-left text-[#16211c]! dark:bg-[#13221c]! dark:text-[#f2efe3]! ${
        next ? 'ring-4 ring-[#e2b33c]' : ''
      }`}
    >
      <span
        aria-hidden="true"
        className="h-2.5 self-stretch"
        style={{ backgroundImage: 'repeating-linear-gradient(90deg, #0e3b2e 0 12px, #e2b33c 12px 24px)' }}
      />
      <span className="flex w-full items-center justify-between gap-1 px-3">
        <span className="flex items-center gap-1.5 text-[15px] font-bold">
          {floor.id === 'checks' ? <PenLine size={14} className="text-[#7a5600] dark:text-[#f0c860]" aria-hidden="true" /> : null}
          {floor.title}
        </span>
        {done ? <Check size={16} strokeWidth={3} className="text-[#0f7a7a]" aria-label="Done" /> : null}
      </span>
      <span className="px-3">
        <MiniFlaps text={floor.sample} />
      </span>
    </button>
  );
}
