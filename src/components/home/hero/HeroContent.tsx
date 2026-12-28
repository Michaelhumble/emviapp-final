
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
  vi: { lead: "Nơi đam mê làm đẹp ", accent: "chắp cánh ước mơ." },
};

const SUPPORTING = {
  en: "Your talent. Your business. Your future.",
  vi: "Tay nghề của bạn. Sự nghiệp của bạn. Tương lai của bạn.",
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
      <motion.h1
        {...rise(0.08)}
        lang={language}
        className="pearl-display text-[2rem] sm:text-5xl lg:text-[3.5rem] xl:text-[4.25rem]"
      >
        {headline.lead}
        <span className="text-ambition">{language === "vi" ? <>chắp cánh <span className="whitespace-nowrap">ước mơ.</span></> : headline.accent}</span>
      </motion.h1>

      <motion.p
        {...rise(0.16)}
        lang={language}
        className="mt-4 font-inter text-lg font-medium text-foreground sm:text-2xl"
      >
        {SUPPORTING[language]}
      </motion.p>

      <motion.p
        {...rise(0.24)}
        lang={language}
        className="mt-3 max-w-xl font-inter text-base leading-relaxed text-ink-secondary sm:text-lg"
      >
        {language === "vi"
          ? "Tìm việc làm, tuyển thợ, mua tiệm hoặc sang tiệm — tất cả trong cùng một nơi."
          : "Find your next job, hire talented professionals, or buy and sell beauty salons in one place."}
      </motion.p>
    </div>
  );
};

/** Existing launch and community references, retained below the primary services. */
export const HeroSecondary = ({ language }: HeroContentProps) => (
  <div className="border-t border-border pt-5 font-inter">
      {/* Existing positioning line, kept word for word */}
      <p
        className="mb-2 flex items-center gap-3 font-inter text-sm font-medium text-ink-secondary"
      >
        <span aria-hidden="true" className="h-px w-8 flex-none bg-ultraviolet" />
        The Beauty Industry's Missing Piece — We Just Built It.
      </p>

      <p
        className="mt-2 max-w-3xl font-inter text-base leading-relaxed text-ink-secondary sm:text-base"
      >
        A community where talent, dreams, and opportunity meet—for every beauty professional, everywhere.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button
          asChild
          size="lg"
          className="h-11 rounded-xl px-5 font-inter text-base font-semibold "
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
            {language === "vi" ? "Xem việc làm" : "Browse Jobs"}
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
      </div>

      {/* Existing Vietnamese line, kept word for word */}
      <p
        lang="vi"
        className="mt-3 font-inter text-sm leading-relaxed text-muted-foreground sm:text-base"
      >
        Mảnh ghép còn thiếu của ngành làm đẹp — Nay đã có EmviApp.
      </p>
  </div>
);

export default HeroContent;
