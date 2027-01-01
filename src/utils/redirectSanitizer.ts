export const ALLOWED_REDIRECT_PREFIXES = [
  '/jobs', '/artists', '/salons', '/blog', '/dashboard', '/post-job',
  '/sell-salon', '/profile', '/account', '/onboarding', '/settings',
  '/my-bookings', '/messaging', '/checkout', '/invite',
] as const;

const MAX_REDIRECT_LENGTH = 200;
const FALLBACK = '/jobs';

/** Return a normalized, allowlisted internal route, never an external URL. */
export const sanitizeRedirect = (raw: string | null | undefined): string => {
  if (!raw || raw.length > MAX_REDIRECT_LENGTH) return FALLBACK;
  const input = raw.trim();
  if (!input || /[\\\u0000-\u001f\u007f]/.test(input) || input.startsWith('//')) return FALLBACK;
  let url: URL;
  try {
    if (input.startsWith('/')) {
      url = new URL(input, 'https://www.emvi.app');
    } else if (/^https?:\/\//i.test(input)) {
      url = new URL(input);
      if (!['emvi.app', 'www.emvi.app'].includes(url.hostname) || url.username || url.password || url.port) return FALLBACK;
    } else {
      return FALLBACK;
    }
  } catch { return FALLBACK; }
  if (!['emvi.app', 'www.emvi.app'].includes(url.hostname)) return FALLBACK;
  const path = url.pathname;
  // Do not allow encoded slash/backslash or a nested redirect to bypass the route boundary.
  if (/%(?:2f|5c)/i.test(path)) return FALLBACK;
  if (path !== '/' && !ALLOWED_REDIRECT_PREFIXES.some(p => path === p || path.startsWith(p + '/'))) return FALLBACK;
  url.searchParams.delete('redirect');
  url.searchParams.delete('next');
  const result = path + url.search;
  return result.length <= MAX_REDIRECT_LENGTH ? result : FALLBACK;
};

export const authEntryPath = (entry: '/signin' | '/auth/signup', redirect?: string | null): string =>
  redirect ? entry + '?redirect=' + encodeURIComponent(sanitizeRedirect(redirect)) : entry;
