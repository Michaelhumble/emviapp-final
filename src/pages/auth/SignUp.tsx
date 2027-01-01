import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Logo from "@/components/ui/Logo";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";
import { authEntryPath, sanitizeRedirect } from "@/utils/redirectSanitizer";

const SignUp = () => {
  const navigate = useNavigate();
  const { search } = useLocation();
  const requestedRedirect = new URLSearchParams(search).get("redirect");
  const redirect = requestedRedirect ? sanitizeRedirect(requestedRedirect) : null;
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<'customer' | 'artist' | 'salon_owner' | 'freelancer'>('customer');
  const [loading, setLoading] = useState(false);


  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: role
          },
          emailRedirectTo: `${window.location.origin}/auth/callback${redirect ? "?next=" + encodeURIComponent(redirect) : ""}`
        }
      });

      if (error) throw error;

      // Supabase may return a user without a session while email confirmation is pending.
      if (!data.session) {
        toast.info('Check your email for a confirmation link or sign in if you already have an account.');
        return;
      }
      if (data.user) {
        // Insert profile with role
        await supabase.from('profiles').insert({
          id: data.user.id,
          full_name: fullName,
          email: email,
          role: role
        });

        // HubSpot tracking for signup completion
        try {
          const { captureUtms, identifyUser, trackSignupCompleted } = await import('@/lib/analytics/hubspot');
          const utms = captureUtms();
          identifyUser({ email, role, provider: 'email', utms });
          trackSignupCompleted({ role, provider: 'email' });
        } catch (error) {
          console.warn('HubSpot tracking failed:', error);
        }

        toast.success('Account created successfully!');
        
        // Route directly to correct dashboard
        if (redirect) navigate(redirect, { replace: true });
        else routeByRole(role);
      }
    } catch (error: any) {
      console.error('Sign-up error:', error);
      toast.error(error.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneClick = () => {
    toast.info('Phone signup is not enabled yet. Please use email.');
  };

  const routeByRole = (userRole: string) => {
    switch (userRole) {
      case 'salon_owner':
        navigate('/dashboard/salon');
        break;
      case 'artist':
        navigate('/dashboard/profile');
        break;
      case 'freelancer':
        navigate('/dashboard/profile');
        break;
      default:
        navigate('/');
        break;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/50 to-white">
      <Helmet>
        <title>Join Our Beauty Community | EmviApp</title>
        <meta name="description" content="Create your EmviApp account and join the beauty community" />
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href="https://www.emvi.app/auth/signup" />
      </Helmet>

      {/* Minimal per-page header */}
      <header className="w-full border-b border-neutral-200 bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/50">
        <div className="mx-auto max-w-6xl px-4 py-2 flex items-center justify-between">
        <Link to="/" className="flex items-center">
          <Logo size="small" showText={true} />
        </Link>
        <div className="flex items-center space-x-6">
          <Link to="/jobs" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
            Jobs
          </Link>
          <Link to="/salons" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
            Salons
          </Link>
        </div>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4 py-10">
          <Card className="w-full">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-serif text-center">Join Our Beauty Community</CardTitle>
          <CardDescription className="text-center">
            Create your account to get started
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleEmailSignUp} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="space-y-3">
              <Label>I am a:</Label>
              <RadioGroup value={role} onValueChange={(value: any) => setRole(value)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="customer" id="customer" />
                  <Label htmlFor="customer">Customer</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="artist" id="artist" />
                  <Label htmlFor="artist">Artist</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="salon_owner" id="salon_owner" />
                  <Label htmlFor="salon_owner">Salon Owner</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="freelancer" id="freelancer" />
                  <Label htmlFor="freelancer">Freelancer</Label>
                </div>
              </RadioGroup>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Join Our Beauty Community'}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <Separator className="w-full" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">or</span>
            </div>
          </div>

          <SocialAuthButtons mode="signup" onPhoneClick={handlePhoneClick} variant="full" showDiagnostics={false} />

          <div className="text-center text-sm">
            Already have an account?{' '}
            <button 
              type="button"
              onClick={() => navigate(authEntryPath("/signin", redirect))}
              className="text-indigo-600 hover:text-indigo-700 underline"
            >
              Sign in
            </button>
          </div>
        </CardContent>
      </Card>


        <p className="mt-5 text-center text-sm text-neutral-600">
          Not ready yet?{" "}
          <a href="/" className="font-medium hover:underline underline-offset-4">
            Explore EmviApp →
          </a>
        </p>
      </main>
    </div>
  );
};

export default SignUp;
