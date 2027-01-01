import SalonInspiration from '@/components/marketplace/SalonInspiration';
import { hasReviewedSalonContact } from '@/lib/marketplace/reviewedListings';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/context/auth';
import { Button } from '@/components/ui/button';
import type { RealSalonListing } from '@/data/salons/realSalonListings';
import { PUBLIC_SALON_COLUMNS } from '@/lib/salons/publicSalonColumns';
import SalonSaleCard from '@/components/salons/SalonSaleCard';
import SalonDetailModal from '@/components/salons/SalonDetailModal';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { SalonSale } from '@/types/salonSale';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton';
import SalonsPageSEO from '@/components/seo/SalonsPageSEO';
import RichResultsTestLink from '@/components/seo/RichResultsTestLink';
import SEODevLogger from '@/components/seo/SEODevLogger';
import FAQAccordion from '@/components/faq/FAQAccordion';

const SalonsPageRedesigned = () => {
  const { isSignedIn } = useAuth();
  const vi = useLanguagePreference() === 'vi';
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestId = useRef(0);
  const openedListing = useRef<string | null>(null);
  
  // Modal state
  const [selectedSalon, setSelectedSalon] = useState<RealSalonListing | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Database salon sales state
  const [salonSales, setSalonSales] = useState<SalonSale[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  
  // Fetch current public card fields directly; no static or unreviewed fallback inventory.
  useEffect(() => {
    const controller = new AbortController();
    requestId.current++;
    setSelectedSalon(null);
    setIsModalOpen(false);
    openedListing.current = null;
    const fetchSalonSales = async () => {
      setLoading(true);
      setLoadError(false);
      setSalonSales([]);
      try {
        const now = new Date().toISOString();
        const { data, error } = await supabase.from('salon_sales')
          .select(PUBLIC_SALON_COLUMNS)
          .eq('status', 'active')
          .is('seed_tag', null)
          .or(`expires_at.is.null,expires_at.gt.${now}`)
          .order('is_featured', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(50)
          .abortSignal(controller.signal);
        if (controller.signal.aborted) return;
        if (error) throw error;
        setSalonSales(((data || []) as unknown as SalonSale[]).filter(hasReviewedSalonContact));
      } catch {
        if (!controller.signal.aborted) setLoadError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void fetchSalonSales();
    return () => controller.abort();
  }, [isSignedIn]);

  const handleViewSalonSaleDetails = useCallback(async (salon: SalonSale) => {
    const currentRequest = ++requestId.current;
    let contact: Pick<SalonSale, 'contact_name' | 'contact_phone' | 'contact_email'> = {};
    if (isSignedIn) {
      const { data } = await supabase.from('salon_sales')
        .select('contact_name,contact_phone,contact_email')
        .eq('id', salon.id).maybeSingle();
      if (data) contact = { contact_name: data.contact_name ?? undefined, contact_phone: data.contact_phone ?? undefined, contact_email: data.contact_email ?? undefined };
    }
    if (currentRequest !== requestId.current) return;
    // Convert SalonSale to RealSalonListing format for modal compatibility
    const salonListing: RealSalonListing = {
      id: salon.id,
      name: salon.salon_name,
      location: salon.city && salon.state ? `${salon.city}, ${salon.state}` : salon.city || '',
      datePosted: new Date(salon.created_at).toLocaleDateString(),
      images: salon.images || [],
      price: Number.isFinite(salon.asking_price) ? `$${salon.asking_price.toLocaleString()}` : 'Contact seller',
      sqft: salon.square_feet ? parseInt(salon.square_feet) : undefined,
      description_en: salon.english_description || salon.description_combined || '',
      description_vi: salon.vietnamese_description,
      features: salon.features || [],
      contact: {
        phone: contact.contact_phone,
        email: contact.contact_email,
        name: contact.contact_name,
      },
      category: (salon.business_type?.toLowerCase() as any) || 'nails',
      featured: salon.is_featured,
      urgent: salon.is_urgent,
      monthlyRent: salon.monthly_rent || undefined,
    };
    
    setSelectedSalon(salonListing);
    setIsModalOpen(true);
  }, [isSignedIn]);

  useEffect(() => {
    const listingId = searchParams.get('listing');
    if (loading || !listingId || openedListing.current === listingId) return;
    const salon = salonSales.find(item => item.id === listingId);
    if (salon) {
      openedListing.current = listingId;
      void handleViewSalonSaleDetails(salon);
    }
  }, [searchParams, loading, salonSales, handleViewSalonSaleDetails]);

  return (
    <>
      <SalonsPageSEO salons={salonSales} />
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50">
      <div className="max-w-6xl mx-auto px-4 py-8" id="listings">
        <h1 className="font-playfair text-4xl font-semibold text-foreground md:text-5xl">{vi ? 'Sang nhượng tiệm' : 'Beauty salons for sale'}</h1>
        {salonSales.length > 0 && <h2 className="my-6 text-2xl font-semibold">{vi ? 'Tin đang đăng' : 'Current listings'}</h2>}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"><LoadingSkeleton count={3} /></div>
        ) : loadError ? (
          <p role="alert" className="text-muted-foreground py-8">Unable to load listings. Please refresh to try again.</p>
        ) : salonSales.length === 0 ? (
          <p className="text-muted-foreground py-8">{vi ? 'Hiện chưa có tin sang tiệm nào đủ thông tin để đăng.' : 'No salon sales are ready to show right now.'}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {salonSales.map(salon => <SalonSaleCard key={salon.id} salon={salon} onViewDetails={() => void handleViewSalonSaleDetails(salon)} />)}
          </div>
        )}
        <SalonInspiration sale start={0} />
        {/* Guides & Resources Section */}
        <section className="mb-12 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-lg p-8">
          <h2 className="text-3xl font-bold text-center mb-8">Guides & Resources for Salon Owners</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <a href="/blog/how-to-find-the-best-beauty-professionals" className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
              <h3 className="text-lg font-semibold mb-3 text-primary">Complete Beauty Professional Guide</h3>
              <p className="text-gray-700 text-sm">Learn how to identify and hire top-tier beauty professionals for your salon business.</p>
            </a>
            <a href="/blog/top-salon-staffing-mistakes-to-avoid" className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
              <h3 className="text-lg font-semibold mb-3 text-primary">Avoid Staffing Mistakes</h3>
              <p className="text-gray-700 text-sm">Discover the most common hiring mistakes that cost salon owners time, money, and reputation.</p>
            </a>
            <a href="/blog/why-weekly-pay-attracts-better-artists" className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
              <h3 className="text-lg font-semibold mb-3 text-primary">Weekly Pay Benefits</h3>
              <p className="text-gray-700 text-sm">Learn why implementing weekly pay schedules can attract higher-quality beauty professionals.</p>
            </a>
          </div>
        </section>

        {/* Call to Action */}
        <section className="text-center mt-16 bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl p-12">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to List Your Salon?
          </h3>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Share your salon listing with buyers browsing EmviApp.
          </p>
          <Button size="lg" onClick={() => navigate('/sell-salon')} className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-8 py-4">
            Post Your Salon Now
          </Button>
        </section>

        {/* FAQ Section */}
        <FAQAccordion 
          faqs={[
            {
              question: "How do I list my salon for sale on EmviApp?",
              answer: "Click 'Post Your Salon Now' to create a detailed listing with photos, financial information, and business details. Confirm listing details before publishing."
            },
            {
              question: "What information should I include in my salon listing?",
              answer: "Include high-quality photos, monthly revenue, client base size, equipment included, lease terms, location details, and any unique selling points that make your salon attractive to buyers."
            },
            {
              question: "How do you verify potential buyers?",
              answer: "Confirm buyers' identity and qualifications independently before sharing sensitive information."
            },
            {
              question: "What fees do you charge for salon sales?",
              answer: "Review the pricing shown in the listing flow before choosing any optional paid listing."
            },
            {
              question: "How long does it typically take to sell a salon?",
              answer: "Time to sell varies by price, location, market conditions, and buyer interest."
            },
            {
              question: "Can I remain anonymous while listing my salon?",
              answer: "Use the privacy options and avoid including sensitive information in the public listing. Confirm details privately with prospective buyers."
            }
          ]}
          title="Salon Sales FAQs"
        />
      </div>
      
      {/* Detail Modal */}
      {selectedSalon && (
        <SalonDetailModal
          salon={selectedSalon}
          isOpen={isModalOpen}
          onClose={() => { requestId.current++; setIsModalOpen(false); setSelectedSalon(null); }}
        />
      )}
        {/* Rich Results Test Link and Dev Logger */}
        <div className="fixed bottom-4 right-4 space-y-2 z-50">
          <RichResultsTestLink url={`https://www.emvi.app/salons`} />
        </div>
        <SEODevLogger />
      </div>
    </>
  );
};

export default SalonsPageRedesigned;
