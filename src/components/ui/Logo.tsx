import React, { useState } from 'react';
import { cn } from '@/lib/utils';
interface LogoProps {
  className?: string;
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
}
const LOGO_URL = 'https://wwhqbjrhbajpabfdwnip.supabase.co/storage/v1/object/public/emvilogo/emvi-logo-transparent.png';
const FALLBACK_URL = '/emvi-logo-master.png';

export default function Logo({ className = '', size = 'medium', showText = false }: LogoProps) {
  const [source, setSource] = useState(LOGO_URL);
  const [failed, setFailed] = useState(false);
  const sizes = { small: 'h-10 w-10', medium: 'h-16 w-16', large: 'h-20 w-20' };
  return <div className={cn('flex min-w-0 items-center', className)}>
    <span className={cn('relative grid shrink-0 place-items-center', sizes[size])}>
      {!failed ? <img src={source} alt={showText ? '' : 'EmviApp'} decoding="async"
        className="h-full w-full object-contain"
        onError={() => { if (source === LOGO_URL) setSource(FALLBACK_URL); else setFailed(true); }} />
      : <span className="font-bold text-primary" aria-hidden="true">M</span>}
    </span>
    {showText && <span className={cn('ml-1.5 whitespace-nowrap font-bold tracking-tight text-foreground', size === 'small' ? 'text-lg' : size === 'medium' ? 'text-2xl' : 'text-3xl')}>
      <span className="text-[#FF7743]">Emvi</span><span className="text-foreground">.App</span>
    </span>}
    {!showText && failed && <span className="sr-only">EmviApp</span>}
  </div>;
}
