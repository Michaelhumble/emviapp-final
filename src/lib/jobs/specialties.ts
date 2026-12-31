// Routes, free-post categories and the existing EmviApp specialty artwork.
export const specialties = [
  { slug: 'nails', en: 'Nails', vi: 'Làm móng', category: 'Nail Tech', match: /nail|manicur|pedicur|\bmong\b/, bucket: 'nails' },
  { slug: 'hair', en: 'Hair', vi: 'Làm tóc', category: 'Hair Stylist', match: /hair|^stylist$|toc(?! nam)/, bucket: 'hair' },
  { slug: 'barber', en: 'Barber', vi: 'Cắt tóc nam', category: 'Barber', match: /barber|toc nam/, bucket: 'barber' },
  { slug: 'tattoo', en: 'Tattoo', vi: 'Xăm nghệ thuật', category: 'Tattoo', match: /tattoo|xam/, bucket: 'tattoo' },
  { slug: 'makeup', en: 'Makeup', vi: 'Trang điểm', category: 'Makeup Artist', match: /make up|makeup|trang diem/, bucket: 'makeup' },
  { slug: 'skincare', en: 'Skincare', vi: 'Chăm sóc da', category: 'Esthetician', match: /skin|esthetic|facial|cham soc da/, bucket: 'facial-skincare' },
  { slug: 'brows-lashes', en: 'Brows & Lashes', vi: 'Mày và mi', category: 'Lash Tech', match: /lash|brow|noi mi|long may/, bucket: 'brow-lashes' },
  { slug: 'massage', en: 'Massage', vi: 'Mát-xa', category: 'Massage', match: /massage|mat xa/, bucket: 'massage' },
];

export function specialtyFor(category?: string | null) {
  const key = (category || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g,'d').replace(/[-_]/g,' ');
  return specialties.find(s => s.slug === key) || specialties.find(s => s.match.test(key));
}

export function artwork(category: string | null | undefined, seed: string) {
  const bucket = specialtyFor(category)?.bucket;
  if (!bucket) return '/lovable-uploads/bb5c8292-c127-4fd2-9663-c65d596b135d.png';
  const i = Array.from(seed).reduce((n,c) => n + c.charCodeAt(0), 0) % 3;
  const file = bucket === 'nails' ? '_A%20long,%20luxurious%20nail%20salon-' + [10,12,13][i]
    : bucket === 'makeup' ? 'generated-' + (45+i)
    : bucket === 'brow-lashes' ? 'generated-' + (11+i) : 'generated%20(' + (i+1) + ')';
  return 'https://wwhqbjrhbajpabfdwnip.supabase.co/storage/v1/object/public/' + bucket + '//' + file + '.png';
}

export function paidBadge(tier?: string | null, payment?: string | null) {
  if (!['paid','completed','succeeded'].includes(payment || '')) return null;
  switch (tier) {
    case 'diamond': return 'Diamond';
    case 'premium': return 'Premium';
    case 'gold': case 'featured': return 'Featured';
    default: return null;
  }
}
