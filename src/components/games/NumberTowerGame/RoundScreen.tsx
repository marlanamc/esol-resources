'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, PenLine, Volume2, X } from 'lucide-react';
import {
  QUESTION_TYPE_LABEL,
  correctText,
  isWriting,
  type ChoiceQuestion,
  type Display,
  type NumberQuestion,
  type TilesQuestion,
  type WriteQuestion,
} from '@/lib/number-tower/questions';
import { checkDigits, checkWords, formatNumber, type WritingVerdict } from '@/lib/number-tower/words';
import { Flap, FlapText, NumberStrip } from './Flaps';
import { flapFont } from './fonts';
import { CARD, CARD_LIFT, GOLD, GOLD_BUTTON, HEADER, HEADER_ICON_BUTTON, INK_BUTTON, MUTED } from './theme';

/** One answered question: right or not, and what the learner wrote (writing only). */
export interface AnswerRecord {
  correct: boolean;
  given?: string;
}

interface RoundScreenProps {
  title: string;
  tag: string;
  questions: NumberQuestion[];
  index: number;
  results: AnswerRecord[];
  onAnswered: (record: AnswerRecord) => void;
  onNext: () => void;
  onQuit: () => void;
  speak: (text: string, slow?: boolean) => void;
}

export function RoundScreen({ title, tag, questions, index, results, onAnswered, onNext, onQuit, speak }: RoundScreenProps) {
  const q = questions[index];
  if (!q) return null;
  const record = results[index];

  return (
    <div className="flex min-h-full flex-col pb-10">
      <header className={`${HEADER} px-4 pb-4 pt-4 sm:px-8`}>
        <div className="mx-auto flex max-w-[38rem] flex-col gap-3">
          <div className="flex items-center gap-3">
            <button type="button" onClick={onQuit} aria-label="Quit this round" className={HEADER_ICON_BUTTON}>
              <X size={20} aria-hidden="true" />
            </button>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className={`text-xs font-bold uppercase tracking-[0.14em] ${GOLD}`}>{tag}</span>
              <span className="truncate font-display text-lg font-bold">{title}</span>
            </div>
            <span className="flex items-center gap-[2px]" aria-label={`Question ${index + 1} of ${questions.length}`}>
              {String(index + 1).padStart(2, '0').split('').map((d, i) => (
                <Flap key={`a${i}`} char={d} size="xs" />
              ))}
              <span aria-hidden="true" className={`${flapFont.className} px-1 text-sm font-bold text-[#8fa89c]`}>/</span>
              {String(questions.length).padStart(2, '0').split('').map((d, i) => (
                <Flap key={`b${i}`} char={d} size="xs" dim />
              ))}
            </span>
          </div>
          <ol className="m-0 grid list-none gap-1 p-0" style={{ gridTemplateColumns: `repeat(${questions.length}, minmax(0, 1fr))` }} aria-hidden="true">
            {questions.map((item, i) => {
              const r = results[i];
              const writing = isWriting(item);
              const bg = r ? (r.correct ? 'bg-[#0f7a7a] text-[#ffffff]' : 'bg-[#c2415f] text-[#ffffff]') : i === index ? 'bg-[#e2b33c] text-[#16211c]' : 'bg-[#2b3d34] text-[#e2b33c]';
              return (
                <li
                  key={`${item.id}-${i}`}
                  className={`flex h-[18px] items-center justify-center rounded-[5px] ${bg} ${writing && !r && i !== index ? 'border-[1.5px] border-dashed border-[#e2b33c]' : ''}`}
                >
                  {r ? (r.correct ? <Check size={11} strokeWidth={3} /> : <X size={11} strokeWidth={3} />) : writing ? <PenLine size={11} /> : null}
                </li>
              );
            })}
          </ol>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 pt-5 sm:px-8">
        <QuestionView key={`${q.id}-${index}`} q={q} record={record} onAnswered={onAnswered} speak={speak} />
        {record ? (
          <button type="button" onClick={onNext} className={`${GOLD_BUTTON} h-14 text-lg`} autoFocus>
            {index + 1 < questions.length ? 'Next' : 'See results'}
          </button>
        ) : null}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- one question

function Kicker({ q }: { q: NumberQuestion }) {
  const writing = isWriting(q);
  return (
    <span
      className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] ${
        writing ? 'text-[#7a5600] dark:text-[#f0c860]' : 'text-[#0b5f5f] dark:text-[#7fd6d0]'
      }`}
    >
      {writing ? <PenLine size={14} aria-hidden="true" /> : null}
      {q.floorId === 'checks' ? 'Writing · Real life' : QUESTION_TYPE_LABEL[q.type]}
    </span>
  );
}

interface QuestionViewProps {
  q: NumberQuestion;
  record: AnswerRecord | undefined;
  onAnswered: (record: AnswerRecord) => void;
  speak: (text: string, slow?: boolean) => void;
}

function QuestionView({ q, record, onAnswered, speak }: QuestionViewProps) {
  const answered = record !== undefined;

  // Listening questions play by themselves.
  useEffect(() => {
    if (q.type === 'listen' && q.speak) speak(q.speak);
    // Only when the question appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q.id]);

  const showHear = Boolean(q.speak) && q.type !== 'listen' && (answered || isWriting(q));

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Kicker q={q} />
        <div className="flex items-start justify-between gap-3">
          <h2 className="m-0 font-display text-2xl leading-tight text-current sm:text-3xl">{q.prompt}</h2>
          {showHear ? (
            <button
              type="button"
              onClick={() => q.speak && speak(q.speak)}
              aria-label="Hear it"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0e3b2e]! text-[#f7f1dc]!"
            >
              <Volume2 size={20} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {q.kind === 'write' && q.display.kind === 'check' ? (
        <WriteView q={q} record={record} onAnswered={onAnswered} checkPayee={q.display.payee} checkDollars={q.display.dollars} />
      ) : (
        <>
          <DisplayView display={q.display} speak={q.speak ? () => speak(q.speak!) : undefined} slow={q.speak ? () => speak(q.speak!, true) : undefined} />
          {q.kind === 'choice' ? <ChoiceView q={q} record={record} onAnswered={onAnswered} /> : null}
          {q.kind === 'tiles' ? <TilesView q={q} record={record} onAnswered={onAnswered} /> : null}
          {q.kind === 'write' ? <WriteView q={q} record={record} onAnswered={onAnswered} /> : null}
        </>
      )}

      {answered && record ? <Feedback q={q} record={record} /> : null}
    </>
  );
}

function DisplayView({ display, speak, slow }: { display: Display; speak?: () => void; slow?: () => void }) {
  switch (display.kind) {
    case 'none':
      return null;
    case 'number':
      return (
        <div className={`${CARD} px-2 py-4`}>
          <NumberStrip n={display.n} labels={display.labels} highlight={display.highlight} zeroLabel="" />
        </div>
      );
    case 'flaps':
      return (
        <div className={`${CARD} flex justify-center px-2 py-5`}>
          <FlapText text={display.text} size={display.text.length > 8 ? 'md' : 'lg'} />
        </div>
      );
    case 'words':
      return (
        <div className={`${CARD} px-4 py-5 text-center font-display text-2xl leading-snug sm:text-3xl`}>{display.text}</div>
      );
    case 'hidden':
      return (
        <div className="flex flex-col items-center gap-4 rounded-[22px] bg-[#16211c] px-4 py-6 dark:bg-[#050a08]">
          <span className="flex gap-[2px]" aria-hidden="true">
            {'???'.split('').map((c, i) => (
              <Flap key={i} char={c} size="md" dim />
            ))}
          </span>
          <button
            type="button"
            onClick={speak}
            aria-label="Play the number"
            className="flex h-24 w-24 items-center justify-center rounded-full bg-[#e2b33c]! text-[#16211c]! shadow-[0_0_0_8px_rgba(226,179,60,0.25)] transition-transform hover:scale-105 active:scale-95"
          >
            <Volume2 size={44} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={slow}
            className="h-11 rounded-full border border-solid border-[#6d7f75]! px-5 text-base font-bold text-[#f7f1dc]!"
          >
            Play slowly
          </button>
        </div>
      );
    case 'check':
      return null;
  }
}

// ---------------------------------------------------------------- choices

/** INK_BUTTON's shape without its colors, so right/wrong colors can win. */
const CHOICE_BASE = 'inline-flex items-center gap-2 rounded-2xl border-2 border-solid font-bold';

function ChoiceView({ q, record, onAnswered }: { q: ChoiceQuestion; record: AnswerRecord | undefined; onAnswered: (r: AnswerRecord) => void }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const answered = record !== undefined;
  const mono = q.options.every((o) => o.mono);
  const twoCols = mono || q.options.every((o) => o.label.length <= 12);

  return (
    <div className={`grid gap-3 ${twoCols ? 'grid-cols-2' : 'grid-cols-1'}`}>
      {q.options.map((opt) => {
        const isRight = opt.value === q.answer;
        const state = !answered ? 'idle' : isRight ? 'right' : opt.value === chosen ? 'wrong' : 'other';
        const cls =
          state === 'right'
            ? `${CHOICE_BASE} border-[#0f7a7a]! bg-[#e3f4f1]! text-[#0b4f4f]! dark:bg-[#0f7a7a]/30! dark:text-[#d5f5f1]!`
            : state === 'wrong'
              ? `${CHOICE_BASE} border-[#c2415f]! bg-[#fbe6ea]! text-[#7d1f37]! dark:bg-[#c2415f]/30! dark:text-[#fde2e8]!`
              : state === 'other'
                ? `${INK_BUTTON} opacity-50`
                : `${INK_BUTTON} shadow-[0_4px_0_#16211c] enabled:hover:-translate-y-0.5 dark:shadow-[0_4px_0_rgba(0,0,0,0.6)]`;
        return (
          <button
            key={opt.value}
            type="button"
            disabled={answered}
            onClick={() => {
              setChosen(opt.value);
              onAnswered({ correct: isRight, given: opt.label });
            }}
            className={`${cls} min-h-[76px] px-3 py-3 transition-transform ${
              opt.mono ? `${flapFont.className} text-xl sm:text-2xl` : 'text-left text-lg leading-snug sm:text-xl'
            } ${twoCols ? 'justify-center text-center' : 'justify-start'}`}
          >
            {state === 'right' ? <Check size={20} strokeWidth={3} className="shrink-0" aria-hidden="true" /> : null}
            {state === 'wrong' ? <X size={20} strokeWidth={3} className="shrink-0" aria-hidden="true" /> : null}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- tiles

function TilesView({ q, record, onAnswered }: { q: TilesQuestion; record: AnswerRecord | undefined; onAnswered: (r: AnswerRecord) => void }) {
  const [placed, setPlaced] = useState<number[]>([]);
  const answered = record !== undefined;
  const words = placed.map((i) => q.tiles[i]!);

  const check = () => {
    const given = words.join(' ');
    onAnswered({ correct: given === q.answer.join(' '), given });
  };

  return (
    <>
      <div
        className={`flex min-h-[112px] flex-wrap content-start gap-2 rounded-2xl border-2 border-dashed p-3 ${
          answered ? (record?.correct ? 'border-[#0f7a7a] bg-[#e3f4f1] dark:bg-[#0f7a7a]/20' : 'border-[#c2415f] bg-[#fbe6ea] dark:bg-[#c2415f]/20') : 'border-[#8a8472] bg-white/60 dark:bg-white/5'
        }`}
        aria-label="Your answer"
      >
        {placed.length === 0 ? <span className={`self-center px-1 text-base ${MUTED}`}>Tap the words below.</span> : null}
        {placed.map((tileIndex, i) => (
          <button
            key={`${tileIndex}-${i}`}
            type="button"
            disabled={answered}
            onClick={() => setPlaced((p) => p.filter((_, j) => j !== i))}
            aria-label={`Remove ${q.tiles[tileIndex]}`}
            className="h-12 rounded-xl border-2 border-solid border-[#16211c]! bg-[#fffdf5]! px-3.5 text-lg font-bold text-[#16211c]! dark:border-[#cfc8b0]/60! dark:bg-[#172a22]! dark:text-[#f2efe3]!"
          >
            {q.tiles[tileIndex]}
          </button>
        ))}
      </div>

      {!answered ? (
        <>
          <div className="flex flex-wrap justify-center gap-2.5">
            {q.tiles.map((tile, i) => {
              const used = placed.includes(i);
              return (
                <button
                  key={`${tile}-${i}`}
                  type="button"
                  disabled={used}
                  onClick={() => setPlaced((p) => [...p, i])}
                  className={`h-12 rounded-xl border-2 border-solid border-[#16211c]! bg-white! px-3.5 text-lg font-bold text-[#16211c]! shadow-[0_4px_0_#16211c] transition-transform enabled:active:translate-y-0.5 dark:border-[#cfc8b0]/60! dark:bg-[#13221c]! dark:text-[#f2efe3]! ${
                    used ? 'invisible' : ''
                  }`}
                >
                  {tile}
                </button>
              );
            })}
          </div>
          <button type="button" onClick={check} disabled={placed.length === 0} className={`${GOLD_BUTTON} h-14 text-lg`}>
            Check
          </button>
        </>
      ) : null}
    </>
  );
}

// ---------------------------------------------------------------- writing

interface WriteViewProps {
  q: WriteQuestion;
  record: AnswerRecord | undefined;
  onAnswered: (r: AnswerRecord) => void;
  checkPayee?: string;
  checkDollars?: number;
}

function WriteView({ q, record, onAnswered, checkPayee, checkDollars }: WriteViewProps) {
  const [value, setValue] = useState('');
  const [hint, setHint] = useState<string | null>(null);
  const [usedRetry, setUsedRetry] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const answered = record !== undefined;
  const inputId = `nt-write-${q.id.replace(/[^a-z0-9]/gi, '-')}`;

  useEffect(() => {
    // Focus without scrolling the question out of view on phones.
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const submit = () => {
    if (answered || !value.trim()) return;
    const verdict: WritingVerdict = q.check === 'digits' ? checkDigits(value, q.accepted) : checkWords(value, q.accepted);
    if (verdict.result === 'almost' && !usedRetry) {
      setHint(verdict.hint);
      setUsedRetry(true);
      inputRef.current?.focus();
      return;
    }
    setHint(null);
    onAnswered({ correct: verdict.result === 'correct', given: value.trim() });
  };

  const input = (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className={`text-sm font-bold ${checkPayee ? 'uppercase tracking-wide text-[#3f3d35]' : MUTED}`}>
        {q.label}
      </label>
      <div className="flex flex-wrap items-center gap-2 text-lg">
        {q.before ? <span className="font-bold">{q.before}</span> : null}
        <input
          id={inputId}
          ref={inputRef}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (hint) setHint(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submit();
            }
          }}
          disabled={answered}
          inputMode={q.inputMode}
          enterKeyHint="done"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          className={`h-14 min-w-0 flex-1 basis-56 rounded-xl border-2 border-solid bg-white px-4 text-lg text-[#16211c] outline-none focus:ring-4 focus:ring-[#e2b33c]/50 dark:bg-[#0c1612] dark:text-[#f2efe3] ${
            hint ? 'border-[#c99a2a]' : 'border-[#0f7a7a]'
          } ${q.inputMode === 'numeric' ? flapFont.className : ''}`}
        />
      </div>
      {q.after ? <div className="text-right text-base font-bold">{q.after}</div> : null}
    </div>
  );

  return (
    <>
      {checkPayee !== undefined && checkDollars !== undefined ? (
        <CheckCard payee={checkPayee} dollars={checkDollars}>
          {input}
        </CheckCard>
      ) : (
        <div className={`${CARD} ${CARD_LIFT} p-4`}>{input}</div>
      )}

      {hint && !answered ? (
        <div role="status" className="flex flex-col gap-1.5 rounded-2xl border-2 border-solid border-[#c99a2a] bg-[#fff8e3] px-4 py-3 text-[#16211c] dark:bg-[#d49a1a]/15 dark:text-[#f2efe3]">
          <div className="text-lg font-bold text-[#6b4b00] dark:text-[#f0c860]">Almost! One small fix.</div>
          <div className="text-base leading-snug">{hint}</div>
        </div>
      ) : null}

      {!answered ? (
        hint ? (
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => onAnswered({ correct: false, given: value.trim() })}
              className={`${INK_BUTTON} h-14 flex-1 text-base`}
            >
              Show the answer
            </button>
            <button type="button" onClick={submit} className={`${GOLD_BUTTON} h-14 flex-1 text-lg`}>
              Check again
            </button>
          </div>
        ) : (
          <button type="button" onClick={submit} disabled={!value.trim()} className={`${GOLD_BUTTON} h-14 text-lg`}>
            Check
          </button>
        )
      ) : null}
    </>
  );
}

function CheckCard({ payee, dollars, children }: { payee: string; dollars: number; children: ReactNode }) {
  return (
    <div
      className={`flex flex-col gap-4 rounded-xl border-2 border-solid border-[#16211c] bg-[#eef5ef] p-4 text-[#16211c] ${CARD_LIFT}`}
      style={{ backgroundImage: 'repeating-linear-gradient(135deg, rgba(14,59,46,0.05) 0 2px, transparent 2px 8px)' }}
    >
      <div className="flex justify-between text-xs text-[#3f3d35]">
        <span className="font-bold uppercase tracking-[0.1em]">Practice check</span>
        <span>No. 101</span>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[11px] uppercase tracking-wide text-[#3f3d35]">Pay to the order of</span>
          <span className="border-b border-solid border-[#16211c] pb-0.5 font-handwritten text-2xl leading-tight">{payee}</span>
        </div>
        <div className="flex items-center gap-1 rounded-md border border-solid border-[#16211c] bg-white px-2 py-1">
          <span className="text-base font-bold">$</span>
          <FlapText text={`${formatNumber(dollars)}.00`} size="xs" />
        </div>
      </div>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------- feedback

function Feedback({ q, record }: { q: NumberQuestion; record: AnswerRecord }) {
  const right = correctText(q);
  return (
    <div
      role="status"
      className={`flex flex-col gap-1.5 rounded-2xl border-2 border-solid px-4 py-3 ${
        record.correct
          ? 'border-[#0f7a7a] bg-[#e3f4f1] text-[#0b3f3f] dark:bg-[#0f7a7a]/20 dark:text-[#d5f5f1]'
          : 'border-[#c2415f] bg-[#fbe6ea] text-[#5c1426] dark:bg-[#c2415f]/20 dark:text-[#fde2e8]'
      }`}
    >
      <div className="flex items-center gap-2 text-xl font-bold">
        {record.correct ? <Check size={22} strokeWidth={3} aria-hidden="true" /> : <X size={22} strokeWidth={3} aria-hidden="true" />}
        {record.correct ? 'Correct!' : 'Not quite'}
      </div>
      {!record.correct ? (
        <div className="text-lg leading-snug">
          Answer: <span className="font-bold">{right}</span>
        </div>
      ) : null}
      <div className="text-base leading-snug opacity-90">{q.explain}</div>
    </div>
  );
}
