type Listing = {
  status?: string | null
  seed_tag?: string | null
  expires_at?: string | null
  created_at?: string | null
  title?: string | null
  vietnamese_title?: string | null
  vietnamese_description?: string | null
  description?: string | null
  category?: string | null
  location?: string | null
}

export function currentOpening(row: Listing, now = Date.now()) {
  if (row.status !== 'active' || row.seed_tag != null) return false
  if (row.expires_at != null) return Date.parse(row.expires_at) > now
  const created = Date.parse(row.created_at || '')
  return created <= now && created > now - 30 * 86400000
}

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')
}

export function matchesOpening(row: Listing, query: string, industry: string) {
  if (industry && industry !== 'all' && industry !== row.category) return false
  const fields = normalize([row.title, row.vietnamese_title, row.category, row.location,
    row.description, row.vietnamese_description].join(' '))
  return normalize(query).trim().split(/\s+/).every(term => fields.includes(term))
}

// Only resume known hiring destinations. Never navigate to arbitrary input.
export function hiringReturn(path?: string | null) {
  if (path === '/activate' || path === '/post-job' || path === '/my-jobs' || path === '/my-applications') return path
  if (path && /^\/my-jobs\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\/applicants$/i.test(path)) return path
  return path && /^\/jobs\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(path) ? path : ''
}

export function hiringLink(path: string, destination?: string | null) {
  const target = hiringReturn(destination)
  return target ? path + '?redirect=' + encodeURIComponent(target) : path
}
