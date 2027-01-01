
import React from "react";
import { UseFormReturn } from "react-hook-form";
import { SalonFormValues } from "../salonFormSchema";
import SalonPricingPlans from "../SalonPricingPlans";
import { SalonPricingTier, SalonPricingOptions } from "@/utils/posting/salonPricing";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth";
import { useStripe } from "@/hooks/useStripe";
import { CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabaseBypass } from "@/types/supabase-bypass";
import { useNavigate, useSearchParams } from "react-router-dom";

interface SalonPaymentStepProps {
  form: UseFormReturn<SalonFormValues>;
  photoUploads?: File[];
  photoUrls?: string[];
  onPaymentComplete?: () => void;
  isEditMode?: boolean;
  editId?: string | null;
}

export const SalonPaymentStep = ({ form, photoUploads = [], photoUrls = [], onPaymentComplete, isEditMode = false, editId }: SalonPaymentStepProps) => {
  const { isLoading, initiatePayment } = useStripe();
  const { user } = useAuth();
  // Activate only after launch reconciliation and a successful Stripe test-mode checkout.
  const publicBeta = true;
  const checkoutEnabled = !publicBeta && import.meta.env.VITE_SALON_CHECKOUT_ENABLED === "true";
  const [updating, setUpdating] = React.useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isDebugMode = searchParams.has('debug_payment');
  const [preflightError, setPreflightError] = React.useState<string | null>(null);
  
  const selectedOptions: SalonPricingOptions = {
    selectedPricingTier: form.watch("selectedPricingTier"),
    featuredAddon: form.watch("featuredAddon")
  };

  const isValidSelection = Boolean(selectedOptions.selectedPricingTier);

  const handlePlanSelect = (tier: SalonPricingTier) => {
    console.log('🎯 [PLAN-SELECT] Plan selected:', tier);
    form.setValue("selectedPricingTier", tier);
    console.log('✅ [PLAN-SELECT] Form updated, current value:', form.getValues("selectedPricingTier"));
  };

  const handleFeaturedAddonChange = (featured: boolean) => {
    form.setValue("featuredAddon", featured);
  };

  const handleUpdateListing = async () => {
    if (!user?.id || !editId || updating || !(await form.trigger())) return;
    setUpdating(true);
    const formData = form.getValues();
    
    try {
      // Upload new photos if any
      let uploadedPhotoUrls: string[] = [];
      if (photoUploads && photoUploads.length > 0) {
        toast.info(`Uploading ${photoUploads.length} new photos...`);
        
        try {
          const uploadPromises = photoUploads.map(async (file, index) => {
            const fileExt = file.name.split('.').pop();
            const fileName = `salon-edit-${Date.now()}-${index}.${fileExt}`;
            
            const { data: uploadData, error: uploadError } = await supabaseBypass.storage
              .from('salon_sale_photos')
              .upload(fileName, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabaseBypass.storage
              .from('salon_sale_photos')
              .getPublicUrl(fileName);

            return publicUrl;
          });

          uploadedPhotoUrls = await Promise.all(uploadPromises);
          toast.success(`${uploadedPhotoUrls.length} new photos uploaded successfully!`);
        } catch (uploadError) {
          console.error('Failed to upload photos:', uploadError);
          toast.error('Failed to upload photos. Please try again.');
          return;
        }
      }

      // Combine existing and new photo URLs
      const allPhotoUrls = [...photoUrls, ...uploadedPhotoUrls];

      const { data, error } = await supabaseBypass
        .from('salon_sales')
        .update({
          salon_name: formData.salonName,
          business_type: formData.businessType,
          established_year: formData.establishedYear,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zip_code: formData.zipCode,
          neighborhood: formData.neighborhood,
          hide_exact_address: formData.hideExactAddress,
          asking_price: parseInt(formData.askingPrice),
          monthly_rent: parseInt(formData.monthlyRent || '0'),
          monthly_revenue: formData.monthlyRevenue,
          monthly_profit: formData.monthlyProfit,
          number_of_staff: formData.numberOfStaff,
          number_of_tables: formData.numberOfTables,
          number_of_chairs: formData.numberOfChairs,
          square_feet: formData.squareFeet,
          vietnamese_description: formData.vietnameseDescription,
          english_description: formData.englishDescription,
          reason_for_selling: formData.reasonForSelling,
          virtual_tour_url: formData.virtualTourUrl,
          other_notes: formData.otherNotes,
          contact_name: formData.contactName,
          contact_email: formData.contactEmail,
          contact_phone: formData.contactPhone,
          contact_facebook: formData.contactFacebook,
          contact_zalo: formData.contactZalo,
          contact_notes: formData.contactNotes,
          will_train: formData.willTrain,
          has_housing: formData.hasHousing,
          has_wax_room: formData.hasWaxRoom,
          has_dining_room: formData.hasDiningRoom,
          has_laundry: formData.hasLaundry,
          has_parking: formData.hasParking,
          equipment_included: formData.equipmentIncluded,
          lease_transferable: formData.leaseTransferable,
          seller_financing: formData.sellerFinancing,
          help_with_transition: formData.helpWithTransition,
          selected_pricing_tier: formData.selectedPricingTier,
          featured_addon: formData.featuredAddon,
          images: allPhotoUrls, // Include updated photo URLs
          updated_at: new Date().toISOString()
        })
        .eq('id' as any, editId)
        .eq('user_id', user.id).select('id').single();

      if (error || !data) throw error || new Error('Listing unavailable');

      toast.success('Changes saved. Your listing will be reviewed again.');
      navigate('/salons');
    } catch (error) {
      console.error('Error updating listing:', error);
      toast.error('Failed to update listing');
    } finally { setUpdating(false); }
  };

  const handleContinueToPayment = async () => {
    if (!checkoutEnabled || !user?.id || isLoading) return;
    if (!(await form.trigger())) { setPreflightError('Please go back and correct the highlighted fields.'); return; }
    // Clear any previous preflight error
    setPreflightError(null);
    
    // Debug: log current state
    console.log('🔍 [PAYMENT-BUTTON] Button clicked!');
    console.log('🔍 [PAYMENT-BUTTON] Selected options:', selectedOptions);
    console.log('🔍 [PAYMENT-BUTTON] Is valid selection:', isValidSelection);
    console.log('🔍 [PAYMENT-BUTTON] Is loading:', isLoading);
    
    if (!selectedOptions.selectedPricingTier) {
      console.log('❌ [PAYMENT-BUTTON] No pricing tier selected');
      const error = "Please select a pricing plan first";
      setPreflightError(error);
      toast.error(error);
      return;
    }

    const formData = form.getValues();
    
    // Validate required fields
    const requiredFields = ['salonName', 'city', 'state', 'askingPrice', 'contactName', 'contactEmail', 'contactPhone'];
    const missingFields = requiredFields.filter(field => {
      const value = formData[field];
      return !value || (typeof value === 'string' && value.trim() === '');
    });
    
    if (missingFields.length > 0) {
      const error = missingFields.includes('askingPrice')
        ? 'Please add an asking price in Business Details (Step 3).'
        : `Please fill in all required fields: ${missingFields.join(', ')}`;
      
      if (isDebugMode) {
        console.log('🔍 [PAYMENT-PREFLIGHT] Missing fields:', JSON.stringify(missingFields));
        toast.error(`[DEBUG] ${error}`, { duration: 10000 });
      } else {
        console.log('❌ [PAYMENT-BUTTON] Missing fields:', missingFields);
        toast.error(error);
      }
      
      setPreflightError(error);
      return;
    }
    
    try {
      console.log('🔥 [PAYMENT-BUTTON] Starting payment with data:', { 
        selectedOptions, 
        formDataKeys: Object.keys(formData), 
        photoCount: photoUploads.length,
        salonName: formData.salonName,
        askingPrice: formData.askingPrice 
      });
      
      // Use the legacy initiatePayment function to pass complete form data
      const success = await initiatePayment(selectedOptions, formData, photoUploads);
      
      if (success && onPaymentComplete) {
        onPaymentComplete();
      }
    } catch (error) {
      console.error('❌ [PAYMENT-BUTTON] Payment initiation failed:', error);
      toast.error("Failed to initiate payment. Please try again.");
    }
  };

  // Debug logging for button state
  console.log('🔍 [PAYMENT-STATE] Current state:', {
    selectedTier: selectedOptions.selectedPricingTier,
    isValidSelection,
    isLoading,
    isEditMode,
    buttonDisabled: !isValidSelection || isLoading
  });

  return (
    <div className="space-y-8">
      {isDebugMode && (
        <div 
          data-testid="debug-mode" 
          className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-4 text-center"
        >
          <p className="text-yellow-800 font-bold text-sm">
            🐛 DEBUG MODE ACTIVE
          </p>
          <p className="text-yellow-700 text-xs mt-1">
            Enhanced logging and error details enabled
          </p>
        </div>
      )}
      
      <SalonPricingPlans 
        selectedOptions={selectedOptions}
        onPlanSelect={handlePlanSelect}
        onFeaturedAddonChange={handleFeaturedAddonChange}
      />
      
      <div className="flex flex-col items-center gap-4 pt-6">
        <Button
          onClick={isEditMode ? handleUpdateListing : handleContinueToPayment}
          disabled={!isValidSelection || isLoading || updating || (!isEditMode && !checkoutEnabled)}
          size="lg"
          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold px-8 py-4 text-lg rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading || updating ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <CreditCard className="mr-2 h-5 w-5" />
              {isEditMode ? 'Update Listing' : 'Continue to secure payment'}
            </>
          )}
        </Button>
        
        {!isEditMode && !checkoutEnabled && <p role="status" className="max-w-md text-center text-sm text-muted-foreground">You can review pricing here. Payments will open once the checkout and listing review checks are complete.</p>}
        {preflightError && (
          <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4 max-w-md">
            <p className="text-red-700 text-sm font-medium text-center">
              ⚠️ {preflightError}
            </p>
          </div>
        )}
        
        {!isValidSelection && !preflightError && (
          <p className="text-center text-red-500 text-sm font-medium">
            ⚠️ Please select a pricing plan above to continue
          </p>
        )}
      </div>
    </div>
  );
};

export default SalonPaymentStep;
