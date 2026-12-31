// Presentation switches only. Keep legacy screens and data for later review.
export const launch = {
  compactAccounts: true,
  pauseDirectory: true,
  pauseBookings: true,
  pauseCommunity: true,
};

export function accountMode(role?: string | null) {
  switch (role) {
    case 'salon': case 'owner': case 'salon_owner': return 'salon';
    case 'artist': case 'nail technician/artist': case 'freelancer': return 'artist';
    case 'customer': return 'customer';
    default: return null;
  }
}

export function barHidden(start: number, position: number, height: number, viewport: number, wasHidden: boolean) {
  if (position <= 60 || position + viewport >= height - 4) return false;
  return Math.abs(position - start) < 12 ? wasHidden : position > start;
}

// Personal shortcuts use existing destinations. Visitors retain the salon directory.
export function mobileShortcut(role?: string | null) {
  switch (accountMode(role)) {
    case 'salon': return { path: '/my-jobs', en: 'My jobs', vi: 'Tin đăng' };
    case 'artist': return { path: '/my-applications', en: 'Applications', vi: 'Đơn gửi' };
    case 'customer': return { path: '/my-bookings', en: 'Bookings', vi: 'Lịch hẹn' };
    default: return null;
  }
}

export function accountTabActive(path: string) {
  return ['/dashboard', '/settings', '/profile/edit'].some(root => path === root || path.startsWith(root + '/'));
}
