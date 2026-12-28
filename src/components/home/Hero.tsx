
import React, { useState, useEffect } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useLanguagePreference } from "@/hooks/useLanguagePreference";
import { heroImages, lazyHeroImages } from "./hero/heroData";
import HeroCarousel from "./hero/HeroCarousel";
import HeroContent, { HeroSecondary } from "./hero/HeroContent";
import PrimaryJourneys from "./hero/PrimaryJourneys";

const Hero = () => {
  const isMobile = useIsMobile();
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
    <section className="pearl-atmosphere relative w-full max-w-full overflow-hidden">
      <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-6 sm:px-6 sm:pt-10 lg:px-8 lg:pb-12 lg:pt-12">
        <div className="grid items-center gap-5 sm:gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-x-12 lg:gap-y-8">
          <div className="order-1">
            <HeroContent language={language} />
          </div>

          {/* On phones the four entrances come before the photograph */}
          <div className="order-2 lg:order-3 lg:col-span-2">
            <PrimaryJourneys language={language} />
          </div>

          <div className="order-3 lg:order-2">
            <HeroCarousel
              images={allImages}
              activeIndex={currentImageIndex}
              setActiveIndex={handleDotClick}
              isMobile={isMobile}
            />
          </div>
          <div className="order-4 lg:col-span-2">
            <HeroSecondary language={language} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
