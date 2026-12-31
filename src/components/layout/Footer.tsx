// DO NOT DUPLICATE: This is the only Footer component used on EmviApp.

import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { useIsMobile } from '@/hooks/use-mobile';
import { specialties } from "@/lib/jobs/specialties";
import { ChevronDown, Facebook, Instagram, Linkedin } from 'lucide-react';
import { PRIMARY_JOURNEYS } from '@/config/primaryJourneys';
import Logo from '@/components/ui/Logo';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const vi = useLanguagePreference() === 'vi';
  const isMobile = useIsMobile();
  const homepageGroups = [
    { en: 'Explore', vi: 'Khám phá', links: PRIMARY_JOURNEYS.map(item => [item.path, item.en, item.vi]) },
    { en: 'Beauty Industries', vi: 'Ngành làm đẹp', links: specialties.map(s => ['/' + s.slug, s.en, s.vi]) },
    { en: 'EmviApp', vi: 'EmviApp', links: [
      ['/about', 'About', 'Giới thiệu'], ['/contact', 'Contact', 'Liên hệ'], ['/blog', 'Blog', 'Bài viết'], ['/press', 'Press & Media', 'Báo chí']
    ] },
    { en: 'Policies', vi: 'Chính sách', links: [
      ['/privacy', 'Privacy', 'Quyền riêng tư'], ['/terms', 'Terms', 'Điều khoản'], ['/cookies', 'Cookies', 'Cookie'], ['/refund', 'Refunds', 'Hoàn tiền']
    ] }
  ];
  return <footer className="footer-obsidian relative overflow-hidden pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0" lang={vi ? 'vi' : 'en'}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: "EmviApp", url: "https://emvi.app", logo: "https://emvi.app/logo.png" }) }} />
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="mb-8 max-w-xl"><Logo size="medium" /><p className="mt-4 text-footer-muted">{vi ? 'Tay nghề của bạn. Sự nghiệp của bạn. Tương lai của bạn.' : 'Your talent. Your business. Your future.'}</p></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {homepageGroups.map(group => <details key={group.en} open={!isMobile} className="group border-t border-platinum/20 pt-2">
              <summary className="flex min-h-[44px] cursor-pointer items-center font-inter font-semibold text-pearl">{vi ? group.vi : group.en}<ChevronDown size={17} aria-hidden className="ml-auto transition-transform group-open:rotate-180 motion-reduce:transition-none" /></summary>
              <ul className="py-2">{group.links.map(([href, en, vn]) => <li key={href}>{href === '/sitemap.xml' ? <a href={href} target="_blank" rel="noopener noreferrer" className="flex min-h-[44px] items-center text-sm text-footer-muted hover:text-pearl">{vi ? vn : en}</a> : <Link to={href} className="flex min-h-[44px] items-center text-sm text-footer-muted hover:text-pearl">{vi ? vn : en}</Link>}</li>)}</ul>
            </details>)}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-platinum/20 pt-6">
            <div className="flex gap-3">{[
              { href: 'https://www.facebook.com/emviapp', icon: Facebook, name: 'Facebook' },
              { href: 'https://www.instagram.com/emviapp', icon: Instagram, name: 'Instagram' },
              { href: 'https://www.linkedin.com/company/emviapp', icon: Linkedin, name: 'LinkedIn' }
            ].map(social => <a key={social.href} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={vi ? `Theo dõi EmviApp trên ${social.name}` : `Follow EmviApp on ${social.name}`} className="flex h-11 w-11 items-center justify-center rounded-full border border-platinum/25 text-footer-muted hover:text-pearl"><social.icon size={20} strokeWidth={1.75} /></a>)}</div>
            <Link to="/salon-worth" className="inline-flex min-h-[44px] items-center text-sm text-pearl underline underline-offset-4">{vi ? 'Ước tính giá trị tiệm' : 'Salon Worth Calculator'}</Link>
          </div>
          <p className="mt-4 text-sm text-footer-muted">© {currentYear} EmviApp. {vi ? 'Bảo lưu mọi quyền.' : 'All rights reserved.'}</p>
        </div>
      </footer>;
};
export default Footer;
