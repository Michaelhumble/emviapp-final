import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { PRIMARY_JOURNEYS, JOURNEY_ICON_STROKE } from "@/config/primaryJourneys";

interface PrimaryJourneysProps {
  language: "en" | "vi";
}

/** Four primary service cards. Each shows both languages; the current one leads. */
const PrimaryJourneys = ({ language }: PrimaryJourneysProps) => {
  return (
    <nav
      aria-label={language === "vi" ? "Dịch vụ chính" : "Primary services"}
      className="premium-service-grid"
    >
      {PRIMARY_JOURNEYS.map((journey) => {
        const Icon = journey.icon;
        const lead = language === "vi" ? journey.vi : journey.en;
        const other = language === "vi" ? journey.en : journey.vi;

        return (
          <Link
            key={journey.key}
            to={journey.path}
            className="journey-card premium-service-card group"
          >
            <span className="premium-service-text"><span className="journey-card__icon" aria-hidden="true">
              <Icon size={22} strokeWidth={JOURNEY_ICON_STROKE} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-inter text-sm sm:text-base font-semibold leading-snug text-foreground">
                {lead}
              </span>
              <span
                className="font-inter text-xs sm:text-sm leading-snug text-ink-secondary"
                lang={language === "vi" ? "en" : "vi"}
              >
                {other}
              </span>
            </span>
            <span className="premium-service-description">{language === 'vi' ? ['Tìm cơ hội mới trong ngành làm đẹp.', 'Tìm người có tay nghề cho tiệm của bạn.', 'Biến ước mơ thành cơ hội làm chủ.', 'Tự tin bước sang chặng đường mới.'][PRIMARY_JOURNEYS.indexOf(journey)] : ['Discover your next opportunity in beauty.', 'Find skilled professionals for your team.', 'Turn your ambition into ownership.', 'Start your next chapter with confidence.'][PRIMARY_JOURNEYS.indexOf(journey)]}</span></span>
            <img className="premium-service-photo" src={['/lovable-uploads/cc08b673-f0ae-4542-b752-f595a4a5ac3f.webp', '/lovable-uploads/e030bd9f-ee46-4d04-978e-3cb813d7616c.webp', '/lovable-uploads/c288ca24-3a79-470f-8bc8-c3abf5371fc1.webp', '/lovable-uploads/e84078f4-339e-4231-b027-e8cd67c8e4ae.webp'][PRIMARY_JOURNEYS.indexOf(journey)]} alt="" loading="lazy" decoding="async" fetchPriority="low" width={480} height={280} />
            <ArrowUpRight
              aria-hidden="true"
              size={18}
              strokeWidth={JOURNEY_ICON_STROKE}
              className="premium-service-arrow"
            />
          </Link>
        );
      })}
    </nav>
  );
};

export default PrimaryJourneys;
