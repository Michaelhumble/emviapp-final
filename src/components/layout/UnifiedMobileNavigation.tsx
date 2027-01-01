/** PROTECTED: Do not modify without explicit approval. */
// Mobile polish review: same routes, centralized auth; one consistent touch-friendly dock.
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Briefcase, Store, User } from 'lucide-react';
import { navigationLabel } from '@/config/primaryJourneys';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { useAuth } from '@/context/auth';
import { openSunshine } from '@/lib/sunshine/open';

export default function UnifiedMobileNavigation() {
  const location = useLocation();
  const { isSignedIn, loading } = useAuth();
  const language = useLanguagePreference();
  const vi = language === 'vi';
  const active = (path: string) => path === '/' ? location.pathname === '/' : location.pathname === path || location.pathname.startsWith(path + '/');
  const tabs = [
    { path: '/', icon: Home, label: navigationLabel('Home', language) },
    { path: '/jobs', icon: Briefcase, label: navigationLabel('Jobs', language) },
    { path: '/salons', icon: Store, label: navigationLabel('Salons', language) },
  ];
  return (
    <nav className="emvi-mobile-dock fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card lg:hidden"
      aria-label={vi ? 'Điều hướng chính' : 'Main navigation'}>
      {tabs.map(tab => <Link key={tab.path} to={tab.path} className="emvi-dock-item" aria-current={active(tab.path) ? 'page' : undefined}>
        <span className="emvi-dock-icon"><tab.icon size={22} strokeWidth={1.75} aria-hidden="true" /></span>
        <span>{tab.label}</span>
      </Link>)}
      <button type="button" className="emvi-dock-item emvi-dock-sunshine" onClick={openSunshine} aria-label={vi ? 'Trò chuyện với Sunshine' : 'Chat with Little Sunshine'}>
        <span className="sunshine-mark grid h-8 w-8 place-items-center rounded-full text-lg" aria-hidden="true">☀️</span>
        <span>Sunshine</span>
      </button>
      <Link to={isSignedIn ? '/dashboard' : '/signin'} className="emvi-dock-item"
        aria-current={active(isSignedIn ? '/dashboard' : '/signin') ? 'page' : undefined}
        aria-disabled={loading || undefined} onClick={event => { if (loading) event.preventDefault(); }}>
        <span className="emvi-dock-icon"><User size={22} strokeWidth={1.75} aria-hidden="true" /></span>
        <span>{vi ? 'Tài khoản' : 'Account'}</span>
      </Link>
    </nav>
  );
}
