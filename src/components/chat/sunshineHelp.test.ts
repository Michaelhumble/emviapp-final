import { describe, it, expect } from 'vitest';
import { getAnswer, languageFor, starterButtons } from './sunshineHelp';

describe('Sunshine without model credits', () => {
  for (const [text, route, lang] of [
    ['Find a job', '/jobs', 'en'], ['Tìm việc nail', '/jobs', 'vi'],
    ['tim viec lam', '/jobs', 'vi'], ['Hire talent', '/post-job', 'en'],
    ['Tuyển thợ', '/post-job', 'vi'], ['Buy a salon', '/salons', 'en'],
    ['Mua tiệm', '/salons', 'vi'], ['Sell my salon', '/sell-salon', 'en'],
    ['Sang tiem', '/sell-salon', 'vi'], ['Salon valuation', '/salon-worth', 'en'],
    ['Định giá tiệm', '/salon-worth', 'vi'],
  ] as const) {
    it(text, async () => {
      let calls = 0;
      const language = languageFor(text, 'en');
      expect(language).toBe(lang);
      const reply = await getAnswer(text, language, async () => { calls++; });
      expect(calls).toBe(0);
      expect(reply.ctaButtons[0].route).toBe(route);
    });
  }

  it('handles a successful HTTP response carrying a disabled status', async () => {
    const answer = await getAnswer('Cần tuyển thợ ở San Jose', 'vi', async () => ({
      unavailable: true, reply: 'English placeholder', ctaButtons: [{ route: '/jobs' }],
    }));
    expect(answer.ctaButtons[0].route).toBe('/post-job');
    expect(answer.text.includes('tạm gián đoạn')).toBe(true);
  });

  it('never repeats a failed request', async () => {
    let calls = 0;
    const answer = await getAnswer('Find a weekend job in San Jose', 'en', async () => {
      calls++;
      throw new Error('network');
    });
    expect(calls).toBe(1);
    expect(answer.ctaButtons[0].route).toBe('/jobs');
    expect(answer.text.includes('unavailable')).toBe(true);
  });

  it('keeps a specific question for AI and discards untrusted links and labels', async () => {
    const answer = await getAnswer('How do I sell my salon?', 'en', async () => ({
      reply: 'Review the lease.', ctaButtons: [{route: 'https://example.com'}, {route: '/sell-salon', label: 'Wrong'}],
    }));
    expect(answer.text).toBe('Review the lease.');
    expect(answer.ctaButtons.length).toBe(1);
    expect(answer.ctaButtons[0].label).toBe('Sell a Salon');
  });

  it('offers the four main journeys for empty and malformed replies', async () => {
    for (const data of [null, {}, { reply: ' ' }, { reply: 5 }]) {
      const answer = await getAnswer('Help', 'vi', async () => data);
      expect(answer.ctaButtons.length).toBe(4);
      expect(answer.ctaButtons[0].label).toBe('Tìm việc làm');
    }
  });

  it('keeps the language on short follow-ups and switches for clear English', () => {
    expect(languageFor('San Jose', 'vi')).toBe('vi');
    expect(languageFor('How do I hire?', 'vi')).toBe('en');
    expect(starterButtons('vi')[1].label).toBe('Tuyển thợ');
  });
});
