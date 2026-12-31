export function weeklyFloor(value?: string | null) {
  const match = value?.trim().match(/^(?:USD\s*)?\$?\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\s*[-–—]\s*\$?\s*(\d{1,3}(?:,\d{3})+|\d+))?\s*(?:\/\s*(?:week|wk|tuần)|per week|weekly|mỗi tuần)$/iu);
  if (!match) return null;
  const floor = Number(match[1].replaceAll(',', ''));
  const high = Number((match[2] || match[1]).replaceAll(',', ''));
  return Number.isSafeInteger(high) && high >= floor && floor > 0 ? floor : null;
}

export function filterDetails(job: {location?:string|null; metadata?:unknown; compensation_details?:string|null},
  place:string, hours:string, minimum:string) {
  const clean = (v:string) => v.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
  const area = clean(place);
  if (place.trim() && (!area || !(' '+clean(job.location || '')+' ').includes(' '+area+' '))) return false;
  if (hours && (job.metadata as {employment_type?:unknown}|null)?.employment_type !== hours) return false;
  return !minimum || (weeklyFloor(job.compensation_details) ?? 0) >= Number(minimum);
}
