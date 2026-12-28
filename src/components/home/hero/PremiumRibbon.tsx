import React, { useId } from 'react';

/** Lightweight decorative artwork; colors come from the scoped premium tokens. */
export default function PremiumRibbon() {
  const id = useId().replace(/:/g, '');
  return <svg className="premium-ribbons" viewBox="0 0 1440 240" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id={`${id}-violet`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="hsl(var(--premium-lavender))"/><stop offset=".35" stopColor="hsl(var(--premium-cosmic))"/><stop offset=".65" stopColor="hsl(var(--premium-lavender))"/><stop offset="1" stopColor="hsl(var(--premium-purple))"/></linearGradient>
      <linearGradient id={`${id}-gold`}><stop stopColor="hsl(var(--soft-gold))"/><stop offset=".4" stopColor="hsl(var(--premium-gold))"/><stop offset=".75" stopColor="hsl(var(--card))"/><stop offset="1" stopColor="hsl(var(--premium-gold))"/></linearGradient>
      <linearGradient id={`${id}-pearl`}><stop stopColor="hsl(var(--card))"/><stop offset=".5" stopColor="hsl(var(--premium-pearl))"/><stop offset="1" stopColor="hsl(var(--card))"/></linearGradient>
    </defs>
    <path d="M-60 70C290 285 460-20 780 124S1190 160 1490 10L1490 130C1210 293 1060 268 750 185S330 303-60 165Z" fill={`url(#${id}-violet)`}/>
    <path d="M-30 117C300 300 490 19 760 146S1170 251 1470 58L1470 90C1140 269 1000 256 755 173S300 319-30 145Z" fill={`url(#${id}-gold)`}/>
    <path d="M-30 89C290 275 435 15 765 133S1190 210 1480 35L1480 56C1170 237 1040 216 752 151S275 302-30 111Z" fill={`url(#${id}-pearl)`}/>
  </svg>;
}
