import React, { useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '@/context/auth';
import { PRIMARY_JOURNEYS, JOURNEY_ICON_STROKE, navigationLabel } from '@/config/primaryJourneys';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { getAuthUIState } from './navbar/AuthButtons';
import { NAV_ITEMS } from '@/config/nav.config';

export default function UniversalMobileMenu() {
  const [open, setOpen] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const location = useLocation();
  const auth = useAuth();
  const { signOut } = auth;
  const { isAuthenticated, showAuth } = getAuthUIState(auth);
  const redirect = encodeURIComponent(location.pathname + location.search);
  const language = useLanguagePreference();
  const vi = language === 'vi';
  const close = () => setOpen(false);
  useEffect(close, [location.key]);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const sync = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener('change', sync);
    return () => desktop.removeEventListener('change', sync);
  }, []);
  const row = 'flex min-h-12 items-center gap-3 rounded-xl px-3 py-3 font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary';
  return <Dialog.Root open={open} onOpenChange={setOpen}>
    <Dialog.Trigger className="grid h-11 w-11 place-items-center rounded-lg lg:hidden" aria-label={vi ? 'Mở trình đơn' : 'Open menu'}>
      <Menu aria-hidden size={22} />
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-[2147483645] bg-foreground/40 backdrop-blur-sm motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0" />
      <Dialog.Content data-emvi-mobile-menu="" aria-describedby={undefined}
        className="fixed top-0 right-0 h-screen supports-[height:100dvh]:h-[100dvh] z-[2147483646] w-[88vw] max-w-sm overflow-y-auto overscroll-contain bg-card px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))] text-foreground shadow-xl motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:slide-in-from-right motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:slide-out-to-right duration-200"
        onTouchStart={e => { const p = e.touches[0]; start.current = e.touches.length === 1 ? { x: p.clientX, y: p.clientY } : null; }}
        onTouchCancel={() => { start.current = null; }}
        onTouchEnd={e => {
          const p = e.changedTouches[0], initial = start.current;
          start.current = null;
          if (initial && p.clientX - initial.x > Math.max(72, Math.abs(p.clientY - initial.y) * 2)) close();
        }}>
        <div className="mb-5 flex items-center justify-between">
          <Dialog.Title className="text-lg font-semibold">EmviApp</Dialog.Title>
          <Dialog.Close className="grid h-11 w-11 place-items-center rounded-full bg-muted" aria-label={vi ? 'Đóng trình đơn' : 'Close menu'}><X aria-hidden size={20} /></Dialog.Close>
        </div>
        <Link to="/" onClick={close} className={row}>{navigationLabel('Home', language)}</Link>
        {PRIMARY_JOURNEYS.map(item => <Link key={item.key} to={item.path} onClick={close}
          className={row} aria-current={location.pathname === item.path ? 'page' : undefined}>
          <item.icon aria-hidden className="text-primary" size={20} strokeWidth={JOURNEY_ICON_STROKE} />{vi ? item.vi : item.en}
        </Link>)}
        <div className="mt-3 border-t border-border pt-3">
          {showAuth && (isAuthenticated ? <>
            <Link to="/dashboard" className={row} onClick={close}>{vi ? 'Tài khoản' : 'My account'}</Link>
            <button type="button" className={row} onClick={() => { close(); void signOut(); }}>{navigationLabel('Sign Out', language)}</button>
          </> : <>
            <Link to={'/signin?redirect=' + redirect} className={`${row} justify-center bg-primary text-primary-foreground hover:bg-primary/90`} onClick={close}>{navigationLabel('Sign In', language)}</Link>
            <Link to={'/auth/signup?redirect=' + redirect} className={row} onClick={close}>{navigationLabel('Sign Up', language)}</Link>
          </>)}
        </div>
        <div className="mt-4 border-t border-border pt-3">
          {NAV_ITEMS.filter(item => ['artists', 'blog', 'about', 'contact'].includes(item.key)).map(item =>
            <Link key={item.key} to={item.path} onClick={close} className={row}>
              {navigationLabel(item.label, language)}
            </Link>
          )}
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
