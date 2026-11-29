'use client';

import { splitGroups, type Family } from '@/lib/number-tower/words';
import { flapFont } from './fonts';
import { FAMILY_THEME } from './theme';

export type FlapSize = 'xs' | 'sm' | 'md' | 'lg';

const TILE: Record<FlapSize, string> = {
  xs: 'h-6 w-4 text-sm rounded-[3px]',
  sm: 'h-[30px] w-5 text-[17px] rounded-[4px]',
  md: 'h-[38px] w-[26px] text-[22px] rounded-[5px]',
  lg: 'h-[50px] w-[34px] text-[30px] rounded-[7px]',
};
const COMMA: Record<FlapSize, string> = {
  xs: 'text-sm',
  sm: 'text-[17px]',
  md: 'text-[22px]',
  lg: 'text-[30px]',
};
/** Tile width + gap, to fit a strip on a phone. */
const TILE_PX: Record<FlapSize, number> = { xs: 17, sm: 22, md: 28, lg: 36 };

/** The biggest tiles that fit `chars` characters in `width` px. */
export function fitFlapSize(chars: number, width = 320, max: FlapSize = 'lg'): FlapSize {
  const order: FlapSize[] = ['lg', 'md', 'sm', 'xs'];
  for (const size of order.slice(order.indexOf(max))) {
    if (chars * TILE_PX[size] <= width) return size;
  }
  return 'xs';
}

/** One flip-board tile: dark card, cream digit, a split line across the middle. */
export function Flap({ char, size = 'md', dim = false, className = '' }: { char: string; size?: FlapSize; dim?: boolean; className?: string }) {
  const blank = char === ' ';
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center font-bold leading-none ${flapFont.className} ${TILE[size]} ${
        blank ? 'bg-transparent' : dim ? 'bg-[#3a4a42] text-[#b9c4bd]' : 'bg-[#16211c] text-[#f7f1dc] dark:bg-[#050a08]'
      } ${className}`}
      style={blank ? undefined : { boxShadow: 'inset 0 -0.75em 0 rgba(255,255,255,0.05)' }}
    >
      {blank ? null : char}
      {blank ? null : <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-black/70" />}
    </span>
  );
}

/** Literal text in flip tiles ("$4.99", "May 22"). Commas and dots sit between tiles. */
export function FlapText({ text, size, dim = false, label }: { text: string; size?: FlapSize; dim?: boolean; label?: string }) {
  const s = size ?? fitFlapSize(text.length);
  return (
    <span className="inline-flex items-end gap-[2px]" role="img" aria-label={label ?? text}>
      {text.split('').map((ch, i) =>
        ch === ',' || ch === '.' ? (
          <span key={i} aria-hidden="true" className={`${flapFont.className} ${COMMA[s]} font-bold leading-none text-[#8a8472]`}>
            {ch}
          </span>
        ) : (
          <Flap key={i} char={ch} size={s} dim={dim} />
        )
      )}
    </span>
  );
}

interface NumberStripProps {
  n: number;
  /** Show the colored bar and family name under each group. */
  labels?: boolean;
  /** Index of one group to point at (colored ring and bar). */
  highlight?: number;
  size?: FlapSize;
  maxSize?: FlapSize;
  /** Width the strip has to fit in. */
  width?: number;
  /** Text for the "000" group label. */
  zeroLabel?: string;
}

const FAMILY_LABEL: Record<Family, string> = {
  ones: '',
  thousand: 'thousand',
  million: 'million',
  billion: 'billion',
  trillion: 'trillion',
};

/**
 * A whole number as flip digits, split at the commas. With labels, each group
 * gets its family color and name underneath: Number Tower's fingerprint.
 */
export function NumberStrip({ n, labels = true, highlight, size, maxSize = 'lg', width = 320, zeroLabel = '' }: NumberStripProps) {
  const groups = splitGroups(n);
  const chars = groups.reduce((sum, g) => sum + g.digits.length, 0) + (groups.length - 1) * 0.6;
  const s = size ?? fitFlapSize(chars, width, maxSize);
  // A single group (47, 705) has no comma name, so no bar under it.
  const showUnder = (labels && groups.length > 1) || highlight !== undefined;

  return (
    <div className="flex items-start justify-center gap-1" role="img" aria-label={groups.map((g) => g.digits).join(',')}>
      {groups.map((g, i) => {
        const zero = g.value === 0 && i > 0;
        const tone = FAMILY_THEME[g.family];
        const lit = highlight === undefined ? labels : highlight === i;
        const label = zero ? zeroLabel : FAMILY_LABEL[g.family];
        return (
          <div key={i} className="flex items-start gap-1">
            {i > 0 ? (
              <span aria-hidden="true" className={`${flapFont.className} ${COMMA[s]} self-start pt-[0.9em] font-bold leading-none text-[#8a8472]`}>
                ,
              </span>
            ) : null}
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={`flex gap-[2px] rounded-lg p-0.5 ${highlight === i ? `ring-4 ${tone.ring} ${tone.tint}` : ''}`}
              >
                {g.digits.split('').map((d, j) => (
                  <Flap key={j} char={d} size={s} dim={zero && highlight !== undefined} />
                ))}
              </span>
              {showUnder ? (
                <>
                  <span
                    aria-hidden="true"
                    className={`h-[5px] self-stretch rounded-full ${lit && g.family !== 'ones' && !zero ? tone.bar : 'bg-[#c9c2ad] dark:bg-white/20'}`}
                  />
                  <span className={`min-h-4 whitespace-nowrap text-xs font-bold ${lit && !zero ? tone.text : 'text-[#6b6656] dark:text-[#a9a593]'}`}>
                    {lit || labels ? label : ''}
                  </span>
                </>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Small flip digits for the map (a floor's sample). */
export function MiniFlaps({ text }: { text: string }) {
  return <FlapText text={text} size="xs" label={text} />;
}
