/**
 * Popular Cities & Roles - Rotating internal links for SEO crawl depth
 * Displays a curated set of high-value city/role combinations
 */

const POPULAR_LINKS = [
  { label: 'Nail Tech Houston', href: '/jobs/nail-tech/houston-tx' },
  { label: 'Hair Stylist LA', href: '/jobs/hair-stylist/los-angeles-ca' },
  { label: 'Barber NYC', href: '/jobs/barber/new-york-ny' },
  { label: 'Nail Jobs Miami', href: '/jobs/nail-tech/miami-fl' },
  { label: 'Salons Dallas', href: '/salons?city=dallas-tx' },
  { label: 'Hair Phoenix', href: '/jobs/hair-stylist/phoenix-az' },
  { label: 'Nail Tech Chicago', href: '/jobs/nail-tech/chicago-il' },
  { label: 'Barber Atlanta', href: '/jobs/barber/atlanta-ga' },
  { label: 'Makeup Artist LA', href: '/jobs/makeup-artist/los-angeles-ca' },
  { label: 'Esthetician NYC', href: '/jobs/esthetician/new-york-ny' },
  { label: 'Lash Tech Miami', href: '/jobs/brows-lashes/miami-fl' },
  { label: 'Nail Salons Vegas', href: '/salons?city=las-vegas-nv' }
];

export default function PopularLinks({ language = 'en', compact = false }: { language?: 'en' | 'vi'; compact?: boolean }) {
  const translations = ['Thợ nail Houston', 'Thợ tóc LA', 'Thợ tóc nam NYC', 'Việc nail Miami', 'Tiệm Dallas', 'Thợ tóc Phoenix', 'Thợ nail Chicago', 'Thợ tóc nam Atlanta', 'Thợ trang điểm LA', 'Chăm sóc da NYC', 'Thợ mi Miami', 'Tiệm nail Vegas'];
  return (
    <div className={compact ? "py-2" : "border-t border-platinum/20 pt-6 mt-6"}>
      {!compact && <h3 className="font-inter text-xs font-semibold text-footer-muted uppercase tracking-wider mb-3">
        {language === 'vi' ? 'Thành phố & Nghề phổ biến' : 'Popular Cities & Roles'}
      </h3>}
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {POPULAR_LINKS.map((link, index) => (
          <a
            key={link.href}
            href={link.href}
            className={`inline-flex ${compact ? "min-h-[44px]" : "min-h-[28px]"} items-center text-xs text-footer-muted hover:text-pearl transition-colors`}
          >
            {language === 'vi' ? translations[index] : link.label}
          </a>
        ))}
      </div>
    </div>
  );
}
