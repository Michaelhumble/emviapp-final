
import React, { useState, useEffect, useRef } from "react";
import { useLanguagePreference } from "@/hooks/useLanguagePreference";
import { heroImages, lazyHeroImages } from "./hero/heroData";
import PremiumRibbon from "./hero/PremiumRibbon";
import HeroContent from "./hero/HeroContent";
import PrimaryJourneys from "./hero/PrimaryJourneys";

const Hero = () => {
  const language = useLanguagePreference();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [allImages, setAllImages] = useState(heroImages); // Start with just 1 image

  // Load additional images after 2 seconds for performance
  useEffect(() => {
    const timer = setTimeout(() => {
      setAllImages([...heroImages, ...lazyHeroImages]);
    }, 2000);
    
    return () => clearTimeout(timer);
  }, []);

  const sectionRef = useRef<HTMLElement>(null);
  const [canRotate, setCanRotate] = useState(false);

  // Avoid rotation and speculative network requests when offscreen, backgrounded,
  // reduced motion is preferred, or mobile data saving is enabled.
  useEffect(() => {
    let inView = false;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;
    const sync = () => setCanRotate(inView && !document.hidden && !motion.matches && !connection?.saveData);
    const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    }, { threshold: 0.1 }) : null;
    if (observer && sectionRef.current) observer.observe(sectionRef.current);
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    connection?.addEventListener('change', sync);
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', sync);
      motion.removeEventListener('change', sync);
      connection?.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    if (!canRotate || allImages.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentImageIndex(prevIndex => (prevIndex + 1) % allImages.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [allImages.length, canRotate]);

  const handleDotClick = (index: number) => setCurrentImageIndex(index);

  return (
    <>
      <section ref={sectionRef} className="premium-hero">
        <div className="premium-hero-photo" aria-label={allImages[currentImageIndex].alt}>
          {allImages.map((image, index) => ({ image, index })).filter(({ index }) => index === currentImageIndex || (canRotate && (index === (currentImageIndex + 1) % allImages.length || (currentImageIndex > 0 && index === (currentImageIndex - 1 + allImages.length) % allImages.length)))).map(({ image, index }) => <img key={`${image.url}-${index}`} src={image.url} alt={image.alt} aria-hidden={index !== currentImageIndex} className={index === currentImageIndex ? 'active' : ''} loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === currentImageIndex ? 'high' : 'low'} decoding="async" width={1920} height={1280} />)}
        </div>
        <div className="premium-hero-content"><HeroContent language={language} /></div>
        <div className="premium-photo-controls" aria-label={language === 'vi' ? 'Chọn ảnh' : 'Photo selection'}>{allImages.map((image, index) => ({ image, index })).filter(({ index }) => index >= Math.max(0, Math.min(currentImageIndex - 2, allImages.length - 5)) && index < Math.max(0, Math.min(currentImageIndex - 2, allImages.length - 5)) + 5).map(({ image, index }) => <button key={`${image.url}-control-${index}`} onClick={() => handleDotClick(index)} aria-label={`View slide ${index + 1}`} aria-current={index === currentImageIndex ? 'true' : undefined}><span /></button>)}</div>
        <PremiumRibbon />
      </section>
      <div className="premium-service-wrap"><PrimaryJourneys language={language} /></div>
    </>
  );
};

export default Hero;
