import { beforeEach, describe, expect, it, vi } from 'vitest';
const db = vi.hoisted(() => ({ findMany: vi.fn(), findFirst: vi.fn(), rank: vi.fn() }));
vi.mock('@/lib/database/prisma', () => ({ prisma: { classEnrollment: { findMany: db.findMany, findFirst: db.findFirst } } }));
vi.mock('@/lib/gamification/gamification', () => ({ getWeeklyRankForUser: db.rank }));
import { getStudentDashboardContext, getDashboardWeeklyRank } from '@/lib/dashboard-reads';

beforeEach(() => { vi.clearAllMocks(); db.rank.mockResolvedValue(2); });

describe('dashboard reads', () => {
    it('uses the newest active enrollment from one read for the header rank', async () => {
        db.findMany.mockResolvedValue([
            { classId: 'older', joinedAt: new Date('2026-09-01') },
            { classId: 'newer', joinedAt: new Date('2026-10-01') },
        ]);
        expect(await getStudentDashboardContext('student')).toEqual({ learnerMode: 'classroom', leaderboardRank: 2 });
        expect(db.findMany).toHaveBeenCalledTimes(1);
        expect(db.findFirst).not.toHaveBeenCalled();
        expect(db.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { studentId: 'student', status: 'active' } }));
        expect(db.rank).toHaveBeenCalledWith('student', { classId: 'newer' });
    });
    it('keeps independent learners in their own ranking and hides non-medal ranks', async () => {
        db.findMany.mockResolvedValue([]);
        db.rank.mockResolvedValue(4);
        expect(await getStudentDashboardContext('independent')).toEqual({ learnerMode: 'independent', leaderboardRank: null });
        expect(db.rank).toHaveBeenCalledWith('independent', { independentOnly: true });
    });
    it('preserves distinct user and class scopes for page rank requests', async () => {
        await getDashboardWeeklyRank('a', 'class-a');
        await getDashboardWeeklyRank('b', 'class-b');
        expect(db.rank.mock.calls).toEqual([['a', { classId: 'class-a' }], ['b', { classId: 'class-b' }]]);
    });
});
