"use client";

import { useMemo } from "react";
import type { VerbSoundsRightItem } from "./matching-game-parse";
import {
  NOW_X,
  buildVerbTimeline,
  type VerbTimelineRow,
  type VerbTimelineTone,
} from "./verb-sounds-right-timeline";

const TRACK_W = 280;
const ROW_H = 36;
const HEADER_H = 18;
const PAD = 10;
const MID_Y = ROW_H / 2;

/** Timeline units (0-100) → SVG x. */
const x = (u: number) => PAD + (u / 100) * (TRACK_W - PAD * 2);
const NOW = x(NOW_X);

// Same palette as the Timeline Tenses game: amber = past, emerald = now, blue = future.
const TONE: Record<VerbTimelineTone, { fill: string; stroke: string; text: string }> = {
  past: { fill: "fill-amber-600 dark:fill-amber-500", stroke: "stroke-amber-600 dark:stroke-amber-500", text: "text-amber-800 dark:text-amber-300" },
  present: { fill: "fill-emerald-600 dark:fill-emerald-500", stroke: "stroke-emerald-600 dark:stroke-emerald-500", text: "text-emerald-800 dark:text-emerald-300" },
  future: { fill: "fill-blue-600 dark:fill-blue-500", stroke: "stroke-blue-600 dark:stroke-blue-500", text: "text-blue-800 dark:text-blue-300" },
};

function ZoneBackground({ height }: { height: number }) {
  return (
    <>
      <rect x={x(0) - 4} y={0} width={NOW - 6 - (x(0) - 4)} height={height} className="fill-amber-100/50 dark:fill-amber-900/20" />
      <rect x={NOW + 6} y={0} width={x(100) + 4 - (NOW + 6)} height={height} className="fill-blue-100/50 dark:fill-blue-900/20" />
    </>
  );
}

function Shape({ row }: { row: VerbTimelineRow }) {
  const tone = TONE[row.tone];
  const s = row.shape;
  switch (s.kind) {
    case "dot":
      return <circle cx={x(s.at)} cy={MID_Y} r={7} className={tone.fill} />;
    case "bar":
      return (
        <g>
          <line
            x1={x(s.from)}
            y1={MID_Y}
            x2={s.toNow ? x(s.to) - 8 : x(s.to)}
            y2={MID_Y}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray="8 6"
            className={tone.stroke}
          />
          {s.toNow && (
            <path d={`M ${x(s.to) - 10} ${MID_Y - 8} L ${x(s.to)} ${MID_Y} L ${x(s.to) - 10} ${MID_Y + 8} Z`} className={tone.fill} />
          )}
        </g>
      );
    case "dots": {
      const dots: number[] = [];
      for (let u = s.from; u <= s.to; u += 11) dots.push(u);
      return (
        <g>
          {dots.map((u) => (
            <circle key={u} cx={x(u)} cy={MID_Y} r={4.5} className={tone.fill} />
          ))}
        </g>
      );
    }
    case "arc": {
      const x1 = x(s.from);
      const x2 = x(s.to);
      return (
        <g>
          <circle cx={x1} cy={MID_Y + 4} r={6} className={tone.fill} />
          <path d={`M ${x1} ${MID_Y + 4} Q ${(x1 + x2) / 2} ${MID_Y - 14} ${x2} ${MID_Y + 4}`} fill="none" strokeWidth={3.5} className={tone.stroke} />
          <circle cx={x2} cy={MID_Y + 4} r={4} className="fill-emerald-700 dark:fill-emerald-300" />
        </g>
      );
    }
  }
}

export function VerbTimelineFeedback({
  item,
  upToBlankIndex,
}: {
  item: VerbSoundsRightItem;
  upToBlankIndex: number;
}) {
  const rows = useMemo(() => buildVerbTimeline(item, upToBlankIndex), [item, upToBlankIndex]);
  if (!rows) return null;

  // With two rows, a faint guide through each dot shows where it sits against the other action.
  const guides = rows.length > 1 ? rows.flatMap((r) => (r.shape.kind === "dot" ? [r.shape.at] : [])) : [];
  const description = rows.map((r) => `"${r.word}": ${r.meaning}`).join(". ");

  return (
    <div className="mb-4 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-base)] p-3">
      <div role="img" aria-label={`Timeline. ${description}.`} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-x-2">
        <span aria-hidden="true" />
        <svg viewBox={`0 0 ${TRACK_W} ${HEADER_H}`} className="block w-full" aria-hidden="true">
          <text x={(x(0) + NOW - 6) / 2} y={13} textAnchor="middle" className="fill-amber-800 dark:fill-amber-300" style={{ fontSize: 11, fontWeight: 800 }}>
            PAST
          </text>
          <text x={NOW} y={13} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300" style={{ fontSize: 11, fontWeight: 800 }}>
            NOW
          </text>
          <text x={(NOW + 6 + x(100)) / 2} y={13} textAnchor="middle" className="fill-blue-700 dark:fill-blue-300" style={{ fontSize: 11, fontWeight: 800 }}>
            FUTURE
          </text>
        </svg>

        {rows.map((row, idx) => (
          <div key={idx} className="contents">
            <span aria-hidden="true" className={`text-right text-sm font-bold leading-tight ${TONE[row.tone].text}`}>
              {row.word}
            </span>
            <svg viewBox={`0 0 ${TRACK_W} ${ROW_H}`} className="block w-full" aria-hidden="true">
              <ZoneBackground height={ROW_H} />
              <line x1={x(0) - 4} y1={MID_Y} x2={x(100) + 4} y2={MID_Y} strokeWidth={3} strokeLinecap="round" className="stroke-slate-300 dark:stroke-slate-600" />
              <line x1={NOW} y1={0} x2={NOW} y2={ROW_H} strokeWidth={3} className="stroke-emerald-500 dark:stroke-emerald-400" />
              {guides
                .filter((u) => !(row.shape.kind === "dot" && row.shape.at === u))
                .map((u) => (
                  <line key={u} x1={x(u)} y1={0} x2={x(u)} y2={ROW_H} strokeWidth={1.5} strokeDasharray="3 3" className="stroke-slate-400 dark:stroke-slate-500" />
                ))}
              <Shape row={row} />
            </svg>
          </div>
        ))}
      </div>

      <ul className="mt-3 space-y-1 text-sm text-[var(--color-text)]">
        {rows.map((row, idx) => (
          <li key={idx}>
            <strong>{row.word}</strong>
            <span className="text-[var(--color-text-muted)]"> = {row.meaning}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
