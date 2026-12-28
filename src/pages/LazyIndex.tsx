import React, { lazy, Suspense } from "react";
import Layout from "@/components/layout/Layout";
import Hero from "@/components/home/Hero";
import { useAuth } from "@/context/auth";
import RoleSelectionModal from "@/components/auth/RoleSelectionModal";
import { useRoleSelection } from "@/hooks/useRoleSelection";
import FallbackBoundary from "@/components/error-handling/FallbackBoundary";
import SEODevLogger from "@/components/seo/SEODevLogger";
import ComprehensiveSEO from "@/components/seo/ComprehensiveSEO";

// Critical above-the-fold components (loaded immediately)
import JobsCallToAction from "@/components/home/JobsCallToAction";

// Lazy load everything below the fold
const ClientSuccessStories = lazy(() => import("@/components/home/ClientSuccessStories"));
const NailListingsSection = lazy(() => import("@/components/home/NailListingsSection"));
const HairListingsSection = lazy(() => import("@/components/home/HairListingsSection"));
const BarberPremiumListingsSection = lazy(() => import("@/components/home/BarberPremiumListingsSection"));
const TattooListingsSection = lazy(() => import("@/components/home/TattooListingsSection"));
const MakeupListingsSection = lazy(() => import("@/components/home/MakeupListingsSection"));
const SkincareListingsSection = lazy(() => import("@/components/home/SkincareListingsSection"));
const EyebrowLashListingsSection = lazy(() => import("@/components/home/EyebrowLashListingsSection"));
const MassageListingsSection = lazy(() => import("@/components/home/MassageListingsSection"));
const AIMatchmakerSection = lazy(() => import("@/components/home/ai-matchmaker"));
const WhyTrustSection = lazy(() => import("@/components/home/sections/WhyTrustSection"));
const SalonClientGrowthSystem = lazy(() => import("@/components/home/SalonClientGrowthSystem"));
const FounderMessage = lazy(() => import("@/components/home/FounderMessage"));
const FinalFounderCTA = lazy(() => import("@/components/home/FinalFounderCTA"));
const EmviQASection = lazy(() => import("@/components/home/EmviQASection"));
const JobsFooterCTA = lazy(() => import("@/components/home/JobsFooterCTA"));
const MissingPieceSection = lazy(() => import("@/components/home/missing-piece"));
const ArtistsForHireSection = lazy(() => import("@/components/home/ArtistsForHire"));

// Trust components
const LiveStatsBar = lazy(() => import("@/components/home/trust/LiveStatsBar"));
const TrustBadges = lazy(() => import("@/components/home/trust/TrustBadges"));
const RealTimeActivity = lazy(() => import("@/components/home/trust/RealTimeActivity"));
const TrustBadgeRow = lazy(() => import("@/components/home/TrustBadgeRow"));

const HomepageFAQ = lazy(() => import("@/components/home/HomepageFAQ"));

import CredibilityRibbon from "@/components/home/CredibilityRibbon";
import { isFeatureEnabled } from "@/config/premiumFeatures";

const LoadingSpinner = () => (
  <div className="py-8 animate-pulse">
    <div className="container mx-auto px-4">
      <div className="h-4 bg-muted rounded w-1/3 mx-auto mb-4"></div>
      <div className="h-32 bg-muted rounded"></div>
    </div>
  </div>
);

const LazyIndex = () => {
  const { user, loading } = useAuth();
  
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
      
      {/* Critical CTA */}
      <JobsCallToAction />
      
      {/* Trust badges below hero */}
      <Suspense fallback={null}>
        <TrustBadgeRow />
      </Suspense>
      
      <div className="px-4">
        <CredibilityRibbon />
      </div>
      
      {/* LAZY: Everything below the fold */}
      {isFeatureEnabled('SHOW_HOME_METRICS') && (
        <FallbackBoundary errorMessage="Unable to load stats. Please refresh the page.">
          <Suspense fallback={<LoadingSpinner />}>
            <LiveStatsBar />
          </Suspense>
        </FallbackBoundary>
      )}

      {/* Popular in your area section */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h3 className="text-xl md:text-2xl font-semibold text-foreground mb-4">
              Popular in Your Area
            </h3>
            <p className="text-ink-secondary max-w-2xl mx-auto">
              Discover top beauty professionals and opportunities in major cities
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <a href="/artists/nails/los-angeles-ca" className="inline-flex min-h-[44px] items-center px-4 py-2 rounded-full bg-card border border-border text-sm font-medium text-foreground hover:border-ultraviolet/60 hover:text-primary transition-colors">
              Nail Artists in Los Angeles, CA
            </a>
            <a href="/artists/hair/houston-tx" className="inline-flex min-h-[44px] items-center px-4 py-2 rounded-full bg-card border border-border text-sm font-medium text-foreground hover:border-ultraviolet/60 hover:text-primary transition-colors">
              Hair Stylists in Houston, TX
            </a>
            <a href="/artists/lashes/orlando-fl" className="inline-flex min-h-[44px] items-center px-4 py-2 rounded-full bg-card border border-border text-sm font-medium text-foreground hover:border-ultraviolet/60 hover:text-primary transition-colors">
              Lash Artists in Orlando, FL
            </a>
            <a href="/blog/how-to-find-the-best-beauty-professionals" className="inline-flex min-h-[44px] items-center px-4 py-2 rounded-full bg-soft-violet border border-primary/20 text-sm font-medium text-primary hover:bg-primary/15 transition-colors">
              Complete Beauty Professional Guide
            </a>
          </div>
        </div>
      </section>

      {/* Social Media Proof - Simple, no lazy loading needed */}
      <section className="py-8 bg-background">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-lg md:text-xl font-medium text-ink-secondary mb-4">
            Thousands of beauty professionals are growing with EmviApp every day.
          </h3>
        </div>
      </section>
      
      <FallbackBoundary errorMessage="Unable to load activity feed.">
        <Suspense fallback={<LoadingSpinner />}>
          <RealTimeActivity />
        </Suspense>
      </FallbackBoundary>
      
      
      <FallbackBoundary errorMessage="Unable to load nail listings.">
        <Suspense fallback={<LoadingSpinner />}>
          <div className="pearl-listing-surroundings"><NailListingsSection /></div>
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load hair listings.">
        <Suspense fallback={<LoadingSpinner />}>
          <div className="pearl-listing-surroundings"><HairListingsSection /></div>
        </Suspense>
      </FallbackBoundary>
      
      
      <FallbackBoundary errorMessage="Unable to load barber listings.">
        <Suspense fallback={<LoadingSpinner />}>
          <div className="pearl-listing-surroundings"><BarberPremiumListingsSection /></div>
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load tattoo listings.">
        <Suspense fallback={<LoadingSpinner />}>
          <div className="pearl-listing-surroundings"><TattooListingsSection /></div>
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load makeup listings.">
        <Suspense fallback={<LoadingSpinner />}>
          <div className="pearl-listing-surroundings"><MakeupListingsSection /></div>
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load skincare listings.">
        <Suspense fallback={<LoadingSpinner />}>
          <div className="pearl-listing-surroundings"><SkincareListingsSection /></div>
        </Suspense>
      </FallbackBoundary>

      <FallbackBoundary errorMessage="Unable to load artists for hire.">
        <Suspense fallback={<LoadingSpinner />}>
          <ArtistsForHireSection />
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load eyebrow lash listings.">
        <Suspense fallback={<LoadingSpinner />}>
          <div className="pearl-listing-surroundings"><EyebrowLashListingsSection /></div>
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load massage listings.">
        <Suspense fallback={<LoadingSpinner />}>
          <div className="pearl-listing-surroundings"><MassageListingsSection /></div>
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load trust badges.">
        <Suspense fallback={<LoadingSpinner />}>
          <TrustBadges />
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load trust section.">
        <Suspense fallback={<LoadingSpinner />}>
          <WhyTrustSection />
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load AI matchmaker.">
        <Suspense fallback={<LoadingSpinner />}>
          <AIMatchmakerSection />
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load growth system.">
        <Suspense fallback={<LoadingSpinner />}>
          <SalonClientGrowthSystem />
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load success stories.">
        <Suspense fallback={<LoadingSpinner />}>
          <ClientSuccessStories />
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load section.">
        <Suspense fallback={<LoadingSpinner />}>
          <MissingPieceSection />
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load founder message.">
        <Suspense fallback={<LoadingSpinner />}>
          <FounderMessage />
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load call-to-action.">
        <Suspense fallback={<LoadingSpinner />}>
          <FinalFounderCTA />
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load Q&A section.">
        <Suspense fallback={<LoadingSpinner />}>
          <EmviQASection />
        </Suspense>
      </FallbackBoundary>
      
      {/* Homepage FAQ with structured data */}
      <FallbackBoundary errorMessage="Unable to load FAQ section.">
        <Suspense fallback={<LoadingSpinner />}>
          <HomepageFAQ />
        </Suspense>
      </FallbackBoundary>
      
      <FallbackBoundary errorMessage="Unable to load footer CTA.">
        <Suspense fallback={<LoadingSpinner />}>
          <JobsFooterCTA />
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