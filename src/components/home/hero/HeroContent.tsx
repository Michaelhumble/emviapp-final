
import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

interface HeroContentProps {
  language: "en" | "vi";
}

const HEADLINE = {
  en: { lead: "Where beauty meets ", accent: "ambition." },
  vi: { lead: "Nơi nghề làm đẹp gặp ", accent: "khát vọng." },
};

const SUPPORTING = {
  en: "Your talent. Your business. Your future.",
  vi: "Tay nghề của bạn. Tiệm của bạn. Tương lai của bạn.",
};

const HeroContent = ({ language }: HeroContentProps) => {
  const reduceMotion = useReducedMotion();
  const rise = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay },
  });

  const headline = HEADLINE[language];

  return (
    <div className="text-left">
      {/* Existing positioning line, kept word for word */}
      <motion.p
        {...rise(0)}
        className="mb-5 flex items-center gap-3 font-inter text-sm font-medium text-ink-secondary"
      >
        <span aria-hidden="true" className="h-px w-8 flex-none bg-ultraviolet" />
        The Beauty Industry's Missing Piece — We Just Built It.
      </motion.p>

      <motion.h1
        {...rise(0.08)}
        lang={language}
        className="pearl-display text-[2.375rem] sm:text-5xl lg:text-[3.5rem] xl:text-[4.25rem]"
      >
        {headline.lead}
        <span className="text-ambition">{headline.accent}</span>
      </motion.h1>

      <motion.p
        {...rise(0.16)}
        lang={language}
        className="mt-5 font-inter text-xl font-medium text-foreground sm:text-2xl"
      >
        {SUPPORTING[language]}
      </motion.p>

      <motion.p
        {...rise(0.24)}
        className="mt-4 max-w-xl font-inter text-base leading-relaxed text-ink-secondary sm:text-lg"
      >
        A community where talent, dreams, and opportunity meet—for every beauty professional, everywhere.
      </motion.p>

      <motion.div {...rise(0.32)} className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button
          asChild
          size="lg"
          className="h-12 rounded-xl px-8 font-inter text-base font-semibold shadow-pearl-lift"
        >
          <Link
            to="/jobs"
            onClick={() => {
              // Analytics tracking
              if (typeof window !== 'undefined' && (window as any).gtag) {
                (window as any).gtag('event', 'hero_cta_click', {
                  event_category: 'engagement',
                  event_label: 'Browse Jobs',
                  cta_location: 'hero'
                });
              }
            }}
          >
            Browse Jobs
            <ArrowRight aria-hidden="true" strokeWidth={1.75} />
          </Link>
        </Button>

        <a
          href="https://apnews.com/press-release/ein-presswire-newsmatics/emviapp-launches-the-first-ai-powered-growth-engine-for-the-global-beauty-industry-d88a14938f130a67055f7826439cfb7c"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center font-inter text-sm font-medium text-primary underline-offset-4 hover:text-primary-hover hover:underline sm:text-base"
          onClick={() => {
            // Analytics tracking
            if (typeof window !== 'undefined' && (window as any).gtag) {
              (window as any).gtag('event', 'press_release_click', {
                event_category: 'engagement',
                event_label: 'AP News',
                link_location: 'hero'
              });
            }
          }}
        >
          Read the launch on AP News →
        </a>
      </motion.div>

      {/* Existing Vietnamese line, kept word for word */}
      <motion.p
        {...rise(0.4)}
        lang="vi"
        className="mt-5 font-inter text-sm leading-relaxed text-muted-foreground sm:text-base"
      >
        Mảnh ghép còn thiếu của ngành làm đẹp — Nay đã có EmviApp.
      </motion.p>
    </div>
  );
};

export default HeroContent;
