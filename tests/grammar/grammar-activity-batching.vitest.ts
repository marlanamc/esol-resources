import { beforeEach, describe, expect, it, vi } from 'vitest';

const findMany = vi.hoisted(() => vi.fn());
vi.mock('@/lib/database/prisma', () => ({ prisma: { activity: { findMany } } }));
import { resolveCanonicalGrammarActivityId, resolveCanonicalGrammarActivityIdsForSlugs } from '@/lib/grammar-activity-resolution';

// Ordered as the database returns them: updatedAt desc, then createdAt desc.
const rows = [
    { id: 'new-alpha', title: 'Alpha Guide', content: '{}', isReleased: true },
    { id: 'alpha-winner', title: 'Alpha - Complete Guide', content: '{"miniQuiz":[]}', isReleased: true },
    { id: 'alpha-older-tie', title: 'Alpha', content: '{"miniQuiz":[]}', isReleased: true },
    { id: 'beta-draft', title: 'Beta Guide', content: '{"miniQuiz":[]}', isReleased: false },
    { id: 'beta-guide', title: 'Legacy title', content: 'invalid json', isReleased: true },
    { id: 'draft-only-guide', title: 'Draft Only', content: '{}', isReleased: false },
];

beforeEach(() => {
    findMany.mockReset();
    findMany.mockImplementation(async ({ where }) => rows.filter(row => where.OR.some((clause: { id?: { in: string[] }; title?: { in: string[] } }) =>
        clause.id?.in.includes(row.id) || clause.title?.in.includes(row.title))));
});

describe('batched course-map grammar resolution', () => {
    it('matches individual resolution, including legacy IDs, score priorities, recency ties and missing guides', async () => {
        const slugs = ['alpha', 'beta', 'draft-only', 'missing'];
        const individual = await Promise.all(slugs.map(slug => resolveCanonicalGrammarActivityId({ slug })));
        findMany.mockClear();
        const batch = await resolveCanonicalGrammarActivityIdsForSlugs(slugs);
        expect(slugs.map(slug => batch.get(slug))).toEqual(individual);
        expect([...batch]).toEqual([['alpha', 'alpha-winner'], ['beta', 'beta-guide'], ['draft-only', 'draft-only-guide']]);
        expect(findMany).toHaveBeenCalledTimes(1);
        expect(findMany.mock.calls[0][0]).toMatchObject({
            where: { type: 'guide', category: 'grammar' },
            orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
        });
    });

    it('deduplicates repeated slugs and skips the database for empty maps', async () => {
        expect(await resolveCanonicalGrammarActivityIdsForSlugs([])).toEqual(new Map());
        expect(findMany).not.toHaveBeenCalled();
        expect([...await resolveCanonicalGrammarActivityIdsForSlugs(['alpha', 'alpha'])]).toEqual([['alpha', 'alpha-winner']]);
        expect(findMany).toHaveBeenCalledTimes(1);
    });

    it('reads changes on the next call instead of retaining stale guide IDs', async () => {
        expect((await resolveCanonicalGrammarActivityIdsForSlugs(['alpha'])).get('alpha')).toBe('alpha-winner');
        findMany.mockResolvedValueOnce([{ id: 'replacement', title: 'Alpha Guide', content: '{}', isReleased: true }]);
        expect((await resolveCanonicalGrammarActivityIdsForSlugs(['alpha'])).get('alpha')).toBe('replacement');
    });

    it('propagates read failures rather than silently dropping progress mappings', async () => {
        findMany.mockRejectedValueOnce(new Error('database unavailable'));
        await expect(resolveCanonicalGrammarActivityIdsForSlugs(['alpha'])).rejects.toThrow('database unavailable');
    });
});
