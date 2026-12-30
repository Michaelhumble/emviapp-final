import { PRIMARY_JOURNEYS, type PrimaryJourney } from '../../config/primaryJourneys';

type Language = 'en' | 'vi';
type Topic = PrimaryJourney['key'] | 'valuation';
export type HelpButton = { label: string; route: string; variant?: 'primary' | 'secondary' };
type Answer = { text: string; ctaButtons: HelpButton[] };

const guidance: Record<Topic, Record<Language, string>> = {
  findJob: {
    en: 'Browse jobs and check the city, schedule and services in each listing before applying.',
    vi: 'Mình mở danh sách việc làm, coi địa điểm, lịch làm và tiệm cần thợ chuyên làm gì rồi hãy ứng tuyển nha.',
  },
  hireTalent: {
    en: 'Open the free job form. Include your city, services, schedule and pay details so technicians can decide if it fits.',
    vi: 'Mình đăng tin tuyển thợ miễn phí ở đây nha. Ghi rõ thành phố, cần thợ làm gì, lịch làm và cách tính lương.',
  },
  buySalon: {
    en: 'Browse salons for sale. Check the location, asking price and lease details with the seller.',
    vi: 'Mình coi các tiệm đang sang ở đây nha. Nhớ hỏi chủ tiệm về giá sang và hợp đồng thuê mặt bằng.',
  },
  sellSalon: {
    en: 'Start a salon listing with the location, asking price and what’s included in the sale.',
    vi: 'Mình ghi rõ khu vực, giá sang và những gì để lại cho chủ mới khi đăng tin sang tiệm nha.',
  },
  valuation: {
    en: 'Use the salon valuation tool for an estimate. You can review it before deciding whether to list.',
    vi: 'Mình dùng công cụ định giá để ước tính giá trị tiệm trước khi quyết định đăng tin sang tiệm nha.',
  },
};

function button(key: Topic, lang: Language): HelpButton {
  if (key === 'valuation') return { label: lang === 'vi' ? 'Định giá tiệm' : 'Estimate salon value', route: '/salon-worth' };
  const journey = PRIMARY_JOURNEYS.find(item => item.key === key)!;
  return { label: journey[lang], route: journey.path };
}

export function starterButtons(lang: Language): HelpButton[] {
  return PRIMARY_JOURNEYS.map(item => button(item.key, lang));
}

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

export function languageFor(text: string, current: Language): Language {
  const words = normalize(text);
  if (/[ăâđêôơưạ-ỹ]/i.test(text) || /\b(xin chao|viec|tiem|tuyen|tim tho|can tho|can hai tho|tho bot|thu bay|cuoi tuan|dinh gia|kiem cho|giup)\b/.test(words)) return 'vi';
  return /\b(hi|hello|i need|find|job|jobs|work|hire|hiring|buy|sell|how|where|please|can i)\b/.test(words) ? 'en' : current;
}

// Only exact navigation requests bypass inference. Keep nuanced questions for the assistant.
const shortcuts: [Topic, RegExp][] = [
  ['findJob', /^(?:find (?:a )?(?:nail )?jobs?|jobs|browse jobs|tim viec(?: lam| nail)?|kiem viec(?: lam)?)$/],
  ['hireTalent', /^(?:hire talent|hire staff|post (?:a )?job|tuyen tho(?: nail)?|dang tin tuyen tho|can tho)$/],
  ['buySalon', /^(?:buy (?:a )?salon|salons for sale|mua tiem(?: nail)?)$/],
  ['sellSalon', /^(?:sell (?:my |a )?salon|sang tiem(?: nail)?|ban tiem)$/],
  ['valuation', /^(?:salon valuation|salon worth|dinh gia tiem(?: nail)?)$/],
];

function help(topic: Topic, lang: Language): Answer {
  const buttons = [button(topic, lang)];
  if (topic === 'sellSalon') buttons.push(button('valuation', lang));
  return { text: guidance[topic][lang], ctaButtons: buttons };
}

export function shortcut(text: string, lang: Language) {
  const words = normalize(text);
  const topic = shortcuts.find(([, pattern]) => pattern.test(words))?.[0];
  return topic ? help(topic, lang) : undefined;
}

export function unavailable(text: string, lang: Language): Answer {
  const words = normalize(text);
  const topic = /\b(valuation|worth|dinh gia)\b/.test(words) ? 'valuation'
    : /\b(hire|hiring|recruit|post a job|tuyen|can tho|tim tho)\b/.test(words) ? 'hireTalent'
    : /\b(jobs?|work|viec|kiem cho lam)\b/.test(words) ? 'findJob'
    : /\b(sell|sang tiem|ban tiem)\b/.test(words) ? 'sellSalon'
    : /\b(buy|for sale|mua tiem)\b/.test(words) ? 'buySalon' : undefined;
  const notice = lang === 'vi' ? 'Chat AI đang tạm gián đoạn.' : 'AI chat is temporarily unavailable.';
  if (!topic) return { text: notice, ctaButtons: starterButtons(lang) };
  const answer = help(topic, lang);
  return { ...answer, text: notice + '\n' + answer.text };
}

export async function getAnswer(text: string, lang: Language, request: () => Promise<unknown>): Promise<Answer> {
  const local = shortcut(text, lang);
  if (local) return local;
  try {
    const data = await request();
    if (data && typeof data === 'object' && 'reply' in data && typeof data.reply === 'string'
        && data.reply.trim() && !('unavailable' in data && data.unavailable)) {
      const buttons: HelpButton[] = [];
      if ('ctaButtons' in data && Array.isArray(data.ctaButtons)) {
        for (const item of data.ctaButtons) {
          const journey = PRIMARY_JOURNEYS.find(j => j.path === item?.route);
          if (journey) buttons.push(button(journey.key, lang));
          else if (item?.route === '/artists') buttons.push({ label: lang === 'vi' ? 'Tìm thợ' : 'Find artists', route: '/artists' });
          else if (item?.route === '/beauty-jobs') buttons.push(button('findJob', lang));
        }
      }
      return { text: data.reply.trim(), ctaButtons: buttons.slice(0, 2) };
    }
  } catch {
    // Never log visitor text or provider responses. Do not replay a potentially billable call.
  }
  return unavailable(text, lang);
}
