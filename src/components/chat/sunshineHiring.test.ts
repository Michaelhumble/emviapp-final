import { describe, it, expect } from 'vitest';
import { guidedAnswer } from './sunshineHiring';
import { preferences, rankJobs, type SearchJob } from '../../../supabase/functions/_shared/sunshineSearch';

const now = Date.now();
const day = 86400000;
const time = (days: number) => new Date(now - days * day).toISOString();
const job = (n: number, changes: Partial<SearchJob> = {}): SearchJob => ({
  id: '10000000-0000-4000-8000-'+String(n).padStart(12,'0'), title: 'Nail technician', category: 'nails',
  location: 'San Jose, CA', vietnamese_title: null, created_at: time(1), expires_at: null, ...changes,
});
const empty = async () => [] as SearchJob[];

describe('Guided hiring and search', () => {
  it('keeps two acrylic technicians and city across Vietnamese messages', async () => {
    let calls = 0;
    const read = async () => { calls++; return []; };
    const first = await guidedAnswer('Tiệm chị cần hai thợ bột','vi',undefined,read);
    const second = await guidedAnswer('San Jose','vi',first?.prefs,read);
    const last = await guidedAnswer('Cuối tuần','vi',second?.prefs,read);
    expect(calls).toBe(0);
    expect(last?.draft?.includes('2 thợ làm bột')).toBe(true);
    expect(last?.draft?.includes('2 technicians for acrylic nails')).toBe(true);
    expect(last?.draft?.includes('San Jose')).toBe(true);
    expect(last?.draft?.includes('$')).toBe(false);
    expect(last?.ctaButtons[0].route).toBe('/post-job');
  });
  for (const phrase of ['Can you write a job ad for my salon?', 'I need two nail technicians', 'tuyen tho', 'Hire staff']) {
    it('recognizes '+phrase, async () => {
      const result = await guidedAnswer(phrase,'en',undefined,empty);
      expect(result?.prefs.mode).toBe('hire');
      expect(result?.ctaButtons[0].route).toBe('/post-job');
    });
  }
  it('changes modes without carrying over a salon owner’s requirements', () => {
    const hire = preferences('I need two nail technicians in San Jose');
    expect(hire?.count).toBe(2);
    const next = preferences('Find work',hire);
    expect(next?.city).toBe(undefined);
    expect(next?.mode).toBe('find');
  });
  it('ranks a later, relevant listing above the first eight', async () => {
    const rows = Array.from({length:10},(_,i)=>job(i));
    rows.push(job(11,{vietnamese_title:'Cần thợ bột cuối tuần',created_at:time(10)}));
    const first = await guidedAnswer('Chị ở San Jose, muốn kiếm tiệm làm nail cuối tuần','vi',undefined,async()=>rows);
    const next = await guidedAnswer('Chị làm bột được 10 năm rồi','vi',first?.prefs,async()=>rows);
    expect(next?.prefs.city).toBe('San Jose');
    expect(next?.prefs.schedule).toBe('weekend');
    expect(next?.ctaButtons[0].route).toBe('/jobs/'+rows[10].id);
    expect(next?.ctaButtons[1].label.includes('Hỏi lại')).toBe(true);
  });
  it('remembers city when the worker specifies Saturday', async () => {
    const first = preferences('Tìm việc nail ở San Jose');
    const next = preferences('Chị chỉ làm thứ Bảy',first);
    expect(next?.city).toBe('San Jose');
    expect(next?.schedule).toBe('sat');
    expect(preferences('ở Milpitas',next)?.city).toBe('Milpitas');
  });
  it('filters other cities, expired listings, malformed IDs and exact freshness boundary', () => {
    const rows = [job(1,{created_at:time(30)}),job(2,{expires_at:time(0)}),job(3,{location:'San Josecito'}),
      job(4,{id:'//invalid'}), job(5,{created_at:time(55),expires_at:time(-1)})];
    const results = rankJobs(rows,{city:'San Jose'},now);
    expect(results.length).toBe(1);
    expect(results[0].job.id).toBe(rows[4].id);
  });
  it('distinguishes denied access from no matching inventory', async () => {
    const query = 'Find a job in Santa Clara';
    const fail = await guidedAnswer(query,'en',undefined,async()=>{ throw new Error('denied'); });
    const none = await guidedAnswer(query,'en',undefined,empty);
    expect(fail?.text.includes('couldn’t check')).toBe(true);
    expect(none?.text.includes('no match')).toBe(true);
  });
  it('redirects unrelated messages out of the guided flow', () => {
    expect(preferences('How much is my salon worth?',preferences('Find a job in San Jose'))).toBe(undefined);
    expect(preferences('Mua tiệm nail',preferences('Tuyển thợ'))).toBe(undefined);
  });
  it('supports a complete bilingual draft in one turn', async () => {
    const answer = await guidedAnswer('I need two nail technicians in San Jose for weekends','en',undefined,empty);
    expect(answer?.draft?.includes('2 technicians')).toBe(true);
    expect(answer?.draft?.includes('cuối tuần')).toBe(true);
  });
  it('preserves English weekend requirements', () => {
    const prefs = preferences('Find a weekend job in San Jose');
    expect(prefs?.schedule).toBe('weekend');
    expect(prefs?.city).toBe('San Jose');
  });
  it('does not treat a question about applying as a new search', () => {
    expect(preferences('How do I apply for a job?')).toBe(undefined);
  });
  it('does not turn unsupported negative preferences into positive ones', () => {
    expect(preferences('I do not work weekends',preferences('Find work'))).toBe(undefined);
  });
  it('avoids reading listings with wildcard input', async () => {
    let reads = 0;
    await guidedAnswer('Find a job in San%Jose','en',undefined,async () => { reads++; return []; });
    expect(reads).toBe(0);
  });
});
