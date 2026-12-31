export type PublicOpening = {
  id: string; title: string; vietnamese_title?: string | null;
  location?: string | null; compensation_details?: string | null;
  image_url?: string | null; category?: string | null;
  status?: string | null; expires_at?: string | null; created_at?: string | null; seed_tag?: string | null;
};

export function announcement(job: PublicOpening, vi: boolean) {
  const title = ((vi && job.vietnamese_title) || job.title).trim();
  const heading = vi ? 'Đang tuyển' : 'Now hiring';
  const action = vi ? 'Xem tin và ứng tuyển miễn phí trên EmviApp' : 'View the opening and apply free on EmviApp';
  return [heading + ' · ' + title, job.location?.trim(), job.compensation_details?.trim(), action].filter(Boolean).join('\n');
}

type Facts = { title: string; salonName: string; location: string; compensationDetails: string; employmentType: string };
export function guidedCopy(d: Facts) {
  const role = d.title.trim(), salon = d.salonName.trim(), city = d.location.trim(), pay = d.compensationDetails.trim();
  const schedules = new Map([
    ['full-time',['Full-time','Toàn thời gian']], ['part-time',['Part-time','Bán thời gian']],
    ['flexible',['Flexible schedule','Giờ làm linh hoạt']], ['contract',['Booth rent / Contract','Thuê chỗ / Hợp đồng']]
  ]);
  const schedule = schedules.get(d.employmentType);
  return {
    description: [salon + ' is hiring in ' + city + '.', [role,schedule?.[0]].filter(Boolean).join(' · '),
      pay && 'Pay · ' + pay, 'Please tell us about your experience and which days you’re available when you apply.'].filter(Boolean).join('\n\n'),
    vietnameseDescription: [salon + ' ở ' + city + ' đang tuyển ' + role + '.',schedule?.[1],
      pay && 'Thu nhập · ' + pay, 'Khi ứng tuyển, bạn cho tiệm biết kinh nghiệm của mình và những ngày bạn có thể đi làm nhé.'].filter(Boolean).join('\n\n')
  };
}

export function parseWriting(text: string) {
  const parsed = JSON.parse(text.trim().replace(/^\x60{3}(?:json)?\s*/i,'').replace(/\x60{3}$/,''));
  const en = parsed?.description, vi = parsed?.vietnameseDescription;
  if ([en,vi].some(s => typeof s !== 'string' || s.trim().length < 20 || s.length > 4000) || en === vi) throw Error('Incomplete response');
  return { description: en.trim(), vietnameseDescription: vi.trim() };
}
