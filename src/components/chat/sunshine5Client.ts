/** Candidate client. The backend, not the UI or model, chooses allowed actions. */
import { unavailable, starterButtons } from './sunshineHelp';
type Language = 'en' | 'vi';
type HistoryMessage = { text: string; isUser: boolean };
type Button = { label: string; route: string };
type Answer = { text: string; ctaButtons: Button[]; draft?: string; mode?: "guidance"|"model" };
export function recentHistory(messages: HistoryMessage[]) {
  return messages.slice(-6).map(m => ({ role: m.isUser ? 'user' : 'assistant', text: m.text.trim().slice(0,500) })).filter(m => m.text);
}
export function safeAnswer(data: unknown, language: Language): Answer | null {
  if (!data || typeof data !== 'object') return null;
  const r = data as Record<string, unknown>;
  if (r.version !== '5.0.0-beta.1' || typeof r.reply !== 'string' || !r.reply.trim() || r.reply.length > 1600 ||
      !['guidance','model'].includes(r.mode as string) || r.saved !== false || r.published !== false || !Array.isArray(r.ctaButtons)) return null;
  const lang = r.language === 'vi' || r.language === 'en' ? r.language : language;
  const allowed = [...starterButtons(lang), { label: lang === 'vi' ? 'Định giá tiệm' : 'Estimate salon value', route:'/salon-worth' }];
  const ctaButtons: Button[] = [];
  for (const item of r.ctaButtons.slice(0,5)) {
    const fixed = allowed.find(b => b.route === item?.route);
    if (fixed) ctaButtons.push(fixed);
    else if (r.intent === 'find' && typeof item?.route === 'string' && /^\/jobs\/[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(item.route)
        && typeof item.label === 'string' && item.label.length <= 90) ctaButtons.push({route:item.route,label:item.label});
  }
  const draft = typeof r.draft === 'string' && r.draft.length <= 1200 ? r.draft : undefined;
  return { text: r.reply.trim(), ctaButtons, mode:r.mode as 'guidance'|'model', ...(draft ? {draft} : {}) };
}
export async function sunshine5Answer(message: string, language: Language, messages: HistoryMessage[], invoke: (body: { message: string; language: Language; channel: "chat"; history: ReturnType<typeof recentHistory> }) => Promise<unknown>): Promise<Answer> {
  try {
    const answer = safeAnswer(await invoke({ message, language, channel:'chat', history:recentHistory(messages) }), language);
    if (answer) return answer;
  } catch { /* No replay of a potentially billed request. */ }
  return unavailable(message, language);
}
