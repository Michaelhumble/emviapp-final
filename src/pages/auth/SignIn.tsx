import { useLanguagePreference } from "@/hooks/useLanguagePreference";
import LanguageToggle from "@/components/layout/LanguageToggle";
import { hiringReturn, hiringLink } from '@/lib/jobs/visitor';
import SignInForm from "@/components/auth/SignInForm";
import { useLocation } from "react-router-dom";
import Logo from "@/components/ui/Logo";
import { useState } from "react";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";
import { PhoneOtpDialog } from "@/components/auth/PhoneOtpDialog";
import { Helmet } from "react-helmet-async";
import { sanitizeRedirect } from "@/utils/redirectSanitizer";
import { MainContent } from "@/components/layout/MainContent";

const SignIn = () => {
  const vi = useLanguagePreference() === "vi";
  const location = useLocation();
  // Sanitize redirect param
  const queryParams = new URLSearchParams(location.search);
  const redirectUrl = hiringReturn(queryParams.get("redirect")) || sanitizeRedirect(queryParams.get("redirect"));
  const [phoneDialogOpen, setPhoneDialogOpen] = useState(false);

  return (
    <div className="min-h-[100svh] flex items-start sm:items-center justify-center px-4 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-background">
      <MainContent className="w-full max-w-md">
        <Helmet>
          <title>Sign in to EmviApp</title>
          <meta name="robots" content="noindex, nofollow" />
          <link rel="canonical" href="https://www.emvi.app/signin" />
        </Helmet>
        
        <header className="flex items-center justify-between mb-4">
          <a href="/" aria-label="EmviApp"><Logo size="small" showText={true} /></a>
          <LanguageToggle />
        </header>

        <h1 className="sr-only">{vi ? "Đăng nhập vào EmviApp" : "Sign in to your EmviApp account"}</h1>
        
        <SignInForm redirectUrl={redirectUrl} />
        <SocialAuthButtons mode="signin" onPhoneClick={() => setPhoneDialogOpen(true)} variant="compact" showDiagnostics={false} />
        <PhoneOtpDialog open={phoneDialogOpen} onOpenChange={setPhoneDialogOpen} />
        
        <div className="text-center text-sm mt-2">
          {vi ? "Chưa có tài khoản? " : "New to EmviApp? "}
          <a href={hiringLink('/signup', redirectUrl)} className="inline-flex min-h-11 items-center font-medium text-primary underline">
            {vi ? "Đăng ký" : "Sign up"}
          </a>
        </div>
      </MainContent>
    </div>
  );
};

export default SignIn;
