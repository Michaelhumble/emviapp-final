import React, { useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/auth';
import Logo from '@/components/ui/Logo';
import { getAuthUIState } from './navbar/AuthButtons';
import { NAV_ITEMS } from '@/config/nav.config';
import { PRIMARY_JOURNEYS, JOURNEY_ICON_STROKE, navigationLabel } from '@/config/primaryJourneys';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { MOBILE_LAYOUT } from '@/utils/mobileLayoutManager';

export default function UniversalMobileMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const authState = useAuth();
  const uiState = getAuthUIState(authState);
  const language = useLanguagePreference();
  const vi = language === 'vi';

  // Radix owns the modal scroll lock and focus trap. No whole-body style replacement.
  useEffect(() => setIsOpen(false), [location.key]);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onChange = (event: MediaQueryListEvent) => { if (event.matches) setIsOpen(false); };
    desktop.addEventListener('change', onChange);
    return () => desktop.removeEventListener('change', onChange);
  }, []);

  const primaryPaths = new Set(PRIMARY_JOURNEYS.map(journey => journey.path));
  const menuItems = NAV_ITEMS.filter(item =>
    (item.location === 'top' || item.location === 'drawer') &&
    !primaryPaths.has(item.path) && item.key !== 'dashboard' && item.key !== 'community' &&
    (uiState.isAuthenticated || !item.roles?.length)
  );
  const close = () => setIsOpen(false);
  const active = (path: string) => path === '/' ? location.pathname === '/' : location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Trigger asChild>
        <Button ref={triggerRef} type="button" variant="ghost" size="icon"
          className="lg:hidden h-12 w-12 shrink-0 touch-manipulation rounded-xl text-foreground hover:bg-muted"
          aria-label={vi ? 'Mở trình đơn' : 'Open menu'}>
          <Menu size={24} strokeWidth={JOURNEY_ICON_STROKE} aria-hidden="true" />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="emvi-mobile-menu-scrim fixed inset-0 bg-obsidian/60"
          style={{ zIndex: MOBILE_LAYOUT.Z_INDEX.MOBILE_MENU_BACKDROP }} />
        <Dialog.Content data-emvi-mobile-menu
          className="emvi-mobile-menu fixed inset-y-0 right-0 flex w-[min(100%,24rem)] flex-col overflow-hidden bg-card shadow-2xl text-foreground"
          style={{ zIndex: MOBILE_LAYOUT.Z_INDEX.MOBILE_MENU_PANEL + 1 }}
          onCloseAutoFocus={event => { event.preventDefault(); triggerRef.current?.focus({ preventScroll: true }); }}>
          <Dialog.Title className="sr-only">{vi ? 'Trình đơn EmviApp' : 'EmviApp menu'}</Dialog.Title>
          <Dialog.Description className="sr-only">{vi ? 'Chọn một dịch vụ hoặc quản lý tài khoản.' : 'Choose a service or manage your account.'}</Dialog.Description>
          <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <Logo size="small" showText />
            <Dialog.Close asChild>
              <Button type="button" size="icon" variant="ghost" className="h-12 w-12 shrink-0 rounded-xl"
                aria-label={vi ? 'Đóng trình đơn' : 'Close menu'}><X size={24} strokeWidth={JOURNEY_ICON_STROKE} aria-hidden="true" /></Button>
            </Dialog.Close>
          </header>
          <div className="emvi-mobile-menu-scroll flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4">
            <div className="grid grid-cols-2 gap-2.5">
              {PRIMARY_JOURNEYS.map(journey => {
                const Icon = journey.icon;
                return <Link key={journey.key} to={journey.path} onClick={close}
                  aria-current={active(journey.path) ? 'page' : undefined}
                  className="emvi-menu-journey flex min-h-[88px] min-w-0 flex-col justify-between gap-2 rounded-xl border border-border bg-background p-3 text-foreground hover:border-primary">
                  <Icon size={23} strokeWidth={JOURNEY_ICON_STROKE} className="text-primary" aria-hidden="true" />
                  <span className="break-words text-[15px] font-semibold leading-snug">{vi ? journey.vi : journey.en}</span>
                </Link>;
              })}
            </div>
            <section aria-label={vi ? 'Tài khoản' : 'Account'}>
              {!uiState.showAuth ? (
                <p className="text-sm text-muted-foreground" role="status">{vi ? 'Đang tải tài khoản…' : 'Loading account…'}</p>
              ) : uiState.isAuthenticated ? (
                <div className="grid grid-cols-2 gap-2">
                  <Button asChild className="min-h-12 px-2"><Link to="/dashboard" onClick={close}>{navigationLabel('Dashboard', language)}</Link></Button>
                  <Button type="button" variant="outline" className="min-h-12 px-2" onClick={async () => { close(); try { await authState.signOut(); } catch { window.location.assign('/'); } }}>{navigationLabel('Sign Out', language)}</Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Button asChild className="min-h-12"><Link to="/signin" onClick={close}>{navigationLabel('Sign In', language)}</Link></Button>
                  <Button asChild variant="outline" className="min-h-12"><Link to="/auth/signup" onClick={close}>{navigationLabel('Sign Up', language)}</Link></Button>
                </div>
              )}
            </section>
            <nav className="border-t border-border pt-3" aria-label={vi ? 'Các trang khác' : 'More pages'}>
              {menuItems.map(item => <Link key={item.key} to={item.path} onClick={close}
                aria-current={active(item.path) ? 'page' : undefined}
                className="emvi-menu-link flex min-h-12 items-center justify-between gap-3 rounded-lg px-3 text-sm font-medium hover:bg-muted">
                <span>{navigationLabel(item.label, language)}</span><ArrowUpRight size={16} className="shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>)}
            </nav>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
