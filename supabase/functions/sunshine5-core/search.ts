// Pure, shared between the web chat and private function. No keys or database client here.
export const fold = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();

export const services = {
  acrylic: ['acrylic nails', 'làm bột', /\b(acrylics?|bot)\b/],
  pedi: ['manicures and pedicures', 'chân tay nước', /\b(mani(cures?)?|pedi(cures?)?|chan tay nuoc|tay chan nuoc)\b/],
  gel: ['gel nails', 'làm gel', /\bgel\b/],
  nails: ['nail services', 'làm nail', /\b(nails?|tho everything)\b/],
  lashes: ['lash extensions', 'nối mi', /\b(lash(es)?|noi mi)\b/],
  hair: ['hair styling', 'làm tóc', /\b(hair|hairstylists?|toc)\b/],
} as const;
export const schedules = {
  weekend: ['weekends', 'cuối tuần', /\b(weekends?|cuoi tuan|saturdays? and sundays?|thu bay va chu nhat|ca hai ngay)\b/],
  sat: ['Saturdays', 'thứ Bảy', /\b(saturdays?|thu (bay|7))\b/],
  sun: ['Sundays', 'Chủ Nhật', /\b(sundays?|chu nhat)\b/],
  full: ['full-time', 'toàn thời gian', /\b(full ?time|toan thoi gian)\b/],
  part: ['part-time', 'bán thời gian', /\b(part ?time|ban thoi gian)\b/],
} as const;
export type Preferences = {
  mode: 'hire' | 'find';
  city?: string;
  service?: keyof typeof services;
  schedule?: keyof typeof schedules;
  count?: number;
};
function firstKey<T extends Record<string, readonly [string, string, RegExp]>>(options: T, words: string) {
  return (Object.keys(options) as Array<keyof T>).find(key => options[key][2].test(words));
}
function cityIn(text: string, expectCity: boolean) {
  const cleaned = text.trim().replace(/[.!?]+$/, '');
  const after = cleaned.match(/(?:^|\s)(?:in|near|around|ở|tại|o|tai|khu vực|city:)\s+(.+)/iu)?.[1];
  const candidate = after ?? (expectCity ? cleaned : '');
  if (/^in (?:a |the )?salon/i.test(cleaned) || /[@:<>%_]/.test(candidate)) return;
  const place = candidate.split(/[,;!?]|\s+(?:for|on|only|with|need|looking|hiring|full|part|weekends?|thứ|làm|cần|muốn|tìm|chuyên|cuối|tuyển|chỉ|lam|can|tim|cuoi|thu|tuyen|chi)(?=\s|$|-)/iu)[0].trim();
  if (!/^[\p{L}][\p{L} .'-]{1,45}$/u.test(place) || place.split(/\s+/).length > 4) return;
  if (/\b(job|jobs|nail|nails|salon|work|tho|viec|tiem|hi|hello|thanks|thank|yes|no|help|please|i|my|the|a|can|chi|em|anh|you|me|want|about|and|weekend|please|how|what|where|apply|forget|stop|thank|khong|muon|hoi|xin|chao)\b/.test(fold(place))) return;
  return place;
}

export function preferences(text: string, prior?: Preferences): Preferences | undefined {
  const w = fold(text);
  // Questions about applying, private data or negated preferences need a separate response.
  if (/\b(how (do|can) i apply|how much|cancel|forget|not|don t|no weekends|khong|thoi khong|ung tuyen|salary|how to apply|job interview)\b/.test(w)) return;
  const hire = /\b(hire|hiring|recruit|job (ad|posting|advertisement)|post a job|tuyen|tim tho|can (them )?(\d+ |mot |hai |ba )?tho|need (a |an |one |two |three |\d+ )?(nail )?(techs?|technicians?|stylists?))\b/.test(w);
  const find = /\b(find (me )?(a )?(weekend |part time |full time )?(nail )?(jobs?|work)|looking for (a )?(weekend |part time |full time )?(nail )?(jobs?|work)|browse jobs|job openings|jobs|need (?:a )?(?:nail )?job|tim viec|kiem viec|kiem (cho|tiem) lam|xin viec)\b/.test(w);
  // A follow-up such as “the job is in Oakland” stays with the hiring draft.
  const followup = prior?.mode === 'hire' && /\b(the job is|job is|job location)\b/.test(w);
  const mode = hire || followup ? 'hire' : find ? 'find' : prior?.mode;
  if (!mode || /\b(buy|sell|sang tiem|mua tiem|dinh gia|valuation|password|phone number|so dien thoai|private|email)\b/.test(w)) return;
  const old = prior?.mode === mode ? prior : undefined;
  const service = firstKey(services, w);
  if (/\b(nail salon|tiem nail)\b/.test(w) && !hire && !find && !prior) return;
  const schedule = firstKey(schedules, w);
  const quantity = w.match(/\b(one|two|three|mot|hai|ba|[1-9]\d?) (?:nail |acrylic )?(?:techs?|technicians?|tho|stylists?)\b/)?.[1];
  const counts: Record<string,number> = {one:1,two:2,three:3,mot:1,hai:2,ba:3};
  const city = cityIn(text, !!old && !old.city && !find && !hire && !service && !schedule);
  if (!hire && !find && !city && !service && !schedule && !quantity) return;
  return { mode, city: city ?? old?.city, schedule: schedule ?? old?.schedule,
    service: service === 'nails' && old?.service && ['acrylic','pedi','gel'].includes(old.service) ? old.service : service ?? old?.service, count: quantity ? counts[quantity] ?? Number(quantity) : old?.count };
}

export type SearchJob = {
  id: string; title: string; vietnamese_title: string | null; category: string;
  location: string | null; created_at: string; expires_at: string | null;
};
export const fields = 'id,title,vietnamese_title,location,category,created_at,expires_at';
export const freshness = (now: number) =>
  `expires_at.gt.${new Date(now).toISOString()},and(expires_at.is.null,created_at.gt.${new Date(now - 30 * 86400000).toISOString()})`;
export const validId = (id: string) => /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id);

export function rankJobs(rows: SearchJob[], prefs: Partial<Preferences>, now: number) {
  return rows.flatMap(job => {
    if (!validId(job.id) || !job.title?.trim()) return [];
    if (!(job.expires_at == null ? Date.parse(job.created_at) > now - 30 * 86400000 : Date.parse(job.expires_at) > now)) return [];
    if (prefs.city && !(' '+fold(job.location ?? '')+' ').includes(' '+fold(prefs.city)+' ')) return [];
    const words = fold([job.title,job.vietnamese_title,job.category].join(' '));
    const skill = !prefs.service || services[prefs.service][2].test(words);
    const shift = !prefs.schedule || schedules[prefs.schedule][2].test(words);
    const nail = prefs.service && ['acrylic','pedi','gel','nails'].includes(prefs.service);
    if (!skill && !(nail && /\b(nails?|bot|acrylics?|gel|pedicure|manicure)\b/.test(words))) return [];
    if ((prefs.schedule === 'full' && !shift && schedules.part[2].test(words)) ||
        (prefs.schedule === 'part' && !shift && schedules.full[2].test(words))) return [];
    return [{ job, skill, shift, score: Number(skill)*2 + Number(shift) }];
  }).sort((a,b) => b.score-a.score || Date.parse(b.job.created_at)-Date.parse(a.job.created_at));
}


