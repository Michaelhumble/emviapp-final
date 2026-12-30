import { PRIMARY_JOURNEYS } from '../../config/primaryJourneys';
import { preferences, rankJobs, schedules, services, type Preferences, type SearchJob } from '../../../supabase/functions/_shared/sunshineSearch';
import type { HelpButton } from './sunshineHelp';

type Language = 'en' | 'vi';
type Reader = (city: string) => Promise<SearchJob[]>;
export type GuidedAnswer = {
  prefs: Preferences;
  text: string;
  ctaButtons: HelpButton[];
  draft?: string;
  suggestions?: string[];
};

export async function guidedAnswer(text: string, lang: Language, prior: Preferences | undefined,
  read: Reader): Promise<GuidedAnswer | undefined> {
  const prefs = preferences(text, prior);
  if (!prefs) return;
  const vi = lang === 'vi';
  const hiring = prefs.mode === 'hire';
  const target = PRIMARY_JOURNEYS.find(j => j.key === (hiring ? 'hireTalent' : 'findJob'))!;
  const base = { prefs, ctaButtons: [{ label: target[lang], route: target.path }] };
  const { city, count, service, schedule } = prefs;
  if (!city) return { ...base, text: hiring
    ? (vi ? 'Dạ, để em soạn tin tuyển thợ cho mình nha. Tiệm ở thành phố nào?' : 'I can draft a bilingual job ad. What city is the salon in?')
    : (vi ? 'Mình muốn tìm việc ở thành phố nào?' : 'Which city would you like to work in?') };
  const skill = service && services[service];
  const shift = schedule && schedules[schedule];
  if (hiring) {
    if (!skill) return { ...base, text: vi ? 'Tiệm ở '+city+' cần thợ chuyên làm gì?' : 'What service do you need help with in '+city+'?',
      suggestions: vi ? ['Làm bột','Chân tay nước','Làm gel','Nối mi','Làm tóc'] : ['Acrylic nails','Manicures and pedicures','Gel nails','Lashes','Hair'] };
    if (!shift) return { ...base, text: vi ? 'Tiệm cần thợ làm lịch nào?' : 'Which schedule should I include?',
      suggestions: vi ? ['Toàn thời gian','Bán thời gian','Cuối tuần'] : ['Full-time','Part-time','Weekends'] };
    const people = count ? count+' '+(count === 1 ? 'technician' : 'technicians') : 'technicians';
    const en = 'Now hiring in '+city+'! We’re looking for '+people+' for '+skill[0]+'. Schedule: '+shift[0]+'. Please share your experience and availability.';
    const vn = 'Tiệm ở '+city+' cần tuyển '+(count ? count+' ' : '')+'thợ '+skill[1]+', làm '+shift[1]+'. Anh chị quan tâm cho tiệm biết kinh nghiệm và ngày có thể đi làm nha!';
    return { ...base, text: vi ? 'Bản nháp chưa đăng. Mình có thể sửa, thêm mức lương rồi sao chép qua mẫu đăng tin.'
      : 'Unpublished draft. Edit the text, add pay details and copy it into the job form.', draft: (vi ? [vn,en] : [en,vn]).join('\n\n') };
  }

  const summary = [city, skill && skill[vi ? 1 : 0], shift && shift[vi ? 1 : 0]].filter(Boolean).join(' · ');
  let rows: SearchJob[];
  try { rows = await read(city); }
  catch {
    return { ...base, text: summary + (vi ? '\nEm chưa xem được danh sách việc làm. Mình thử mở trang việc làm nha.'
      : '\nI couldn’t check listings. You can still try the jobs page.') };
  }
  const matches = rankJobs(rows, prefs, Date.now()).slice(0, 4);
  const suggestions = !skill ? (vi ? ['Làm bột','Chân tay nước','Làm gel'] : ['Acrylic nails','Manicures and pedicures','Gel nails'])
    : !shift ? (vi ? ['Cuối tuần','Thứ Bảy','Bán thời gian'] : ['Weekends','Saturdays','Part-time']) : undefined;
  const buttons = matches.map(({ job, skill, shift }) => {
    const missing = [!skill && (vi ? 'tay nghề' : 'specialty'), !shift && (vi ? 'lịch làm' : 'schedule')].filter(Boolean);
    const title = (vi && job.vietnamese_title || job.title).slice(0,90);
    return { route: '/jobs/'+job.id, label: [title, job.location,
      missing.length && (vi ? 'Hỏi lại về ' : 'Confirm ')+missing.join(', ')].filter(Boolean).join(' · ') };
  });
  const note = matches.length
    ? (vi ? 'Mình mở tin để coi chi tiết và hỏi lại tiệm về lịch làm nha.' : 'Open a listing to check the details and confirm the schedule.')
    : (vi ? 'Em chưa thấy tin phù hợp trong các tin vừa kiểm tra. Mình thử thành phố khác nha?' : 'I found no match in the listings I checked. Try another city?');
  return { prefs, text: summary+'\n'+note+'\n'+(vi ? 'Đổi nơi tìm bằng cách gõ “ở Milpitas”.' : 'To change cities, say “in Milpitas”.'),
    ctaButtons: [...buttons, ...base.ctaButtons], suggestions };
}
