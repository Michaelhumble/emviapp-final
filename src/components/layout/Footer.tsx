// DO NOT DUPLICATE: This is the only Footer component used on EmviApp.

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { Facebook, Instagram, Linkedin, Heart, ChevronDown } from 'lucide-react';
import PopularLinks from './PopularLinks';
import Logo from '@/components/ui/Logo';

// Native disclosure controls are collapsible on phones and expanded by default on desktop.
function FooterDisclosure({ title, desktop, children }: { title: string; desktop: boolean; children: React.ReactNode }) {
  return <details open={desktop || undefined} className="group min-w-0 border-t border-platinum/20">
    <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-pearl marker:content-none [&::-webkit-details-marker]:hidden lg:text-base">
      {title}
      <ChevronDown size={18} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
    </summary>
    {children}
  </details>;
}

const Footer: React.FC = () => {
  const [desktop, setDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const sync = () => setDesktop(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  const currentYear = new Date().getFullYear();
  const vi = useLanguagePreference() === 'vi';
  const footerGroups = [
    { en: 'Explore', vi: 'Khám phá', links: [
      ['/', 'Home', 'Trang chủ'], ['/artists', 'Artists', 'Thợ làm đẹp'], ['/blog', 'Blog', 'Bài viết'], ['/jobs', 'Jobs', 'Việc làm'], ['/post-job', 'Hire Talent', 'Tuyển thợ'], ['/sell-salon', 'Sell a Salon', 'Sang tiệm'], ['/salons', 'Salons for Sale', 'Tiệm đang sang nhượng'], ['/press', 'Press & Media', 'Báo chí'], ['/affiliates', 'Affiliates', 'Cộng tác viên']
    ] },
    { en: 'Company & Legal', vi: 'Về EmviApp & Điều khoản', links: [
      ['/about', 'About', 'Về EmviApp'], ['/contact', 'Contact', 'Liên hệ'], ['/investors-partners', 'Investors & Partners', 'Nhà đầu tư & Đối tác'], ['/sitemap.xml', 'Sitemap', 'Sơ đồ trang']
    ] },
    { en: 'Beauty specialties', vi: 'Ngành làm đẹp', links: [
      ['/nails', 'Nails', 'Nghề nail'], ['/hair', 'Hair', 'Nghề tóc'], ['/barber', 'Barber', 'Cắt tóc nam'], ['/tattoo', 'Tattoo', 'Xăm nghệ thuật'], ['/makeup', 'Makeup', 'Trang điểm'], ['/skincare', 'Skincare', 'Chăm sóc da'], ['/brows-lashes', 'Brows & Lashes', 'Chân mày & Mi'], ['/massage', 'Massage', 'Massage']
    ] },
    { en: 'Discover by area', vi: 'Khám phá theo khu vực', links: [
      ['/artists/nails/los-angeles-ca', 'Nail Artists in Los Angeles, CA', 'Thợ nail ở Los Angeles, CA'], ['/artists/hair/houston-tx', 'Hair Stylists in Houston, TX', 'Thợ tóc ở Houston, TX'], ['/artists/lashes/orlando-fl', 'Lash Artists in Orlando, FL', 'Thợ mi ở Orlando, FL'], ['/blog/how-to-find-the-best-beauty-professionals', 'Complete Beauty Professional Guide', 'Hướng dẫn tìm thợ làm đẹp']
    ] }
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "EmviApp",
    "url": "https://emvi.app",
    "logo": "https://emvi.app/logo.png",
    "description": "Connect with top beauty professionals and salons. Find talented artists, book services, and grow your beauty business with EmviApp.",
    "foundingDate": "2024",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "US"
    },
    "areaServed": [
      {
        "@type": "Country",
        "name": "United States"
      },
      {
        "@type": "Country", 
        "name": "Vietnam"
      }
    ],
    "serviceType": [
      "Beauty Professional Marketplace",
      "Salon Services",
      "Beauty Artist Directory",
      "Salon Management Tools"
    ],
    "sameAs": [
      "https://www.facebook.com/emviapp",
      "https://www.instagram.com/emviapp",
      "https://www.linkedin.com/company/emviapp"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service",
      "url": "https://emvi.app/contact"
    }
  };

  return (
    <>
      {/* Schema.org Structured Data */}
      <script 
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <footer className="footer-obsidian relative overflow-hidden" lang={vi ? 'vi' : 'en'}>
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-12">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 lg:mb-7">
            <div className="flex min-w-0 items-center gap-3">
              <Logo size="small" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-pearl">Emvi.App</p>
                <p className="text-xs leading-snug text-footer-muted">{vi ? 'Tay nghề của bạn. Sự nghiệp của bạn. Tương lai của bạn.' : 'Your talent. Your business. Your future.'}</p>
              </div>
            </div>
            <div className="hidden items-center gap-2 text-sm text-pearl lg:flex"><Heart size={16} className="text-sunshine" />{vi ? 'Cảm hứng từ Sunshine' : 'Inspired by Sunshine'}</div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-4 lg:gap-6">
            {footerGroups.map(group => <FooterDisclosure key={group.en} title={vi ? group.vi : group.en} desktop={desktop}>
              <ul className="grid grid-cols-2 gap-x-4 pb-3 lg:grid-cols-1">{group.links.map(([href, en, vn]) => <li key={href} className="min-w-0">{href === '/sitemap.xml' ? <a href={href} target="_blank" rel="noopener noreferrer" className="flex min-h-[44px] items-center text-sm text-footer-muted hover:text-pearl">{vi ? vn : en}</a> : <Link to={href} className="flex min-h-[44px] items-center text-sm text-footer-muted hover:text-pearl">{vi ? vn : en}</Link>}</li>)}</ul>
              {group.en === 'Company & Legal' && <p className="pb-3 text-xs leading-relaxed text-footer-muted lg:hidden">{vi ? 'Các logo là nhãn hiệu của chủ sở hữu tương ứng và chỉ được dùng cho mục đích biên tập. Tin báo chí không có nghĩa là sự chứng thực.' : 'All logos are trademarks of their respective owners and are used for editorial purposes only. Press coverage reflects media reporting and does not imply endorsement.'}</p>}
            </FooterDisclosure>)}
          </div>
          <div className="lg:mt-3"><FooterDisclosure title={vi ? 'Thành phố & Nghề phổ biến' : 'Popular Cities & Roles'} desktop={desktop}><PopularLinks language={vi ? 'vi' : 'en'} compact /></FooterDisclosure></div>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-platinum/20 pt-3 lg:mt-4 lg:pt-5">
            <div className="flex gap-2">{[
              { href: 'https://www.facebook.com/emviapp', icon: Facebook, name: 'Facebook' },
              { href: 'https://www.instagram.com/emviapp', icon: Instagram, name: 'Instagram' },
              { href: 'https://www.linkedin.com/company/emviapp', icon: Linkedin, name: 'LinkedIn' }
            ].map(social => <a key={social.href} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={vi ? `Theo dõi EmviApp trên ${social.name}` : `Follow EmviApp on ${social.name}`} className="flex h-11 w-11 items-center justify-center rounded-full border border-platinum/25 text-footer-muted hover:text-pearl"><social.icon size={19} strokeWidth={1.75} /></a>)}</div>
            <Link to="/salon-worth" className="inline-flex min-h-[44px] items-center text-sm text-pearl underline underline-offset-4">{vi ? 'Ước tính giá trị tiệm' : 'Salon Worth Calculator'}</Link>
          </div>
          <p className="mt-4 hidden text-xs leading-relaxed text-footer-muted lg:block">{vi ? 'Các logo là nhãn hiệu của chủ sở hữu tương ứng và chỉ được dùng cho mục đích biên tập. Tin báo chí không có nghĩa là sự chứng thực.' : 'All logos are trademarks of their respective owners and are used for editorial purposes only. Press coverage reflects media reporting and does not imply endorsement.'}</p>
          <div className="mt-3 border-t border-platinum/20 pt-1 text-xs text-footer-muted lg:mt-5 lg:flex lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-x-4">
              <Link to="/privacy" className="inline-flex min-h-[44px] items-center hover:text-pearl">{vi ? 'Chính sách bảo mật' : 'Privacy Policy'}</Link>
              <Link to="/terms" className="inline-flex min-h-[44px] items-center hover:text-pearl">{vi ? 'Điều khoản sử dụng' : 'Terms of Service'}</Link>
            </div>
            <p>© {currentYear} EmviApp. {vi ? 'Bảo lưu mọi quyền.' : 'All rights reserved.'}</p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
