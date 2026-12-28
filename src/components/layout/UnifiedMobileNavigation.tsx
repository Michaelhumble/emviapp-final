/** PROTECTED: Do not modify without explicit approval. */
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Home, Search, Briefcase, Store, User, Scissors, Crown, PlusCircle } from 'lucide-react';
import { navigationLabel } from '@/config/primaryJourneys';
import { getLanguagePreference } from '@/utils/languagePreference';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/context/auth';

const UnifiedMobileNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const { userRole, loading } = useAuth();
  const [language, setLanguage] = useState(getLanguagePreference());
  const isMobile = useIsMobile();
  const t = (label: string) => navigationLabel(label, language);

  // Update language when it changes
  useEffect(() => {
    const handleLanguageChange = () => {
      setLanguage(getLanguagePreference());
    };

    window.addEventListener('languageChanged', handleLanguageChange);
    return () => window.removeEventListener('languageChanged', handleLanguageChange);
  }, []);

  // Don't render while auth is loading or on desktop
  if (loading || !isMobile) {
    return null;
  }

  const premium = ['/', '/jobs', '/salons', '/post-job', '/sell-salon'].includes(location.pathname);

  // Tab activation logic
  const isActive = (path: string) => 
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  if (premium) return <nav aria-label={language === 'vi' ? 'Điều hướng chính' : 'Primary'} className="premium-mobile-nav fixed bottom-0 left-0 right-0 z-50 border-t border-border md:hidden" style={{ paddingBottom: 'calc(8px + env(safe-area-inset-bottom))' }}>
    {[{ path: '/', icon: Home, label: t('Home') }, { path: '/jobs', icon: Briefcase, label: t('Jobs') }, { path: '/salons', icon: Store, label: t('Salons') }].map(tab => <button key={tab.path} onClick={() => navigate(tab.path)} aria-current={isActive(tab.path) ? 'page' : undefined}><tab.icon aria-hidden="true" strokeWidth={1.75} />{tab.label}</button>)}
    <button data-sunshine onClick={() => document.querySelector<HTMLButtonElement>('.sunshine-launcher')?.click()}><span aria-hidden="true" className="grid h-6 w-6 text-base place-items-center rounded-full sunshine-mark">☀️</span>Sunshine</button>
    <button onClick={() => navigate('/dashboard')}><User aria-hidden="true" strokeWidth={1.75} />{language === 'vi' ? 'Tài khoản' : 'Account'}</button>
  </nav>;

  // Determine which navigation variant to show based on current route
  const isJobsPage = location.pathname.startsWith('/jobs');
  
  // Define navigation tabs based on current page context
  const getNavigationTabs = () => {
    if (isJobsPage) {
      // Jobs page specific navigation with enhanced styling
      return [
        { 
          path: "/", 
          icon: Home, 
          label: t("Home"),
          isCenter: false
        },
        { 
          path: "/search", 
          icon: Search, 
          label: t("Search"),
          isCenter: false
        },
        { 
          path: "/jobs", 
          icon: Briefcase, 
          label: t("Jobs"),
          isCenter: true,
          hasSpecialBadge: true
        },
        { 
          path: "/salons", 
          icon: Store, 
          label: t("Salons"),
          isCenter: false
        },
        { 
          path: userRole === 'customer' ? "/pages/customer/profile" : "/contact", 
          icon: User, 
          label: userRole === 'customer' ? t("Profile") : t("Contact"),
          isCenter: false
        }
      ];
    } else {
      // Standard navigation for all other pages
      return [
        { path: '/', icon: Home, label: t('Home') },
        { path: '/jobs', icon: Briefcase, label: t('Jobs') },
        { path: '/salons', icon: Store, label: t('Salons') },
        { path: '/artists', icon: Scissors, label: t('Artists') },
      ];
    }
  };

  const navTabs = getNavigationTabs();

  return (
    <nav 
      aria-label={language === "vi" ? "Điều hướng chính" : "Primary"}
      className={`${location.pathname === "/" ? "pearl-home-bottom-nav " : ""}fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border shadow-[0_-8px_24px_-16px_hsl(var(--obsidian)/0.25)] md:hidden w-full max-w-full`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      {/* Premium gradient overlay for jobs page */}
      {isJobsPage && (
        <div className="absolute inset-0 bg-gradient-to-t from-soft-violet/40 to-transparent pointer-events-none" />
      )}

      <div className={cn(
        "relative flex items-center justify-around px-2",
        isJobsPage ? "h-20" : "h-16"
      )}>
        {navTabs.map((tab, index) => {
          const IconComponent = tab.icon;
          const active = isActive(tab.path);
          
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full relative transition-colors duration-200",
                // Ensure minimum 44x44px touch target
                "min-w-[44px] min-h-[44px] touch-manipulation",
                !isJobsPage && index === 1 && "mr-12"
              )}
              aria-current={active ? "page" : undefined}
            >
              {/* Jobs page center item special treatment */}
              {isJobsPage && tab.isCenter ? (
                <div className="relative">
                  {/* Premium center button background */}
                  <div className={cn(
                    "absolute inset-0 rounded-full transition-all duration-300",
                    active 
                      ? "bg-primary shadow-pearl-lift" 
                      : "bg-primary/90 shadow-pearl"
                  )} />
                  
                  {/* Icon container - minimum 44x44px */}
                  <div className="relative w-12 h-12 flex items-center justify-center min-w-[44px] min-h-[44px]">
                    <IconComponent 
                      strokeWidth={1.75} 
                      size={24} 
                      className="text-primary-foreground"
                    />
                    
                    {/* Special badge for jobs */}
                    {tab.hasSpecialBadge && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-soft-gold border border-card rounded-full flex items-center justify-center">
                        <Crown className="h-3 w-3 text-warning" strokeWidth={1.75} />
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Regular items with 44x44px minimum touch target */
                <div className="flex flex-col items-center min-w-[44px]">
                  <div className={cn(
                    "px-4 py-1 rounded-full transition-colors duration-200 flex items-center justify-center",
                    active ? "bg-soft-violet" : ""
                  )}>
                    <IconComponent
                      strokeWidth={1.75} 
                      size={24} 
                      className={cn(
                        "transition-colors duration-200",
                        active 
                          ? "text-primary" 
                          : "text-ink-secondary"
                      )}
                    />
                  </div>
                </div>
              )}
              
              {/* Label */}
              <span 
                className={cn(
                  "font-inter text-xs font-medium transition-colors duration-200 mt-1",
                  (isJobsPage && tab.isCenter) || active
                    ? "text-primary font-semibold" 
                    : "text-ink-secondary"
                )}
              >
                {tab.label}
              </span>
            </button>
          );
        })}

        {/* Floating Post Job button for non-jobs pages */}
        {!isJobsPage && (
          <button 
            onClick={() => navigate('/post-job')}
            className="absolute bg-primary hover:bg-primary-hover text-primary-foreground rounded-full p-3 ring-4 ring-card shadow-pearl-lift transition-colors duration-200 min-w-[44px] min-h-[44px] touch-manipulation"
            style={{ 
              top: 'max(-24px, calc(-1.5rem + env(safe-area-inset-top)))',
              left: 'calc((100% - 72px) / 2)',
              transform: 'translateX(-50%)'
            }}
            aria-label={t("Post a job")}
          >
            <PlusCircle className="h-6 w-6" strokeWidth={1.75} />
          </button>
        )}
      </div>
    </nav>
  );
};

export default UnifiedMobileNavigation;