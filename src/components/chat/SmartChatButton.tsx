import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useIsMobile } from '@/hooks/use-mobile';
import { useKeyboardVisible, useScrollDirection, MOBILE_LAYOUT, MobileOverlayManager } from '@/utils/mobileLayoutManager';
import { Sun } from 'lucide-react';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import lotus from '@/assets/sunshine-lotus.png.asset.json';

interface SmartChatButtonProps {
  onClick: () => void;
  isOpen: boolean;
  userPreferredSide?: 'left' | 'right' | 'auto';
}

export const SmartChatButton: React.FC<SmartChatButtonProps> = ({
  onClick,
  isOpen,
  userPreferredSide = 'auto'
}) => {
  const language = useLanguagePreference();
  const location = useLocation();
  const isMobile = useIsMobile();
  const isKeyboardVisible = useKeyboardVisible();
  const scrollDirection = useScrollDirection();
  
  const [position, setPosition] = useState<'bottom-left' | 'bottom-right'>('bottom-right');
  const [isAvoidingNav, setIsAvoidingNav] = useState(false);
  const [touchStartTime, setTouchStartTime] = useState(0);
  
  const buttonRef = useRef<HTMLButtonElement>(null);
  const avoidanceTimerRef = useRef<NodeJS.Timeout>();

  // Detect navigation interference zones
  const getNavigationInfo = useCallback(() => {
    const isJobsPage = location.pathname.startsWith('/jobs');
    const hasBottomNav = isMobile;
    const hasCenterFAB = !isJobsPage; // Post job FAB appears on non-jobs pages
    
    return {
      isJobsPage,
      hasBottomNav,
      hasCenterFAB,
      bottomNavHeight: isJobsPage ? 80 : 64, // Jobs page has taller nav
      centerFABPosition: '50%', // Center FAB is always centered
      navItemWidth: window.innerWidth / (isJobsPage ? 5 : 4), // Width per nav item
    };
  }, [location.pathname, isMobile]);

  // Smart positioning algorithm
  const calculateOptimalPosition = useCallback(() => {
    if (!isMobile) return 'bottom-right';
    
    const navInfo = getNavigationInfo();
    const screenWidth = window.innerWidth;
    const buttonSize = MOBILE_LAYOUT.TOUCH_TARGETS.COMFORTABLE_SIZE;
    const safeMargin = MOBILE_LAYOUT.SAFE_AREAS.SIDE_PADDING;
    
    // Calculate interference zones
    const rightNavZone = {
      left: screenWidth - navInfo.navItemWidth,
      right: screenWidth,
      bottom: 0,
      top: navInfo.bottomNavHeight + MOBILE_LAYOUT.SAFE_AREAS.BOTTOM_SAFE_AREA
    };
    
    const leftNavZone = {
      left: 0,
      right: navInfo.navItemWidth,
      bottom: 0,
      top: navInfo.bottomNavHeight + MOBILE_LAYOUT.SAFE_AREAS.BOTTOM_SAFE_AREA
    };
    
    const centerFABZone = navInfo.hasCenterFAB ? {
      left: screenWidth / 2 - 40,
      right: screenWidth / 2 + 40,
      bottom: navInfo.bottomNavHeight - 24,
      top: navInfo.bottomNavHeight + 24
    } : null;

    // User preference override
    if (userPreferredSide === 'left') return 'bottom-left';
    if (userPreferredSide === 'right') return 'bottom-right';
    
    // Auto-detect based on user handedness patterns
    const touches = JSON.parse(localStorage.getItem('chat-button-touches') || '[]');
    const recentTouches = touches.slice(-10); // Last 10 touches
    
    if (recentTouches.length >= 5) {
      const rightSideTouches = recentTouches.filter((touch: any) => touch.x > screenWidth / 2).length;
      const leftHandedPattern = rightSideTouches < recentTouches.length * 0.3; // Less than 30% right side touches
      
      if (leftHandedPattern) return 'bottom-left';
    }
    
    // Default positioning logic
    return 'bottom-right';
  }, [isMobile, getNavigationInfo, userPreferredSide]);

  // Update position when conditions change
  useEffect(() => {
    const newPosition = calculateOptimalPosition();
    setPosition(newPosition);
  }, [calculateOptimalPosition, location.pathname]);

  // Register with overlay manager
  useEffect(() => {
    const manager = MobileOverlayManager.getInstance();
    const overlayId = 'smart-chat-button';
    
    if (!isOpen) {
      manager.register(overlayId);
    } else {
      manager.unregister(overlayId);
    }

    return () => manager.unregister(overlayId);
  }, [isOpen]);

  // Navigation collision detection
  const handleNavCollisionAvoidance = useCallback((event: React.TouchEvent) => {
    if (!isMobile) return;
    
    const touch = event.touches[0];
    const navInfo = getNavigationInfo();
    const buttonRect = buttonRef.current?.getBoundingClientRect();
    
    if (!buttonRect) return;
    
    const touchX = touch.clientX;
    const touchY = touch.clientY;
    
    // Check if touch is near navigation area
    const nearBottomNav = touchY > window.innerHeight - navInfo.bottomNavHeight - 40;
    const nearNavButton = touchX < navInfo.navItemWidth || touchX > window.innerWidth - navInfo.navItemWidth;
    
    if (nearBottomNav && nearNavButton) {
      setIsAvoidingNav(true);
      
      // Clear any existing timer
      if (avoidanceTimerRef.current) {
        clearTimeout(avoidanceTimerRef.current);
      }
      
      // Reset avoidance after animation
      avoidanceTimerRef.current = setTimeout(() => {
        setIsAvoidingNav(false);
      }, 1000);
    }
  }, [isMobile, getNavigationInfo]);

  // Track touch patterns for handedness detection
  const handleTouchStart = useCallback((event: React.TouchEvent) => {
    setTouchStartTime(Date.now());
    handleNavCollisionAvoidance(event);
    
    // Record touch position for handedness analysis
    const touch = event.touches[0];
    const touches = JSON.parse(localStorage.getItem('chat-button-touches') || '[]');
    
    touches.push({
      x: touch.clientX,
      y: touch.clientY,
      timestamp: Date.now(),
      screenWidth: window.innerWidth
    });
    
    // Keep only last 20 touches
    const recentTouches = touches.slice(-20);
    localStorage.setItem('chat-button-touches', JSON.stringify(recentTouches));
  }, [handleNavCollisionAvoidance]);

  const handleClick = useCallback((event: React.MouseEvent | React.TouchEvent) => {
    event.preventDefault();
    event.stopPropagation();
    
    // Haptic feedback on supported devices
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }
    
    onClick();
  }, [onClick]);

  // Calculate dynamic positioning - now supports both mobile and desktop
  const getDynamicStyles = useCallback(() => {
    // Desktop positioning
    if (!isMobile) {
      return {
        bottom: '24px',
        right: '24px',
        zIndex: 10000
      };
    }
    
    // Mobile positioning (existing logic)
    const navInfo = getNavigationInfo();
    const baseBottom = navInfo.bottomNavHeight + MOBILE_LAYOUT.SAFE_AREAS.SIDE_PADDING;
    const keyboardOffset = isKeyboardVisible ? -navInfo.bottomNavHeight + 16 : 0;
    const avoidanceOffset = isAvoidingNav ? (position === 'bottom-right' ? -60 : 60) : 0;
    const scrollOffset = scrollDirection === 'down' ? 10 : 0;
    
    const bottom = baseBottom + keyboardOffset + scrollOffset;
    const horizontalPosition = position === 'bottom-right' 
      ? { right: MOBILE_LAYOUT.SAFE_AREAS.SIDE_PADDING + avoidanceOffset }
      : { left: MOBILE_LAYOUT.SAFE_AREAS.SIDE_PADDING - avoidanceOffset };
    
    return {
      bottom: `${Math.max(16, bottom)}px`,
      ...horizontalPosition,
      zIndex: MOBILE_LAYOUT.Z_INDEX.FAB_PRIMARY + 1 // Higher than other FABs
    };
  }, [isMobile, getNavigationInfo, isKeyboardVisible, isAvoidingNav, position, scrollDirection]);

  // Render on all devices - removed desktop hiding guard

  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ 
            scale: 1, 
            opacity: 1, 
            x: isAvoidingNav ? (position === 'bottom-right' ? -20 : 20) : 0,
            y: isAvoidingNav ? -10 : 0
          }}
          exit={{ scale: 0.6, opacity: 0 }}
          style={getDynamicStyles()}
          className="fixed sunshine-launcher-wrap"
        >
          {/* Soft golden aura (static when reduced motion is requested) */}
          <div aria-hidden="true" className="sunshine-aura absolute inset-0 rounded-full pointer-events-none" />

          <motion.button
            ref={buttonRef}
            whileHover={{ scale: 1.06, y: -2 }}
            whileTap={{ scale: 0.94 }}
            onClick={handleClick}
            onTouchStart={handleTouchStart}
            className="sunshine-launcher relative flex items-center justify-center rounded-full group touch-manipulation"
            style={{
              width: MOBILE_LAYOUT.TOUCH_TARGETS.COMFORTABLE_SIZE,
              height: MOBILE_LAYOUT.TOUCH_TARGETS.COMFORTABLE_SIZE,
            }}
            aria-label={language === "vi" ? "Trò chuyện với Little Sunshine - Trợ lý AI" : "Chat with Little Sunshine - AI Assistant"}
            aria-describedby="chat-button-description"
            role="button"
            tabIndex={0}
          >
            {['/', '/jobs', '/salons', '/post-job', '/sell-salon'].includes(location.pathname) ? <img className="h-full w-full rounded-full object-cover" src={lotus.url} alt="" /> : <Sun aria-hidden="true" size={26} strokeWidth={1.75} />}

            {/* Tooltip */}
            <div
              className={`absolute ${position === 'bottom-right' ? 'right-0' : 'left-0'} -top-12 rounded-lg bg-obsidian px-3 py-2 font-inter text-sm font-medium text-pearl whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 shadow-pearl pointer-events-none`}
            >
              {language === "vi" ? "Gặp Little Sunshine!" : "Meet Little Sunshine!"}
            </div>
          </motion.button>

          {/* Screen reader description */}
          <div id="chat-button-description" className="sr-only">
            Chat with Little Sunshine, your AI beauty assistant. Get help with beauty tips, salon recommendations, job searches, and more. Positioned for comfortable {position === 'bottom-right' ? 'right-handed' : 'left-handed'} use.
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
