/**
 * Service Worker Authentication Handler
 * Disables service worker on auth pages and clears caches
 */

export function isAuthPage(): boolean {
  if (typeof window === 'undefined') return false;
  return /^\/(auth|signin|signup|forgot-password|reset-password)(\/|$)/.test(window.location.pathname);
}

export function disableServiceWorkerOnAuth(): void {
  if (typeof window === 'undefined') return;
  
  const isAuth = isAuthPage();
  console.log(`[SW] disabledOnAuth=${isAuth}`);
  
  if (isAuth) {
    // Unregister service worker on auth pages
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.filter(r => r.scope === window.location.origin + "/" && [r.active, r.installing, r.waiting].some(worker => worker?.scriptURL === window.location.origin + "/sw.js")).forEach((registration) => {
          registration.unregister();
          console.log('[SW] Unregistered service worker on auth page');
        });
      });
      
      // Clear only EmviApp caches
      if ('caches' in window) {
        caches.keys().then((cacheNames) => {
          Promise.all(
            cacheNames.filter(name => /^emviapp-(?:(?:static|images|api)-)?v/.test(name)).map((cacheName) => {
              console.log('[SW] Clearing cache:', cacheName);
              return caches.delete(cacheName);
            })
          );
        });
      }
    }
  } else {
    // Register service worker on non-auth pages
    if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
      navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .then((registration) => {
          console.log('[SW] Registered successfully:', registration);
        })
        .catch((error) => {
          console.error('[SW] Registration failed:', error);
        });
    }
  }
}

// Auto-run on page load
if (typeof window !== 'undefined') {
  disableServiceWorkerOnAuth();
}
