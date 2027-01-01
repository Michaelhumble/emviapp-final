
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/auth";
import { toast } from "sonner";
import { authEntryPath, sanitizeRedirect } from "@/utils/redirectSanitizer";
// import { cleanupBeforeAuth } from "@/utils/authCleanup"; // REMOVED - was destroying sessions

interface SignInFormProps {
  redirectUrl?: string | null;
}

const SignInForm = ({ redirectUrl }: SignInFormProps) => {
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
        
        navigate(sanitizeRedirect(redirectUrl), { replace: true });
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
    <div className="space-y-6">
      <Card className="border-0 shadow-xl bg-gradient-to-b from-white to-indigo-50/30 rounded-2xl overflow-hidden max-w-md w-full mx-auto">
        <CardHeader className="space-y-1 pb-6">
          <CardTitle className="text-3xl font-bold text-center font-serif text-indigo-900">
            Welcome Back
          </CardTitle>
        </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-gray-600">
              Email <span className="sr-only">required</span>
            </Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="h-12 px-4 focus:ring-2 focus:ring-primary focus:ring-offset-2"
              placeholder="your@email.com"
              aria-invalid={false}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-medium text-gray-600">
              Password <span className="sr-only">required</span>
            </Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="h-12 px-4 focus:ring-2 focus:ring-primary focus:ring-offset-2"
              placeholder="••••••••"
              aria-invalid={false}
            />
          </div>
        </CardContent>

        <CardFooter className="flex flex-col space-y-4 pt-2 pb-6">
          <Button 
            type="submit" 
            className="w-full h-12 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 focus:ring-2 focus:ring-primary focus:ring-offset-2 motion-reduce:transition-none"
            disabled={loading}
            aria-describedby={loading ? "signin-loading" : undefined}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none" />
                <span id="signin-loading">Signing In...</span>
              </>
            ) : (
              "Sign In"
            )}
          </Button>

          <div className="text-sm text-center text-gray-500">
            Don't have an account?{" "}
            <Link to={authEntryPath("/auth/signup", redirectUrl)} className="text-indigo-600 hover:text-indigo-800 font-medium">
              Sign up
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
    </div>
  );
};

export default SignInForm;

