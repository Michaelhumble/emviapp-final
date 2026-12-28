
/** PROTECTED: Do not modify without explicit approval. */
/**
 * 🧭 NAVBAR - CENTRALIZED AUTH STATE
 * 
 * CRITICAL: Uses ONLY centralized auth context
 * NO local auth state to prevent stale data
 * 
 * Features:
 * - Real-time auth state updates
 * - Immediate button state changes
 * - No local state conflicts
 *
 * Futuristic Pearl (approved 2026-12-28): presentation only. The four primary
 * entrances lead; every existing destination stays reachable under "More".
 */

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from '@/components/ui/Logo';
import LanguageToggle from './LanguageToggle';
import UniversalMobileMenu from './UniversalMobileMenu';
import AuthButtons from './navbar/AuthButtons';
import { useAuth } from '@/context/auth';
import { ChevronDown } from 'lucide-react';
import { NAV_ITEMS } from '@/config/nav.config';
import { PRIMARY_JOURNEYS, JOURNEY_ICON_STROKE, navigationLabel } from '@/config/primaryJourneys';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { cn } from '@/lib/utils';

const Navbar = () => {
  // 🔐 SINGLE SOURCE OF TRUTH: Use only centralized auth state
  // NO local state needed - AuthProvider handles all auth state management
  const { isSignedIn } = useAuth();
  const language = useLanguagePreference();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-card border-b border-border w-full max-w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full max-w-full">
        <div className="flex justify-between items-center h-16 gap-3">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link to="/" className="flex items-center rounded-lg">
              <Logo size="small" showText={true} />
            </Link>
          </div>

          {/* Desktop Navigation - four primary entrances, then everything else */}
          <div className="hidden lg:flex items-center gap-1">
            {PRIMARY_JOURNEYS.map(journey => (
              <Link
                key={journey.key}
                to={journey.path}
                aria-current={isActive(journey.path) ? 'page' : undefined}
                className={cn(
                  "inline-flex h-11 items-center rounded-lg px-3 font-inter text-sm font-medium transition-colors whitespace-nowrap",
                  isActive(journey.path)
                    ? "bg-soft-violet text-primary"
                    : "text-foreground hover:bg-muted"
                )}
              >
                {language === 'vi' ? journey.vi : journey.en}
              </Link>
            ))}

            <div className="relative group">
              <button
                type="button"
                aria-haspopup="true"
                className="inline-flex h-11 items-center gap-1 rounded-lg px-3 font-inter text-sm font-medium text-ink-secondary hover:bg-muted hover:text-foreground transition-colors"
              >
                {navigationLabel("More", language)}
                <ChevronDown className="w-4 h-4" strokeWidth={JOURNEY_ICON_STROKE} aria-hidden="true" />
              </button>
              <div className="absolute top-full right-0 pt-2 w-56 opacity-0 invisible group-hover:opacity-100 group-hover:visible group-focus-within:opacity-100 group-focus-within:visible transition-all duration-200 z-50">
                <div className="rounded-xl border border-border bg-popover p-2 shadow-pearl-lift">
                  {NAV_ITEMS.filter(i => i.location === 'top').map(item => (
                    <Link
                      key={item.key}
                      to={item.path}
                      className="flex min-h-[40px] items-center rounded-lg px-3 font-inter text-sm text-foreground hover:bg-muted"
                    >
                      {navigationLabel(item.label, language)}
                    </Link>
                  ))}
                  <Link
                    to="/press"
                    className="flex min-h-[40px] items-center rounded-lg px-3 font-inter text-sm text-foreground hover:bg-muted"
                  >
                    {navigationLabel("Press", language)}
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right side items */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Toggle */}
            <LanguageToggle />
            
            {/* Dashboard Link for Signed In Users */}
            {isSignedIn && (
              <div className="hidden lg:flex">
                <Link 
                  to="/dashboard" 
                  className="inline-flex h-11 items-center rounded-lg px-3 font-inter text-sm font-medium text-ink-secondary hover:bg-muted hover:text-foreground transition-colors"
                >
                  {navigationLabel("Dashboard", language)}
                </Link>
              </div>
            )}

            {/* Auth Buttons */}
            <div className="hidden lg:flex items-center">
              <AuthButtons />
            </div>

            {/* Mobile Menu */}
            <UniversalMobileMenu />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
