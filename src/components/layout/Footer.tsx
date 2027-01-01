// DO NOT DUPLICATE: This is the only Footer component used on EmviApp.

import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { Facebook, Instagram, Linkedin, Heart, Globe } from 'lucide-react';
import PopularLinks from './PopularLinks';
import Logo from '@/components/ui/Logo';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const vi = useLanguagePreference() === 'vi';
  const footerGroups = [
    { en: 'Explore', vi: 'Khám phá', links: [
      ['/', 'Home', 'Trang chủ'], ['/artists', 'Artists', 'Thợ làm đẹp'], ['/blog', 'Blog', 'Bài viết'], ['/jobs', 'Jobs', 'Việc làm'], ['/post-job', 'Hire Talent', 'Tuyển thợ'], ['/sell-salon', 'Sell a Salon', 'Sang tiệm'], ['/salons', 'Salons for Sale', 'Tiệm đang sang nhượng'], ['/press', 'Press & Media', 'Báo chí'], ['/affiliates', 'Affiliates', 'Cộng tác viên']
    ] },
    { en: 'Company & Legal', vi: 'Về EmviApp & Điều khoản', links: [
      ['/about', 'About', 'Về EmviApp'], ['/contact', 'Contact', 'Liên hệ'], ['/investors-partners', 'Investors & Partners', 'Nhà đầu tư & Đối tác'], ['/sitemap.xml', 'Sitemap', 'Sơ đồ trang'], ['/privacy', 'Privacy Policy', 'Chính sách bảo mật'], ['/terms', 'Terms of Service', 'Điều khoản sử dụng']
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
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="mb-8 flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-xl"><Logo size="medium" /><p className="mt-4 text-footer-muted">{vi ? 'Tay nghề của bạn. Sự nghiệp của bạn. Tương lai của bạn.' : 'Your talent. Your business. Your future.'}</p><p className="mt-2 text-sm text-footer-muted">{vi ? 'Kết nối cộng đồng làm đẹp tại Hoa Kỳ và Việt Nam.' : 'Connecting beauty professionals in the United States and Vietnam.'}</p></div>
            <div className="flex items-center gap-2 rounded-full border border-platinum/25 px-4 py-2 text-sm text-pearl"><Heart size={16} className="text-sunshine" />{vi ? 'Cảm hứng từ Sunshine' : 'Inspired by Sunshine'}</div>
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-6 lg:grid-cols-4">
            {footerGroups.map(group => <section key={group.en} className="min-w-0 border-t border-platinum/20 pt-3">
              <h3 className="flex min-h-[44px] items-center font-inter font-semibold text-pearl">{vi ? group.vi : group.en}</h3>
              <ul className="py-2">{group.links.map(([href, en, vn]) => <li key={href}>{href === '/sitemap.xml' ? <a href={href} target="_blank" rel="noopener noreferrer" className="flex min-h-[44px] items-center text-sm text-footer-muted hover:text-pearl">{vi ? vn : en}</a> : <Link to={href} className="flex min-h-[44px] items-center text-sm text-footer-muted hover:text-pearl">{vi ? vn : en}</Link>}</li>)}</ul>
            </section>)}
          </div>
          <section className="mt-5 border-t border-platinum/20 pt-3"><h3 className="font-semibold text-pearl">{vi ? 'Thành phố & Nghề phổ biến' : 'Popular Cities & Roles'}</h3><PopularLinks language={vi ? 'vi' : 'en'} compact /></section>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-platinum/20 pt-6">
            <div className="flex gap-3">{[
              { href: 'https://www.facebook.com/emviapp', icon: Facebook, name: 'Facebook' },
              { href: 'https://www.instagram.com/emviapp', icon: Instagram, name: 'Instagram' },
              { href: 'https://www.linkedin.com/company/emviapp', icon: Linkedin, name: 'LinkedIn' }
            ].map(social => <a key={social.href} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={vi ? `Theo dõi EmviApp trên ${social.name}` : `Follow EmviApp on ${social.name}`} className="flex h-11 w-11 items-center justify-center rounded-full border border-platinum/25 text-footer-muted hover:text-pearl"><social.icon size={20} strokeWidth={1.75} /></a>)}</div>
            <Link to="/salon-worth" className="inline-flex min-h-[44px] items-center text-sm text-pearl underline underline-offset-4">{vi ? 'Ước tính giá trị tiệm' : 'Salon Worth Calculator'}</Link>
          </div>
          <p className="mt-6 text-xs leading-relaxed text-footer-muted">{vi ? 'Các logo là nhãn hiệu của chủ sở hữu tương ứng và chỉ được dùng cho mục đích biên tập. Tin báo chí không có nghĩa là sự chứng thực.' : 'All logos are trademarks of their respective owners and are used for editorial purposes only. Press coverage reflects media reporting and does not imply endorsement.'}</p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-platinum/20 pt-5 text-sm text-footer-muted"><p>© {currentYear} EmviApp. {vi ? 'Bảo lưu mọi quyền.' : 'All rights reserved.'}</p><p className="flex items-center gap-2"><Globe size={14} />{vi ? 'Kết nối thợ làm đẹp khắp thế giới' : 'Connecting beauty professionals worldwide'}</p></div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
