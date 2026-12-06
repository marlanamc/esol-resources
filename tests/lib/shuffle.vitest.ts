import { afterEach, describe, expect, it, vi } from 'vitest';
import { shuffleArray } from '@/lib/shared/shuffle';
import { chunkIntoGroups, shuffleArray as writingShuffle } from '@/lib/writing-session';
import { shuffle as wordSortShuffle } from '@/lib/word-sort/progression';

afterEach(() => vi.restoreAllMocks());

describe('shared shuffle', () => {
  it('preserves every item and duplicate without mutating a frozen input', () => {
    const first = { id: 'first' };
    const second = { id: 'second' };
    const input = Object.freeze([first, second, first]);
    const result = shuffleArray(input, () => 0);
    expect(result).toEqual([second, first, first]);
    expect(input).toEqual([first, second, first]);
    expect(result).not.toBe(input);
    expect(result[0]).toBe(second);
  });

  it('returns a fresh copy for empty and singleton arrays without consuming randomness', () => {
    const random = vi.fn();
    for (const input of [[], ['only']]) {
      const result = shuffleArray(input, random);
      expect(result).toEqual(input);
      expect(result).not.toBe(input);
    }
    expect(random).not.toHaveBeenCalled();
  });

  it('keeps existing module exports and uses the current random source', () => {
    expect(writingShuffle).toBe(shuffleArray);
    expect(wordSortShuffle).toBe(shuffleArray);
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(writingShuffle(['a', 'b', 'c'])).toEqual(['b', 'c', 'a']);
    expect(wordSortShuffle(['a', 'b', 'c'], () => 0.999)).toEqual(['a', 'b', 'c']);
  });

  it.each([0, 1, 4, 5, 17, 40])('groups %i students exactly once without changing the roster', (count) => {
    vi.spyOn(Math, 'random').mockReturnValue(0.25);
    const students = Array.from({ length: count }, (_, i) => `student-${i}`);
    const original = [...students];
    const groups = chunkIntoGroups(students);
    expect(groups.flat().sort()).toEqual([...students].sort());
    expect(students).toEqual(original);
    expect(groups).toHaveLength(Math.ceil(count / 4));
    expect(groups.every(group => group.length > 0 && group.length <= 4)).toBe(true);
    if (groups.length) {
      const sizes = groups.map(group => group.length);
      expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
    }
  });
});
