
import React, { useState, useEffect } from "react";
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

  // Rotate photographs every 7 seconds, unless the visitor prefers reduced motion
  useEffect(() => {
    if (allImages.length <= 1) return; // Don't rotate if only 1 image
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => 
        prevIndex === allImages.length - 1 ? 0 : prevIndex + 1
      );
    }, 7000);
    
    return () => clearInterval(interval);
  }, [allImages.length]);

  const handleDotClick = (index: number) => {
    setCurrentImageIndex(index);
  };

  // Preload next images only after carousel is loaded
  useEffect(() => {
    if (allImages.length <= 1) return;
    
    const timer = setTimeout(() => {
      const nextIndex = (currentImageIndex + 1) % allImages.length;
      const img = new Image();
      img.src = allImages[nextIndex].url;
    }, 3000);
    
    return () => clearTimeout(timer);
  }, [currentImageIndex, allImages]);

  return (
    <>
      <section className="premium-hero">
        <div className="premium-hero-photo" aria-label={allImages[currentImageIndex].alt}>
          {allImages.map((image, index) => ({ image, index })).filter(({ index }) => index === currentImageIndex || index === (currentImageIndex + 1) % allImages.length || index === (currentImageIndex - 1 + allImages.length) % allImages.length).map(({ image, index }) => <img key={`${image.url}-${index}`} src={image.url} alt={image.alt} aria-hidden={index !== currentImageIndex} className={index === currentImageIndex ? 'active' : ''} loading={index === 0 ? 'eager' : 'lazy'} fetchPriority={index === currentImageIndex ? 'high' : 'low'} decoding="async" width={1920} height={1280} />)}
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
