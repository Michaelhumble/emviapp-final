import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/auth';

type Receipt = { salon_name: string; status: string };

export default function SalonListingSuccessPage() {
  const [params] = useSearchParams();
  const sessionId = params.get('session_id');
  const { user, loading: authLoading } = useAuth();
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [loading, setLoading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setReceipt(null);
    if (authLoading || !user?.id || !sessionId || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) { setLoading(false); return; }
    const controller = new AbortController();
    setLoading(true);
    void (async () => {
      try {
        const { data, error } = await (supabase as any).from('pending_salons')
          .select('salon_name,status').eq('stripe_session_id',sessionId).eq('user_id',user.id)
          .abortSignal(controller.signal).maybeSingle();
        if (!controller.signal.aborted && !error) setReceipt(data);
      } finally { if (!controller.signal.aborted) setLoading(false); }
    })();
    return () => controller.abort();
  }, [authLoading, user?.id, sessionId, attempt]);
  const processed = receipt?.status === 'completed';
  return <main className="mx-auto max-w-xl px-4 py-12">
    <Helmet><title>Salon checkout status | EmviApp</title><meta name="robots" content="noindex,nofollow" /></Helmet>
    <Card><CardContent className="space-y-5 p-6 sm:p-9">
      <h1 className="font-playfair text-3xl font-semibold">Salon checkout status</h1>
      {authLoading || loading ? <p role="status">Checking your submission…</p> :
        !user ? <><p>Sign in to the account that submitted your salon to see its status.</p><Button asChild><Link to={'/signin?redirect='+encodeURIComponent('/salon-success'+(sessionId ? '?session_id='+encodeURIComponent(sessionId) : ''))}>Sign in</Link></Button></> :
        processed ? <><h2 className="text-xl font-semibold">{receipt?.salon_name}</h2><p>Your submission has been processed and is awaiting listing review. Check your dashboard for updates.</p></> :
        receipt?.status === 'failed' ? <p role="alert">The listing could not be completed. Please contact support before retrying any payment.</p> :
        <p role="status">Payment and listing publication have not been confirmed here. If you completed checkout, avoid paying again and check your dashboard or contact support.</p>}
      <div className="flex flex-wrap gap-3">
        {user && <Button variant="outline" onClick={() => setAttempt(n => n+1)} disabled={loading}>Refresh status</Button>}
        <Button asChild><Link to="/dashboard">Dashboard</Link></Button>
        <Button asChild variant="outline"><Link to="/contact">Contact support</Link></Button>
      </div>
    </CardContent></Card>
  </main>;
}
