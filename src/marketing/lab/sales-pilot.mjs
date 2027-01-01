import {validPreference} from './callback-preference.mjs'
// Candidate only. No transport methods, phone numbers, or automatic outreach.
export const PILOT_CAP = 5
export const PILOT_CONSENT_VERSION = 'sales-ai-pilot-v1'
export const consentCopy = {
  en: 'I control the phone number on the original invitation thread and ask EmviApp to contact me at that number once using an AI voice for help with this hiring listing. I understand participation is optional, I can withdraw this request, and no call is guaranteed. This private pilot is not sending calls yet.',
  vi: 'Tôi là người sử dụng số điện thoại trong lời mời ban đầu và muốn EmviApp gọi lại một lần vào số đó bằng giọng AI để giúp tôi về tin tuyển thợ này. Tôi hiểu việc tham gia là tự nguyện, có thể hủy yêu cầu, và không bảo đảm sẽ có cuộc gọi. Bản thử riêng tư này chưa thực hiện cuộc gọi.'
}
export function pilotSummary(rows, response, now = Date.now()) {
  if (!response || !Array.isArray(response.requests) || !Number.isInteger(response.used) ||
      response.used < 0 || response.used > PILOT_CAP) return null
  const saved = new Map(rows.filter(r => r.decision === 'saved').map(r => [r.id, r]))
  const requests = response.requests.filter(r => saved.has(r.lead) &&
    ['requested', 'approved'].includes(r.state) && ['en', 'vi'].includes(r.language) &&
    r.version === PILOT_CONSENT_VERSION && Date.parse(r.until) > now && validPreference(r))
    .map(r => ({...r, salon: saved.get(r.lead)}))
    .sort((a,b) => (a.preferred_at?Date.parse(a.preferred_at):0)-(b.preferred_at?Date.parse(b.preferred_at):0)||Date.parse(a.until)-Date.parse(b.until))
  return { requests, used: response.used, remaining: PILOT_CAP - response.used,
    requested: requests.filter(r => r.state === 'requested').length,
    approved: requests.filter(r => r.state === 'approved').length }
}
export function canApprove(request, summary, checked, busy = false, now = Date.now()) {
  return !!(summary && checked === true && !busy && summary.remaining > 0 &&
    request?.state === 'requested' && validPreference(request) && (!request.preferred_at||Date.parse(request.preferred_at)>now) &&
    summary.requests.some(r => r.id === request.id && r.state === 'requested'))
}
