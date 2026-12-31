import { useLanguagePreference } from "@/hooks/useLanguagePreference";
import { hiringReturn } from '@/lib/jobs/visitor';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/auth";
import { toast } from "sonner";
// import { cleanupBeforeAuth } from "@/utils/authCleanup"; // REMOVED - was destroying sessions

interface SignInFormProps {
  redirectUrl?: string | null;
}

const SignInForm = ({ redirectUrl }: SignInFormProps) => {
  const vi = useLanguagePreference() === "vi";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  
  
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      console.log('🔐 [SIGN IN FORM] Starting sign in process...');
      
      // DON'T clean up valid Supabase sessions during normal sign-in
      // Only clear app-specific keys if needed, but preserve session tokens
      
      const result = await signIn(email, password);
      
      if (result?.success) {
        console.log('✅ [SIGN IN FORM] Sign in successful, preparing redirect...');
        
        // HubSpot tracking for sign-in completion
        try {
          const { captureUtms, identifyUser, trackSignInCompleted } = await import('@/lib/analytics/hubspot');
          const utms = captureUtms();
          identifyUser({ email, provider: 'email', utms });
          trackSignInCompleted({ provider: 'email' });
        } catch (error) {
          console.warn('HubSpot tracking failed:', error);
        }
        
        // Define protected routes that are safe to redirect to
        const protectedRoutes = [
          '/dashboard', '/profile', '/onboarding', '/settings',
          '/dashboard/artist', '/dashboard/salon', '/dashboard/customer', 
          '/dashboard/manager', '/dashboard/admin', '/dashboard/freelancer',
          '/dashboard/supplier', '/dashboard/renter', '/dashboard/other',
          '/my-bookings', '/messaging', '/checkout', '/invite'
        ];
        
        let targetUrl = '/dashboard'; // Default to dashboard
        
        if (redirectUrl) {
          const decodedRedirect = decodeURIComponent(redirectUrl);
          console.log('🔍 [SIGN IN FORM] Checking redirect URL:', decodedRedirect);
          
          // Only redirect to protected routes or dashboard paths
          if (hiringReturn(redirectUrl) || protectedRoutes.some(route => decodedRedirect.startsWith(route))) {
            targetUrl = decodedRedirect;
            console.log('✅ [SIGN IN FORM] Redirect URL is protected, using:', targetUrl);
          } else {
            console.log('⚠️ [SIGN IN FORM] Redirect URL is public, defaulting to dashboard');
          }
        }
        
        // Use navigate instead of window.location.href to avoid full page reload
        setTimeout(() => {
          console.log('🔄 [SIGN IN FORM] Navigating to:', targetUrl);
          navigate(targetUrl, { replace: true });
        }, 500); // Slightly longer delay to ensure auth state propagates
      } else {
        console.error('❌ [SIGN IN FORM] Sign in failed:', result?.error);
      }
    } catch (error) {
      console.error('🚨 [SIGN IN FORM] Unexpected error:', error);
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto rounded-2xl border-border shadow-sm">
        <CardHeader className="pb-4 px-4 sm:px-6">
          <CardTitle className="text-2xl font-semibold text-center">
            {vi ? "Chào mừng bạn trở lại" : "Welcome back"}
          </CardTitle>
        </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4 px-4 pb-2 sm:px-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-gray-600">
              Email
            </Label>
            <Input
              id="email"
              name="email" autoComplete="username" inputMode="email" enterKeyHint="next" autoCapitalize="none" spellCheck={false}
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="h-12 text-base px-4 focus:ring-2 focus:ring-primary focus:ring-offset-2"
              placeholder="your@email.com"
              aria-invalid={false}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-medium text-gray-600">
              {vi ? "Mật khẩu" : "Password"}
            </Label>
            <Input
              id="password"
              name="password" autoComplete="current-password" enterKeyHint="go"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="h-12 text-base px-4 focus:ring-2 focus:ring-primary focus:ring-offset-2"
              placeholder="••••••••"
              aria-invalid={false}
            />
          </div>
        </CardContent>

        <CardFooter className="flex flex-col px-4 pt-2 pb-2 sm:px-6">
          <Button 
            type="submit" 
            className="w-full h-12 bg-primary text-primary-foreground focus:ring-2 focus:ring-primary focus:ring-offset-2 motion-reduce:transition-none"
            disabled={loading}
            aria-describedby={loading ? "signin-loading" : undefined}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none" />
                <span id="signin-loading">{vi ? "Đang đăng nhập…" : "Signing in…"}</span>
              </>
            ) : (
              vi ? "Đăng nhập" : "Sign in"
            )}
          </Button>

          <Link to="/forgot-password" className="inline-flex min-h-11 items-center text-sm font-medium text-primary">
            {vi ? "Quên mật khẩu?" : "Forgot password?"}
          </Link>
        </CardFooter>
      </form>
    </Card>
  );
};

export default SignInForm;
