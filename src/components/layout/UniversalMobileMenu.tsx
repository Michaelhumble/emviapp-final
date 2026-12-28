import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { X, Menu, Home, Briefcase, Users, MessageSquare, User, Building2, Info, Phone, Sparkles, Scissors, BookOpen } from 'lucide-react';
import { useAuth } from '@/context/auth';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from '@/components/ui/Logo';
import { getAuthUIState } from './navbar/AuthButtons';
import { NAV_ITEMS } from '@/config/nav.config';
import { MOBILE_LAYOUT } from '@/utils/mobileLayoutManager';
import { PRIMARY_JOURNEYS, JOURNEY_ICON_STROKE, navigationLabel } from '@/config/primaryJourneys';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';

const UniversalMobileMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const authState = useAuth();
  const { user, signOut, userProfile, userRole } = authState;
  const overlayRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  
  const uiState = getAuthUIState(authState);
  const language = useLanguagePreference();

  // Force close menu on any route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Handle ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  // Prevent body scroll when menu is open - simplified approach
  useEffect(() => {
    if (isOpen) {
      const scrollY = window.scrollY;
      document.body.style.cssText = `
        position: fixed;
        top: -${scrollY}px;
        left: 0;
        right: 0;
        overflow: hidden;
        height: 100vh;
      `;
      return () => {
        document.body.style.cssText = '';
        // Only restore meaningful scroll positions
        if (scrollY > 50) {
          window.scrollTo(0, scrollY);
        }
      };
    }
  }, [isOpen]);

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleAuthAction = async (action: string) => {
    setIsOpen(false);
    if (action === 'signOut') {
      try {
        await signOut();
      } catch (error) {
        console.error('Sign out error:', error);
        window.location.href = '/';
      }
    } else {
      navigate(`/auth/${action}`);
    }
  };

  const menuItems = NAV_ITEMS.filter(i => i.location === 'top' || i.location === 'drawer')
    .filter(i => uiState.isAuthenticated ? true : !(i.roles && i.roles.length));

  return (
    <>
      {/* Hamburger Button */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden min-w-[44px] min-h-[44px] touch-manipulation text-foreground hover:bg-muted hover:text-foreground"
        onClick={() => setIsOpen(true)}
        aria-label={language === "vi" ? (isOpen ? "Đóng trình đơn" : "Mở trình đơn") : (isOpen ? "Close menu" : "Open menu")}
      >
        <Menu className="h-5 w-5" strokeWidth={JOURNEY_ICON_STROKE} />
      </Button>

      {/* Menu Overlay & Panel — rendered at page level so it sits above the bottom navigation and chat launcher */}
      {createPortal(
      <AnimatePresence mode="wait">
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              ref={overlayRef}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 bg-obsidian/60"
              style={{ 
                zIndex: MOBILE_LAYOUT.Z_INDEX.MOBILE_MENU_BACKDROP,
                touchAction: 'none'
              }}
              onClick={handleClose}
              onTouchEnd={handleClose}
            />

            {/* Menu Panel */}
            <motion.div
              ref={menuRef}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ 
                type: 'tween',
                duration: 0.25,
                ease: 'easeOut'
              }}
              className="fixed top-0 right-0 h-full w-80 max-w-[88vw] bg-card shadow-2xl flex flex-col"
              data-emvi-mobile-menu
              role="dialog"
              aria-modal="true"
              aria-label={language === 'vi' ? 'Trình đơn' : 'Menu'}
              style={{ 
                zIndex: MOBILE_LAYOUT.Z_INDEX.MOBILE_MENU_PANEL,
                height: '100dvh',
                touchAction: 'manipulation'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-border bg-background">
                <div className="flex items-center space-x-3">
                  <Logo size="small" showText={true} />
                  {uiState.isAuthenticated && userProfile && (
                    <div className="flex items-center space-x-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage 
                          src={userProfile?.avatar_url || undefined} 
                          alt={userProfile?.full_name || userProfile?.salon_name || 'Profile'} 
                        />
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                          {(userProfile?.full_name || userProfile?.salon_name || 'U').charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-xs font-medium text-foreground truncate max-w-24">
                          {userProfile?.full_name || userProfile?.salon_name || 'User'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleClose}
                  className="min-w-[44px] min-h-[44px] text-foreground hover:bg-muted hover:text-foreground"
                  aria-label={language === 'vi' ? 'Đóng trình đơn' : 'Close menu'}
                >
                  <X className="h-5 w-5" strokeWidth={JOURNEY_ICON_STROKE} />
                </Button>
              </div>

              {/* Four primary entrances (same existing destinations) */}
              <div className="p-4 grid grid-cols-2 gap-2">
                {PRIMARY_JOURNEYS.map((journey) => {
                  const Icon = journey.icon;
                  return (
                    <Link
                      key={journey.key}
                      to={journey.path}
                      onClick={handleClose}
                      className="flex min-h-[76px] flex-col justify-between gap-2 rounded-xl border border-border bg-background p-3 text-foreground transition-colors hover:border-ultraviolet/60 touch-manipulation"
                    >
                      <Icon size={22} strokeWidth={JOURNEY_ICON_STROKE} className="text-primary" aria-hidden="true" />
                      <span className="font-inter text-sm font-semibold leading-tight">
                        {language === 'vi' ? journey.vi : journey.en}
                      </span>
                    </Link>
                  );
                })}
              </div>

              {/* Auth Section */}
              <div className="px-4 pb-4">
                {!uiState.showAuth ? (
                  <div className="space-y-2">
                    <div className="w-full h-11 bg-muted animate-pulse rounded-md" />
                    <div className="w-full h-11 bg-muted animate-pulse rounded-md" />
                  </div>
                ) : uiState.isAuthenticated ? (
                  <div className="space-y-2">
                    <Link 
                      to="/dashboard" 
                      onClick={handleClose}
                      className="flex min-h-[44px] w-full items-center justify-center text-sm text-primary hover:text-primary-hover font-medium px-4 rounded-lg hover:bg-soft-violet transition-colors"
                    >
                      {navigationLabel("View Dashboard →", language)}
                    </Link>
                    <Button
                      onClick={() => handleAuthAction('signOut')}
                      variant="outline"
                      className="w-full min-h-[44px] border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      {navigationLabel("Sign Out", language)}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Button
                      onClick={() => handleAuthAction('signin')}
                      className="w-full min-h-[44px]"
                    >
                      {navigationLabel("Sign In", language)}
                    </Button>
                    <Button
                      onClick={() => handleAuthAction('signup')}
                      variant="outline"
                      className="w-full min-h-[44px] border-input bg-card text-foreground hover:bg-muted hover:text-foreground"
                    >
                      {navigationLabel("Sign Up", language)}
                    </Button>
                  </div>
                )}
              </div>

              {/* Navigation Items */}
              <div className="flex-1 overflow-y-auto border-t border-border">
                <nav className="p-4">
                  <div className="space-y-1">
                    {menuItems.map((item) => (
                      <Link
                        key={item.key}
                        to={item.path}
                        onClick={handleClose}
                        className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors duration-200 text-foreground min-h-[44px] touch-manipulation"
                      >
                        <span className="font-medium">{navigationLabel(item.label, language)}</span>
                      </Link>
                    ))}
                  </div>
                </nav>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>,
      document.body
      )}
    </>
  );
};

export default UniversalMobileMenu;