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
      className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
    >
      {PRIMARY_JOURNEYS.map((journey) => {
        const Icon = journey.icon;
        const lead = language === "vi" ? journey.vi : journey.en;
        const other = language === "vi" ? journey.en : journey.vi;

        return (
          <Link
            key={journey.key}
            to={journey.path}
            className="journey-card group flex-col sm:flex-row sm:items-center"
          >
            <span className="journey-card__icon" aria-hidden="true">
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
            <ArrowUpRight
              aria-hidden="true"
              size={18}
              strokeWidth={JOURNEY_ICON_STROKE}
              className="absolute right-3 top-3 text-muted-foreground transition-colors group-hover:text-primary sm:static sm:flex-none"
            />
          </Link>
        );
      })}
    </nav>
  );
};

export default PrimaryJourneys;
