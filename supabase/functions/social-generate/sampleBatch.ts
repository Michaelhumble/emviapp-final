// Keep sample requests small and evergreen-only; never bypass daily limits or deduplication.
export function selectDraftBatch<T extends { source_type: string; dedupe_key: string }>(
  candidates: T[], existingKeys: string[], sample: boolean, remaining: number,
): T[] {
  const seen = new Set(existingKeys);
  return candidates.filter((op) => {
    if ((sample && op.source_type !== 'evergreen') || seen.has(op.dedupe_key)) return false;
    seen.add(op.dedupe_key);
    return true;
  }).slice(0, Math.max(0, Math.min(sample ? 3 : candidates.length, remaining)));
}