export function statusLabel(status: string, vi: boolean) {
  const copy: Record<string, [string, string]> = {
    submitted: ['Submitted', 'Đã gửi'],
    pending: ['Pending', 'Đang chờ'],
    reviewed: ['Reviewed', 'Đã xem'],
    accepted: ['Accepted', 'Được chấp nhận'],
    rejected: ['Declined', 'Không được chọn'],
    withdrawn: ['Withdrawn', 'Đã rút'],
    hired: ['Hired', 'Đã nhận việc'],
    active: ['Open', 'Đang tuyển'],
    closed: ['Closed', 'Đã đóng'],
    filled: ['Filled', 'Đã tuyển đủ'],
    expired: ['Expired', 'Hết hạn'],
    draft: ['Draft', 'Bản nháp'],
  };
  return copy[status]?.[vi ? 1 : 0] ?? status;
}

export async function loadOwnedInbox<T>(
  ownerId: string,
  jobId: string,
  readJob: () => Promise<{ user_id: string; id: string; title: string } | null>,
  readApplications: () => Promise<T>,
) {
  if (!ownerId || !jobId) return null;
  const job = await readJob();
  if (!job || job.user_id !== ownerId || job.id !== jobId) return null;
  return { title: job.title, applications: await readApplications() };
}

export function confirmedReview(row: { id: string; job_id: string; status: string | null } | null, jobId: string, id: string) {
  return row?.id === id && row.job_id === jobId && row.status === 'reviewed';
}
