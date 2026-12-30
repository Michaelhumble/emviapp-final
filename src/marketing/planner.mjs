import { ideas } from './ideas.mjs'
import { pick, channels, checkMetrics } from './engine.mjs'

// Dates here are Pacific calendar labels, not scheduled instants.
export function week(start, records) {
  const used = {...records}
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start + 'T00:00:00Z')
    date.setUTCDate(date.getUTCDate() + index)
    const day = date.toISOString().slice(0, 10)
    const items = pick(day, used)
    for (const idea of items) used[idea.id] = { approved: true }
    return { day, items }
  })
}

// Transfer only edited evergreen copy and counts. Never accept external approval,
// pause, permission or listing state. Reject the whole file on invalid input.
export function portable(records) {
  const drafts = []
  for (const idea of ideas) {
    const r = records[idea.id]
    if (!r) continue
    const { en, vi, platform, metrics } = r
    if (![en, vi].every(t => typeof t === 'string' && t.trim() && t.length <= 500)
        || !channels.includes(platform)) throw Error('Check both captions and the channel.')
    const entry = { id: idea.id, en, vi, platform }
    if (metrics) {
      const { visits, signups, posts, applications, hires } = checkMetrics(metrics)
      entry.metrics = { visits, signups, posts, applications, hires }
    }
    drafts.push(entry)
  }
  return { format: 'emvi-originals-1', drafts }
}

export function restore(data, records) {
  if (data?.format !== 'emvi-originals-1' || !Array.isArray(data.drafts) ||
      data.drafts.length > ideas.length) throw Error('Invalid Marketing HQ backup.')
  const next = {...records}
  const seen = new Set()
  let added = 0
  for (const row of data.drafts) {
    if (!ideas.some(x => x.id === row?.id) || seen.has(row.id)) throw Error('Unexpected draft ID.')
    seen.add(row.id)
    const [clean] = portable({ [row.id]: row }).drafts
    if (!next[row.id]) {
      next[row.id] = clean
      added++
    }
  }
  return { records: next, added, skipped: seen.size - added }
}

export function download(blob, filename) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}

// Only replace a snapshot this browser has explicitly read.
export async function cloud(client, uid, signal, snapshot, revision) {
  const table = client.from('marketing_originals')
  let query
  if (!snapshot) query = table.select('revision,snapshot').eq('owner_id',uid)
  else if (revision) query = table.update({snapshot,revision:crypto.randomUUID()})
    .eq('owner_id',uid).eq('revision',revision).select('revision')
  else query = table.insert({owner_id:uid,snapshot}).select('revision')
  const {data,error} = await query.abortSignal(signal).maybeSingle()
  signal.throwIfAborted()
  if (error?.code === '23505' || (!error && snapshot && !data))
    throw Error('Cloud copy changed. Load it before saving again.')
  if (error) throw Error('Cloud backup unavailable. Local drafts are unchanged. Use file transfer instead.')
  return data
}
