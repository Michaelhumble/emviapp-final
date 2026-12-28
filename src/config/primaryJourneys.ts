import { Briefcase, UserPlus, Store, Tag, type LucideIcon } from 'lucide-react';

export interface PrimaryJourney {
  key: 'findJob' | 'hireTalent' | 'buySalon' | 'sellSalon';
  path: string;
  en: string;
  vi: string;
  icon: LucideIcon;
}

/**
 * The four primary entrances shown in the header, homepage opening and mobile menu.
 * Paths are the EXISTING routes; this file only decides how they are presented.
 */
export const PRIMARY_JOURNEYS: PrimaryJourney[] = [
  { key: 'findJob', path: '/jobs', en: 'Find a Job', vi: 'Tìm việc làm', icon: Briefcase },
  { key: 'hireTalent', path: '/post-job', en: 'Hire Talent', vi: 'Tuyển thợ', icon: UserPlus },
  { key: 'buySalon', path: '/salons', en: 'Buy a Salon', vi: 'Mua tiệm', icon: Store },
  { key: 'sellSalon', path: '/sell-salon', en: 'Sell a Salon', vi: 'Sang tiệm', icon: Tag },
];

/** Shared line-icon stroke weight so every navigation icon matches. */
export const JOURNEY_ICON_STROKE = 1.75;
