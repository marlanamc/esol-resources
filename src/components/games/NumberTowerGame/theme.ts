import type { CSSProperties } from 'react';
import type { Family } from '@/lib/number-tower/words';

/**
 * Number Tower's look: a money-green ledger with gold buttons, graph paper,
 * dark flip-board digits, and one color per comma family.
 */

/** Graph-paper page background (light and dark). */
export const PAPER = 'bg-[#f7f5ec] text-[#16211c] [--nt-grid:#e9e4d2] [--nt-rail:#16211c] dark:bg-[#0c1612] dark:text-[#f2efe3] dark:[--nt-grid:#17251f] dark:[--nt-rail:#8a8472]';
export const PAPER_GRID: CSSProperties = {
  backgroundImage:
    'linear-gradient(var(--nt-grid, #e9e4d2) 1px, transparent 1px), linear-gradient(90deg, var(--nt-grid, #e9e4d2) 1px, transparent 1px)',
  backgroundSize: '22px 22px',
};

export const HEADER = 'bg-[#0e3b2e] text-[#f7f1dc]';
export const GOLD = 'text-[#e2b33c]';
export const MUTED = 'text-[#4a4840] dark:text-[#bdb9aa]';

/** A card with a thick ink outline. */
export const CARD = 'rounded-[20px] border-2 border-solid border-[#16211c] bg-white dark:border-[#cfc8b0]/50 dark:bg-[#13221c]';
/** The pressed-down ink shadow under featured cards. */
export const CARD_LIFT = 'shadow-[0_6px_0_#16211c] dark:shadow-[0_6px_0_rgba(0,0,0,0.65)]';
/** Quiet card: thin outline. */
export const CARD_SOFT = 'rounded-2xl border border-solid border-[#d8d1bb] bg-white dark:border-white/15 dark:bg-[#13221c]';

export const GOLD_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-2xl bg-[#e2b33c]! text-[#16211c]! font-bold shadow-[0_4px_0_#a87f1a] transition-transform enabled:active:translate-y-0.5 enabled:active:shadow-[0_2px_0_#a87f1a] hover:brightness-105 disabled:opacity-50';
export const INK_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-solid border-[#16211c]! bg-white! text-[#16211c]! font-bold hover:bg-[#fffdf5]! dark:border-[#cfc8b0]/60! dark:bg-[#13221c]! dark:text-[#f2efe3]!';
/** Round icon button on the green header. */
export const HEADER_ICON_BUTTON =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15! text-[#f7f1dc]! hover:bg-white/25!';

export const FAMILY_THEME: Record<Family, { bar: string; text: string; tint: string; ring: string }> = {
  ones: {
    bar: 'bg-[#64748b]',
    text: 'text-[#475569] dark:text-[#b7c3d3]',
    tint: 'bg-[#e8edf3] dark:bg-[#64748b]/25',
    ring: 'ring-[#64748b]',
  },
  thousand: {
    bar: 'bg-[#0f7a7a]',
    text: 'text-[#0b5f5f] dark:text-[#7fd6d0]',
    tint: 'bg-[#d5efec] dark:bg-[#0f7a7a]/30',
    ring: 'ring-[#0f7a7a]',
  },
  million: {
    bar: 'bg-[#d49a1a]',
    text: 'text-[#7a5600] dark:text-[#f0c860]',
    tint: 'bg-[#f7e8bd] dark:bg-[#d49a1a]/25',
    ring: 'ring-[#d49a1a]',
  },
  billion: {
    bar: 'bg-[#c2415f]',
    text: 'text-[#9b2c47] dark:text-[#f39ab0]',
    tint: 'bg-[#f8dde3] dark:bg-[#c2415f]/25',
    ring: 'ring-[#c2415f]',
  },
  trillion: {
    bar: 'bg-[#2f67b5]',
    text: 'text-[#1d4f91] dark:text-[#9cc1f5]',
    tint: 'bg-[#dbe6f7] dark:bg-[#2f67b5]/30',
    ring: 'ring-[#2f67b5]',
  },
};
