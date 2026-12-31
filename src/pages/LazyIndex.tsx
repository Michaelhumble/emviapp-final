import React, { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { useLanguagePreference } from "@/hooks/useLanguagePreference";
import { Button } from "@/components/ui/button";
import Layout from "@/components/layout/Layout";
import Hero from "@/components/home/Hero";
import { useAuth } from "@/context/auth";
import RoleSelectionModal from "@/components/auth/RoleSelectionModal";
import { useRoleSelection } from "@/hooks/useRoleSelection";
import FallbackBoundary from "@/components/error-handling/FallbackBoundary";
import SEODevLogger from "@/components/seo/SEODevLogger";
import ComprehensiveSEO from "@/components/seo/ComprehensiveSEO";

// Critical above-the-fold components (loaded immediately)
import { ArrowRight } from 'lucide-react';
import HomepageOpportunities from "@/components/home/HomepageOpportunities";

// Keep only the approved below-the-fold homepage sections mounted.
const FounderMessage = lazy(() => import("@/components/home/FounderMessage"));
const HomepageFAQ = lazy(() => import("@/components/home/HomepageFAQ"));

const LoadingSpinner = () => {
  const vi = useLanguagePreference() === "vi";
  return <div className="container mx-auto px-4 py-8" role="status">
    <p className="text-ink-secondary">{vi ? "Đang tải nội dung…" : "Loading content…"}</p>
  </div>;
};

const LazyIndex = () => {
  const { user } = useAuth();
  const vi = useLanguagePreference() === "vi";
  
  const { 
    isRoleModalOpen, 
    setIsRoleModalOpen, 
    userId
  } = useRoleSelection();
  
  return (
    <Layout>
      <ComprehensiveSEO
        title="EmviApp – The Beauty Industry's Missing Piece"
        description="A community where talent, dreams, and opportunity meet—for every beauty professional, everywhere."
        canonicalUrl="https://www.emvi.app/"
        image="https://www.emvi.app/og-image.jpg"
        tags={[
          "beauty jobs",
          "nail technician",
          "hair stylist",
          "barber jobs",
          "makeup artist",
          "esthetician",
          "beauty careers",
          "salon opportunities",
          "premium beauty platform"
        ]}
      />
      <SEODevLogger />
      {/* CRITICAL: Above-the-fold content loads immediately */}
      <div className="pearl-homepage">
      <Hero />
      
      <section className="premium-sunshine-banner" aria-labelledby="sunshine-introduction">
        <span className="premium-sun" aria-hidden="true">☀️</span>
        <div><h2 id="sunshine-introduction">{vi ? 'Gặp gỡ' : 'Meet'} <em>Little Sunshine</em></h2>
          <p>{vi ? 'Hỏi Sunshine cách tìm việc, đăng tin tuyển thợ hoặc sang tiệm.' : 'Ask how to find work, write a job post, or list your salon.'}</p>
        </div>
        <Button variant="outline" aria-label={vi ? 'Trò chuyện với Sunshine' : 'Ask Sunshine'} onClick={() => document.querySelector<HTMLButtonElement>('.sunshine-launcher')?.click()}><span>{vi ? 'Hỏi Sunshine' : 'Ask Sunshine'}</span><ArrowRight aria-hidden="true" /></Button>
      </section>
      <HomepageOpportunities />

      <section className="pearl-refined" aria-label={vi ? "Ước tính giá trị tiệm" : "Salon valuation"}>
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="pearl-card premium-valuation p-6 sm:p-8">
            <h2>{vi ? "Tiệm của bạn đáng giá bao nhiêu?" : "What is your salon worth?"}</h2>
            <p className="mt-3 text-ink-secondary">{vi ? "Ước tính giá trị tiệm của bạn." : "Explore an estimated value for your salon."}</p>
            <Button asChild className="mt-5"><Link to="/salon-worth">{vi ? "Ước tính giá trị tiệm" : "Explore salon valuation"}</Link></Button>
          </div>
        </div>
      </section>
      <FallbackBoundary errorMessage={vi ? "Chưa tải được lời nhắn từ người sáng lập." : "Unable to load founder message."}>
        <Suspense fallback={<LoadingSpinner />}>
          <FounderMessage />
        </Suspense>
      </FallbackBoundary>
      
      {/* Homepage FAQ with structured data */}
      <FallbackBoundary errorMessage={vi ? "Chưa tải được câu hỏi thường gặp." : "Unable to load FAQ section."}>
        <Suspense fallback={<LoadingSpinner />}>
          <HomepageFAQ />
        </Suspense>
      </FallbackBoundary>
      

      </div>

      {user && userId && (
        <RoleSelectionModal 
          open={isRoleModalOpen} 
          onOpenChange={setIsRoleModalOpen} 
          userId={userId} 
        />
      )}
    </Layout>
  );
};

export default LazyIndex;