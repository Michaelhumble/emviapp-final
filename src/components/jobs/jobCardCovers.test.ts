import { expect, it } from 'vitest';
import { cardCovers, visibleCover, isIllustration } from './jobCardCovers';

it('uses different specialty illustrations for two photo-less jobs at the same salon', () => {
  const rows = [
    { id: 'a', category: 'Skincare', title: 'Estatician', location: 'Little River' },
    { id: 'b', category: 'Hair', title: 'Stylist', location: 'Little River' },
  ];
  const covers = cardCovers(rows);
  expect(covers.get('a')?.[0]).toContain('/skincare-');
  expect(covers.get('b')?.[0]).toContain('/hair-');
});

it('tries employer photos first and never repeats a fallback within a grid', () => {
  const jobs = Array.from({length: 3}, (_, i) => ({
    id: String(i), category: 'hair', photos: i === 0 ? ['/one.jpg','/two.jpg'] : []
  }));
  const grid = cardCovers(jobs);
  const first = grid.get('0')!;
  expect(visibleCover(first, [])).toBe('/one.jpg');
  expect(visibleCover(first, ['/one.jpg'])).toBe('/two.jpg');
  expect(isIllustration(visibleCover(first, jobs[0].photos)!)).toBe(true);
  expect(visibleCover(first, first)).toBeUndefined();
  const urls = [...grid.values()].flat();
  expect(new Set(urls).size).toBe(urls.length);
});
