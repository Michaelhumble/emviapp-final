import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { authEntryPath, sanitizeRedirect } from "@/utils/redirectSanitizer";

export default function OAuthCallback() {
  const nav = useNavigate();
  const [msg, setMsg] = useState("Completing sign-in…");

  useEffect(() => {
    let cancelled = false;
    let retry: ReturnType<typeof setTimeout> | undefined;
    const finish = async () => {
      const url = new URL(window.location.href);
      const requested = url.searchParams.get("next") || url.searchParams.get("redirect");
      const next = requested ? sanitizeRedirect(requested) : "/";
      const code = url.searchParams.get("code");
      try {
        if (url.searchParams.has("error") || url.searchParams.has("error_description")) throw new Error("Sign-in did not complete");
        // The Supabase client can already exchange PKCE codes during initialization.
        const { data, error } = await supabase.auth.getSession();
        if (!data?.session) {
          if (!code) throw error || new Error("No session available");
          const result = await supabase.auth.exchangeCodeForSession(code);
          if (result.error || !result.data.session) throw result.error || new Error("No session available");
        }
        if (!cancelled) {
          window.history.replaceState({}, "", next);
          nav(next, { replace: true });
        }
      } catch {
        if (!cancelled) {
          setMsg("Sign-in did not complete. Please try again.");
          toast.error("Sign-in failed. Please try again.");
          window.history.replaceState({}, "", "/auth/callback");
          retry = setTimeout(() => nav(authEntryPath("/signin", requested), { replace: true }), 1500);
        }
      }
    };
    void finish();
    return () => { cancelled = true; if (retry) clearTimeout(retry); };
  }, [nav]);

  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="animate-spin h-8 w-8 border-t-2 border-primary rounded-full mx-auto mb-4"></div>
      <h1 className="text-xl font-semibold">{msg}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Please wait…</p>
    </main>
  );
}
