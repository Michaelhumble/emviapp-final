
import React, { useState, useEffect } from "react";
import { useLanguagePreference } from "@/hooks/useLanguagePreference";
import { heroImages, lazyHeroImages } from "./hero/heroData";
import PremiumRibbon from "./hero/PremiumRibbon";
import HeroContent from "./hero/HeroContent";
import PrimaryJourneys from "./hero/PrimaryJourneys";

const Hero = () => {
  const language = useLanguagePreference();
  const [requested, setRequested] = useState(0);
  const [loaded, setLoaded] = useState<string[]>([]);
  const [failed, setFailed] = useState<string[]>([]);
  const allImages = [...heroImages, ...lazyHeroImages].filter(image => !failed.includes(image.url));
  const count = allImages.length;
  const currentImageIndex = requested < count ? requested : 0;
  const target = allImages[currentImageIndex]?.url;
  const [shown, setShown] = useState('');
  useEffect(() => {
    if (target && loaded.includes(target)) setShown(target);
  }, [target, loaded]);
  useEffect(() => {
    if (count < 2 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(() => setRequested((currentImageIndex + 1) % count), 7000);
    return () => clearTimeout(timer);
  }, [currentImageIndex, count]);
  const handleDotClick = setRequested;

  return (
    <>
      <section className="premium-hero">
        {count > 0 && <div className="premium-hero-photo">
          {allImages.map((image, index) => {
            const active = image.url === shown;
            if (!active && index !== currentImageIndex && index !== (currentImageIndex + 1) % count) return null;
            return <img key={image.url} src={image.url} alt={image.alt} aria-hidden={!active}
              className={active ? 'active' : ''} decoding="async" width={1920} height={1280}
              onLoad={() => setLoaded(prev => prev.includes(image.url) ? prev : [...prev, image.url])}
              onError={() => setFailed(prev => [...prev, image.url])} />;
          })}
        </div>}
        <div className="premium-hero-content"><HeroContent language={language} /></div>
        <div className="premium-photo-controls" aria-label={language === 'vi' ? 'Chọn ảnh' : 'Photo selection'}>{allImages.map((image, index) => ({ image, index })).filter(({ index }) => index >= Math.max(0, Math.min(currentImageIndex - 2, allImages.length - 5)) && index < Math.max(0, Math.min(currentImageIndex - 2, allImages.length - 5)) + 5).map(({ image, index }) => <button key={`${image.url}-control-${index}`} onClick={() => handleDotClick(index)} aria-label={`View slide ${index + 1}`} aria-current={index === currentImageIndex ? 'true' : undefined}><span /></button>)}</div>
        <PremiumRibbon />
      </section>
      <div className="premium-service-wrap"><PrimaryJourneys language={language} /></div>
    </>
  );
};

export default Hero;
