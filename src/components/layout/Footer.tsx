// DO NOT DUPLICATE: This is the only Footer component used on EmviApp.

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Facebook, Instagram, Linkedin, Heart, Star, Users, Award, Globe } from 'lucide-react';
import PopularLinks from './PopularLinks';
import Logo from '@/components/ui/Logo';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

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

  const localBusinessData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "EmviApp",
    "image": "https://emvi.app/logo.png",
    "description": "Premier beauty professional marketplace serving Vietnamese and US beauty professionals nationwide.",
    "url": "https://emvi.app",
    "telephone": "",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "US"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "39.8283",
      "longitude": "-98.5795"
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
    "serviceArea": {
      "@type": "GeoCircle",
      "geoMidpoint": {
        "@type": "GeoCoordinates",
        "latitude": "39.8283",
        "longitude": "-98.5795"
      },
      "geoRadius": "10000000"
    },
    "priceRange": "$$",
    "openingHours": "Mo-Su 00:00-23:59"
  };

  return (
    <>
      {/* Schema.org Structured Data */}
      <script 
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <script 
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessData) }}
      />
      
      <footer className="footer-obsidian relative overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          {/* Top Stats Section */}
          <motion.div 
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, staggerChildren: 0.1 }}
            viewport={{ once: true }}
          >
            <motion.div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Users className="h-6 w-6 text-platinum mr-2" strokeWidth={1.75} />
                <span className="font-inter text-2xl md:text-3xl font-semibold text-pearl">10K+</span>
              </div>
              <p className="text-footer-muted text-sm">Beauty Professionals</p>
            </motion.div>
            
            <motion.div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Star className="h-6 w-6 text-platinum mr-2" strokeWidth={1.75} />
                <span className="font-inter text-2xl md:text-3xl font-semibold text-pearl">4.9</span>
              </div>
              <p className="text-footer-muted text-sm">Average Rating</p>
            </motion.div>
            
            <motion.div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Globe className="h-6 w-6 text-platinum mr-2" strokeWidth={1.75} />
                <span className="font-inter text-2xl md:text-3xl font-semibold text-pearl">50+</span>
              </div>
              <p className="text-footer-muted text-sm">Cities Served</p>
            </motion.div>
            
            <motion.div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Award className="h-6 w-6 text-platinum mr-2" strokeWidth={1.75} />
                <span className="font-inter text-2xl md:text-3xl font-semibold text-pearl">100K+</span>
              </div>
              <p className="text-footer-muted text-sm">Happy Customers</p>
            </motion.div>
          </motion.div>

          <motion.div 
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, staggerChildren: 0.1 }}
            viewport={{ once: true }}
          >
            {/* Brand Section */}
            <motion.div className="col-span-1 lg:col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <Logo size="medium" />
                <span className="font-inter text-2xl font-semibold tracking-tight text-pearl">
                  EmviApp
                </span>
              </div>
              <p className="text-footer-muted mb-6 text-sm leading-relaxed">
                Empowering Vietnamese and US beauty professionals with cutting-edge AI technology and global connections.
              </p>
              <motion.div 
                className="flex items-center space-x-2 border border-platinum/25 rounded-full px-4 py-2 w-fit"
              >
                <Heart className="h-4 w-4 text-sunshine" strokeWidth={1.75} />
                <span className="text-sm text-pearl">Inspired by Sunshine ☀️</span>
              </motion.div>
            </motion.div>

            {/* Navigation Links */}
            <motion.div className="col-span-1 md:col-span-1 lg:col-span-1">
              <h3 className="font-inter text-sm font-semibold text-pearl uppercase tracking-wider mb-6 flex items-center">
                <span className="w-8 h-px bg-platinum/70 mr-3"></span>
                Explore
              </h3>
              <ul className="space-y-4">
                 {[
                   { to: "/", label: "Home" },
                   { to: "/artists", label: "Artists" },
                   { to: "/blog", label: "Blog" },
                   { to: "/jobs", label: "Jobs" },
                   { to: "/salons", label: "Salons for Sale" },
                   { to: "/press", label: "Press & Media" },
                   { to: "/affiliates", label: "Affiliates" }
                 ].map((link, index) => (
                  <motion.li key={index} whileHover={{ x: 5 }}>
                    <Link 
                      to={link.to}
                      className="text-footer-muted hover:text-pearl transition-colors duration-300 text-sm group flex items-center min-h-[28px]"
                    >
                      <span className="w-0 group-hover:w-4 h-px bg-ultraviolet transition-all duration-300 mr-0 group-hover:mr-2"></span>
                      {link.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            {/* Company Links */}
            <motion.div className="col-span-1 md:col-span-1 lg:col-span-1">
              <h3 className="font-inter text-sm font-semibold text-pearl uppercase tracking-wider mb-6 flex items-center">
                <span className="w-8 h-px bg-platinum/70 mr-3"></span>
                Company
              </h3>
              <ul className="space-y-4">
                 {[
                   { to: "/about", label: "About" },
                   { to: "/contact", label: "Contact" },
                   { to: "/investors-partners", label: "Investors & Partners" },
                   { href: "/sitemap.xml", label: "Sitemap", external: true }
                 ].map((link, index) => (
                  <motion.li key={index} whileHover={{ x: 5 }}>
                    {link.to ? (
                      <Link 
                        to={link.to}
                        className="text-footer-muted hover:text-pearl transition-colors duration-300 text-sm group flex items-center min-h-[28px]"
                      >
                        <span className="w-0 group-hover:w-4 h-px bg-ultraviolet transition-all duration-300 mr-0 group-hover:mr-2"></span>
                        {link.label}
                      </Link>
                    ) : (
                      <a 
                        href={link.href}
                        className="text-footer-muted hover:text-pearl transition-colors duration-300 text-sm group flex items-center min-h-[28px]"
                        target={link.external ? "_blank" : undefined}
                        rel={link.external ? "noopener noreferrer" : undefined}
                      >
                        <span className="w-0 group-hover:w-4 h-px bg-ultraviolet transition-all duration-300 mr-0 group-hover:mr-2"></span>
                        {link.label}
                      </a>
                    )}
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            {/* Social & Legal */}
            <motion.div className="col-span-1 md:col-span-1 lg:col-span-1">
              <h3 className="font-inter text-sm font-semibold text-pearl uppercase tracking-wider mb-6 flex items-center">
                <span className="w-8 h-px bg-platinum/70 mr-3"></span>
                Connect
              </h3>
              
              {/* Social Icons */}
              <div className="flex space-x-4 mb-8">
                {[
                  { href: "https://www.facebook.com/emviapp", icon: Facebook, label: "Facebook" },
                  { href: "https://www.instagram.com/emviapp", icon: Instagram, label: "Instagram" },
                  { href: "https://www.linkedin.com/company/emviapp", icon: Linkedin, label: "LinkedIn" }
                ].map((social, index) => (
                  <motion.a
                    key={index}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-footer-muted hover:text-pearl transition-colors duration-300 rounded-full"
                    aria-label={`Follow EmviApp on ${social.label}`}
                                      >
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-platinum/25 hover:border-platinum/60 transition-colors duration-300">
                      <social.icon size={20} strokeWidth={1.75} />
                    </div>
                  </motion.a>
                ))}
              </div>

              {/* Legal Links */}
              <ul className="space-y-4">
                {[
                  { to: "/privacy", label: "Privacy Policy" },
                  { to: "/terms", label: "Terms of Service" }
                ].map((link, index) => (
                  <motion.li key={index} whileHover={{ x: 5 }}>
                    <Link 
                      to={link.to}
                      className="text-footer-muted hover:text-pearl transition-colors duration-300 text-sm group flex items-center min-h-[28px]"
                    >
                      <span className="w-0 group-hover:w-4 h-px bg-ultraviolet transition-all duration-300 mr-0 group-hover:mr-2"></span>
                      {link.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </motion.div>

          {/* Press Disclaimer */}
          <motion.div 
            className="pt-6 mb-6"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            viewport={{ once: true }}
          >
            <p className="text-footer-muted text-xs text-center max-w-4xl mx-auto">
              All logos are trademarks of their respective owners and are used for editorial purposes only. Press coverage reflects media reporting and does not imply endorsement.
            </p>
          </motion.div>

          {/* ✨ Salon Worth Curiosity Line */}
          <motion.div 
            className="mt-6 mb-6 text-center"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true }}
          >
            <p className="text-sm text-footer-muted leading-relaxed max-w-3xl mx-auto">
              💅 Curious what your salon is worth — and how to grow it next?{' '}
              <br className="sm:hidden" />
              <Link 
                to="/salon-worth" 
                className="text-pearl underline decoration-aurora-rose decoration-2 underline-offset-4 hover:decoration-pearl transition-colors duration-300 font-medium"
              >
                Try the free Salon Worth Calculator
              </Link>
              {' '}to discover how EmviApp helps you find top artists, boost your reputation, and grow your value.
            </p>
          </motion.div>

          {/* Popular Links for SEO */}
          <PopularLinks />

          {/* Bottom Section */}
          <motion.div 
            className="pt-8 border-t border-platinum/20"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            viewport={{ once: true }}
          >
            <div className="flex flex-col md:flex-row justify-between items-center">
              <motion.p 
                className="text-footer-muted text-sm flex items-center"
              >
                <span>© {currentYear} EmviApp. All rights reserved.</span>
                <Heart className="h-4 w-4 text-aurora-rose ml-2" strokeWidth={1.75} />
              </motion.p>
              <motion.p 
                className="text-footer-muted text-xs mt-2 md:mt-0 flex items-center"
              >
                <Globe className="h-3 w-3 mr-1" />
                Connecting beauty professionals worldwide
              </motion.p>
            </div>
          </motion.div>
        </div>
      </footer>
    </>
  );
};

export default Footer;