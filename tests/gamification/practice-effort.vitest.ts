import { beforeEach, describe, expect, it, vi } from 'vitest';
import { calculateGroupPoints as giPoints } from '@/lib/verbs/gerund-infinitive-progress';
import { calculateGroupPoints as verbPoints } from '@/lib/verbs/irregular-progress';
import { activityAwardReportKey } from '@/lib/gamification/activity-points';
import { practiceAttemptKey } from '@/lib/practice-attempt-key';

const mocks = vi.hoisted(() => ({ award: vi.fn() }));
vi.mock('@/lib/gamification/award-chain', () => ({ applyAwardChain: mocks.award }));
vi.mock('@/lib/gamification/gamification', async () => {
  const { POINTS } = await import('@/lib/gamification/constants');
  return { POINTS, getActivityPoints: () => 5, getSentenceBuilderPoints: () => 5, getVocabularyTypePoints: () => 5 };
});
import { awardProgressActivityPoints } from '@/lib/activity/progress/award-points';

const award = (ui: string, extra: Record<string, unknown> = {}) => awardProgressActivityPoints({
  userId: 'learner', activityId: 'game', activity: { type: 'game', title: 'Practice', content: '{}', ui, category: null },
  activityGameUi: ui, shouldAwardGroupRoundPoints: ['parts-of-speech', 'gerund-infinitive', 'irregular-verbs'].includes(ui),
  groupId: 'group-1', roundMode: 'round1', roundAccuracy: 0, roundExercisesCompleted: 10,
  isVocabularyTypeUpdate: false, sanitizedAccuracy: 0, ...extra,
});
beforeEach(() => { vi.clearAllMocks(); mocks.award.mockResolvedValue({ deduped: false }); });

describe('meaningful practice earns credit without passing', () => {
  it.each([giPoints, verbPoints])('awards effort for attempted verb rounds, no points for empty rounds', (calculate) => {
    expect(calculate(0, 10, false, 'round1')).toBe(3);
    expect(calculate(100, 10, true, 'round1')).toBe(5);
    expect(calculate(100, 0, true, 'round1')).toBe(0);
  });
  it.each(['parts-of-speech', 'gerund-infinitive', 'irregular-verbs', 'verb-forms'])('%s sends effort credit to the award chain', async ui => {
    expect(await award(ui)).toBe(3);
    expect(mocks.award).toHaveBeenCalledWith(expect.objectContaining({ userId: 'learner', points: 3, source: 'activity' }));
  });
  it('time-signals awards effort below 70%, keeping the passing bonus', async () => {
    expect(await award('timeline-tenses', { category: 'time-signals' })).toBe(3);
    expect(await award('timeline-tenses', { category: 'time-signals', sanitizedAccuracy: 70 })).toBe(5);
  });
  it('distinguishes genuine new rounds while preserving a stable retry key', async () => {
    const first = {}; const second = {};
    expect(practiceAttemptKey(first)).toBe(practiceAttemptKey(first));
    expect(practiceAttemptKey(first)).not.toBe(practiceAttemptKey(second));
    await award('irregular-verbs', { idempotencyKey: practiceAttemptKey(first) });
    await award('irregular-verbs', { idempotencyKey: practiceAttemptKey(second) });
    expect(mocks.award.mock.calls[0][0].reason).not.toBe(mocks.award.mock.calls[1][0].reason);
    expect(mocks.award.mock.calls[0][0].dedupeWindowMs).toBeGreaterThan(60_000);
    mocks.award.mockResolvedValueOnce({ deduped: true });
    expect(await award('irregular-verbs', { idempotencyKey: practiceAttemptKey(first) })).toBe(0);
  });
});

it('groups separate practice attempts under one activity in teacher reports', () => {
  expect(activityAwardReportKey('Verbs|Irregular Verbs|attempt:verbs:first'))
    .toBe(activityAwardReportKey('Verbs|Irregular Verbs|attempt:verbs:second'));
  expect(activityAwardReportKey('Verbs|Irregular Verbs')).toBe('Verbs|Irregular Verbs');
  expect(activityAwardReportKey(null)).toBe('unknown');
});

describe('Tense Path rounds', () => {
  const tensePath = (extra: Record<string, unknown>) =>
    award('tense-path', { shouldAwardGroupRoundPoints: true, groupId: 'always-true', ...extra });

  it('awards 5 for a passed round and 3 for effort', async () => {
    expect(await tensePath({ roundMode: 'round1', roundAccuracy: 80 })).toBe(5);
    expect(await tensePath({ roundMode: 'round1', roundAccuracy: 70 })).toBe(3);
  });

  it('needs 7/8 to pass Round 2, like the game', async () => {
    expect(await tensePath({ roundMode: 'round2', roundAccuracy: 75 })).toBe(3);
    expect(await tensePath({ roundMode: 'round2', roundAccuracy: 88 })).toBe(5);
  });

  it('gives the Tense Master bonus through the ledger with a permanent dedupe', async () => {
    await tensePath({ groupId: 'final', roundMode: 'final', roundAccuracy: 85 });
    const bonus = mocks.award.mock.calls.find(([args]) => args.points === 50)?.[0];
    expect(bonus).toEqual(expect.objectContaining({ userId: 'learner', source: 'activity', dedupeKey: true }));
    expect(bonus.reason).toContain('final-bonus:game');
    expect(bonus.dedupeWindowMs).toBeGreaterThan(365 * 24 * 60 * 60 * 1000);
  });

  it('gives no bonus for a failed final', async () => {
    await tensePath({ groupId: 'final', roundMode: 'final', roundAccuracy: 70 });
    expect(mocks.award.mock.calls.some(([args]) => args.points === 50)).toBe(false);
  });
});

describe('Number Tower rounds', () => {
  const tower = (extra: Record<string, unknown>) =>
    award('number-tower', { shouldAwardGroupRoundPoints: true, groupId: 'millions', roundExercisesCompleted: 8, ...extra });

  it('passes a floor at 5 of 8 and gives effort credit below that', async () => {
    expect(await tower({ roundMode: 'round1', roundAccuracy: 75 })).toBe(5);
    expect(await tower({ roundMode: 'round1', roundAccuracy: 63 })).toBe(5);
    expect(await tower({ roundMode: 'round1', roundAccuracy: 50 })).toBe(3);
  });

  it('gives a warm-up effort points every time, never pass points', async () => {
    expect(await tower({ groupId: 'warmup-millions', roundMode: 'round1', roundAccuracy: 100, roundExercisesCompleted: 4 })).toBe(3);
    expect(await tower({ groupId: 'warmup-millions', roundMode: 'round1', roundAccuracy: 25, roundExercisesCompleted: 4 })).toBe(3);
  });

  it('passes Number Master at 9 of 12', async () => {
    expect(await tower({ groupId: 'number-master', roundMode: 'final', roundAccuracy: 75, roundExercisesCompleted: 12 })).toBe(5);
    expect(await tower({ groupId: 'number-master', roundMode: 'final', roundAccuracy: 67, roundExercisesCompleted: 12 })).toBe(3);
  });

  it('gives its own Number Master bonus, deduped forever', async () => {
    await tower({ groupId: 'number-master', roundMode: 'final', roundAccuracy: 92, roundExercisesCompleted: 12 });
    const bonus = mocks.award.mock.calls.find(([args]) => args.points === 50)?.[0];
    expect(bonus.reason).toBe('Practice|Number Master bonus|final-bonus:game');
    expect(bonus.dedupeWindowMs).toBeGreaterThan(365 * 24 * 60 * 60 * 1000);
  });
});

describe('Sound Path rounds', () => {
  const soundPath = (extra: Record<string, unknown>) =>
    award('sound-path', { shouldAwardGroupRoundPoints: true, groupId: 'extra-clap', ...extra });

  it('uses the same round points as Tense Path', async () => {
    expect(await soundPath({ roundMode: 'round1', roundAccuracy: 80 })).toBe(5);
    expect(await soundPath({ roundMode: 'round2', roundAccuracy: 80 })).toBe(3);
  });

  it('gives its own Sound Master bonus, deduped forever', async () => {
    await soundPath({ groupId: 'final', roundMode: 'final', roundAccuracy: 90 });
    const bonus = mocks.award.mock.calls.find(([args]) => args.points === 50)?.[0];
    expect(bonus.reason).toContain('Sound Master bonus');
    expect(bonus.dedupeWindowMs).toBeGreaterThan(365 * 24 * 60 * 60 * 1000);
  });

  it('keeps the Tense Master reason text unchanged so past winners stay deduped', async () => {
    await award('tense-path', { shouldAwardGroupRoundPoints: true, groupId: 'final', roundMode: 'final', roundAccuracy: 90 });
    const bonus = mocks.award.mock.calls.find(([args]) => args.points === 50)?.[0];
    expect(bonus.reason).toBe('Practice|Tense Master bonus|final-bonus:game');
  });
});
