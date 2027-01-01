import React, { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { useLanguagePreference } from "@/hooks/useLanguagePreference";
import { Button } from "@/components/ui/button";
import Layout from "@/components/layout/Layout";
import { openSunshine } from "@/lib/sunshine/open";
import Hero from "@/components/home/Hero";
import { useAuth } from "@/context/auth";
import RoleSelectionModal from "@/components/auth/RoleSelectionModal";
import { useRoleSelection } from "@/hooks/useRoleSelection";
import FallbackBoundary from "@/components/error-handling/FallbackBoundary";
import SEODevLogger from "@/components/seo/SEODevLogger";
import ComprehensiveSEO from "@/components/seo/ComprehensiveSEO";

// Critical above-the-fold components (loaded immediately)
import { Briefcase, Shield, Zap, Heart, ArrowRight } from 'lucide-react';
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
      <aside className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-3 text-center text-sm text-muted-foreground" aria-label={vi ? 'Bản thử nghiệm công khai' : 'Public beta'}>
        <span className="font-semibold text-primary">{vi ? 'Bản thử nghiệm công khai' : 'Public beta'}</span>
        <span>{vi ? 'Cùng thử EmviApp và góp ý để tụi mình làm tốt hơn.' : 'Help us improve EmviApp. Explore and share your feedback.'}</span>
        <Link to="/contact" className="font-medium text-primary underline underline-offset-4">{vi ? 'Gửi góp ý' : 'Share feedback'}</Link>
      </aside>
      
      <section className="premium-sunshine-banner" aria-labelledby="sunshine-introduction">
        <span className="premium-sun" aria-hidden="true">☀️</span>
        <div><h2 id="sunshine-introduction">{vi ? 'Gặp gỡ' : 'Meet'} <em>Little Sunshine</em></h2><strong>{vi ? 'Người bạn đồng hành trong ngành làm đẹp.' : 'Your beauty industry companion.'}</strong><p>{vi ? 'Trò chuyện về bước tiếp theo của bạn bằng tiếng Anh hoặc tiếng Việt.' : 'Ask questions about your next move in English or Vietnamese.'}</p></div>
        <Button variant="outline" aria-label={vi ? 'Trò chuyện với Sunshine' : 'Ask Sunshine'} onClick={openSunshine}><span>{vi ? 'Trò chuyện với Little Sunshine' : 'Chat with Little Sunshine'}</span><ArrowRight aria-hidden="true" /></Button>
      </section>
      <section className="premium-trust" aria-label={vi ? 'Cách EmviApp đồng hành' : 'Our approach'}>
        {[{ icon: Briefcase, en: 'Built for the Beauty Industry', vi: 'Dành cho ngành làm đẹp', text: vi ? 'Việc làm, đội ngũ và cơ hội làm chủ.' : 'Jobs, teams and salon ownership.' }, { icon: Shield, en: 'Privacy and Trust', vi: 'Riêng tư & Tin cậy', text: vi ? 'Giữ thông tin riêng khỏi phần xem trước công khai.' : 'Keep private details out of public previews.' }, { icon: Zap, en: 'Simple and Fast', vi: 'Đơn giản & Nhanh gọn', text: vi ? 'Bốn lối vào rõ ràng để bắt đầu.' : 'Four clear ways to get started.' }, { icon: Heart, en: 'Growing Together', vi: 'Cùng nhau phát triển', text: vi ? 'Vì tay nghề và chặng đường mới của bạn.' : 'For your talent and your next chapter.' }].map(item => <div key={item.en}><item.icon aria-hidden="true" strokeWidth={1.75} /><div><strong>{vi ? item.vi : item.en}</strong><p>{item.text}</p></div></div>)}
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