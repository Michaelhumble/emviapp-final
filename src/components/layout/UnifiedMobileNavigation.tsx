/** PROTECTED: Do not modify without explicit approval. */
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, User, Calendar, ClipboardList } from 'lucide-react';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { useAuth } from '@/context/auth';
import { PRIMARY_JOURNEYS, navigationLabel } from '@/config/primaryJourneys';
import { barHidden, mobileShortcut, accountTabActive } from '@/components/launch/visibility';
import { hiringLink } from '@/lib/jobs/visitor';
import './mobile-launch.css';

const jobs = PRIMARY_JOURNEYS.find(item => item.key === 'findJob')!;
const salons = PRIMARY_JOURNEYS.find(item => item.key === 'buySalon')!;

export default function UnifiedMobileNavigation() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isSignedIn, loading, userRole } = useAuth();
  const language = useLanguagePreference();
  const shortcut = mobileShortcut(isSignedIn && !loading ? userRole : null);
  const ShortcutIcon = shortcut?.path === '/my-bookings' ? Calendar : ClipboardList;
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let start = window.scrollY;
    setHidden(false);
    const scroll = () => {
      const y = window.scrollY;
      const height = document.documentElement.scrollHeight;
      const viewport = window.innerHeight;
      const previous = start;
      if (Math.abs(y - start) >= 12) start = y;
      setHidden(old => barHidden(previous, y, height, viewport, old));
    };
    window.addEventListener('scroll', scroll, { passive: true });
    return () => window.removeEventListener('scroll', scroll);
  }, [location.key]);
  const active = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/') ? 'page' : undefined;
  const tab = (path: string, Icon: typeof Home, label: string) =>
    <button type="button" aria-current={active(path)} onClick={() => navigate(path)}><Icon aria-hidden size={21} />{navigationLabel(label, language)}</button>;
  return <nav aria-label={language === 'vi' ? 'Điều hướng chính' : 'Primary'}
    className={`premium-mobile-nav launch-tabs fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card motion-safe:transition-transform duration-200 ${hidden ? 'translate-y-full' : ''}`}
    style={{ paddingBottom: 'calc(8px + env(safe-area-inset-bottom))' }}>
    {tab('/', Home, 'Home')}
    {tab(jobs.path, jobs.icon, 'Jobs')}
    <button type="button" data-sunshine onClick={() => document.querySelector<HTMLButtonElement>('.sunshine-launcher')?.click()}>
      <span aria-hidden className="sunshine-mark grid h-6 w-6 place-items-center rounded-full text-base">☀️</span>Sunshine
    </button>
    {shortcut ? <button type="button" aria-current={active(shortcut.path)} onClick={() => navigate(shortcut.path)}>
      <ShortcutIcon aria-hidden size={21} />{language === 'vi' ? shortcut.vi : shortcut.en}
    </button> : tab(salons.path, salons.icon, 'Salons')}
    <button type="button" disabled={loading} aria-current={accountTabActive(location.pathname) ? 'page' : undefined} onClick={() => navigate(isSignedIn ? '/dashboard' : hiringLink('/signin', location.pathname))}>
      <User aria-hidden size={21} />{language === 'vi' ? 'Tài khoản' : 'Account'}
    </button>
  </nav>;
}
