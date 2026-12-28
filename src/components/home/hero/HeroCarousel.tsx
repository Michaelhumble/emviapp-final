import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface HeroImage {
  url: string;
  alt: string;
  industry?: string;
  subtitle?: string;
  cta?: {
    text: string;
    link: string;
  };
}

interface HeroCarouselProps {
  images: HeroImage[];
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  isMobile?: boolean;
}

const MAX_DOTS = 5;

/** Existing EmviApp photography, shown inside a framed panel instead of a full-bleed dark backdrop. */
const HeroCarousel = ({ images, activeIndex, setActiveIndex }: HeroCarouselProps) => {
  const reduceMotion = useReducedMotion();

  // Show a small window of indicators with the current one centred
  const getVisibleDots = () => {
    if (images.length <= MAX_DOTS) return images.map((_, i) => i);
    const half = Math.floor(MAX_DOTS / 2);
    const start = Math.min(Math.max(0, activeIndex - half), images.length - MAX_DOTS);
    return Array.from({ length: MAX_DOTS }, (_, i) => i + start);
  };

  const activeImage = images[activeIndex];

  return (
    <div className="w-full">
      <div className="pearl-frame">
        <div className="pearl-frame__inner aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/5] lg:max-h-[600px] w-full">
          {images.map((image, index) => (
            <motion.div
              key={index}
              className="absolute inset-0"
              initial={false}
              animate={{ opacity: index === activeIndex ? 1 : 0 }}
              transition={{ duration: reduceMotion ? 0 : 1.2, ease: [0.25, 0.46, 0.45, 0.94] }}
              style={{ zIndex: index === activeIndex ? 2 : 1 }}
              aria-hidden={index === activeIndex ? undefined : true}
            >
              <img
                src={`${image.url}?quality=85&w=1600&h=900`}
                alt={image.alt}
                className="absolute inset-0 h-full w-full object-cover"
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
                fetchPriority={index === 0 ? "high" : "low"}
                width={1600}
                height={900}
              />
            </motion.div>
          ))}

          {/* Industry label for the current photograph */}
          {activeImage?.industry && (
            <span className="absolute bottom-4 left-4 z-10 inline-flex items-center rounded-full border border-border bg-card/95 px-3.5 py-1.5 font-inter text-xs font-semibold text-foreground shadow-pearl">
              ✨ {activeImage.industry}
            </span>
          )}
        </div>
      </div>

      {/* Photo indicators */}
      {images.length > 1 && (
        <div className="mt-2 flex items-center justify-center">
          {getVisibleDots().map((index) => (
            <button
              key={index}
              type="button"
              onClick={() => setActiveIndex(index)}
              className="flex h-11 w-11 items-center justify-center rounded-full"
              aria-label={`View slide ${index + 1}`}
              aria-current={activeIndex === index ? "true" : undefined}
            >
              <span
                className={`block h-2 rounded-full transition-all duration-300 ${
                  activeIndex === index ? "w-6 bg-primary" : "w-2 bg-platinum"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default HeroCarousel;
