import { useEffect, useState, type FormEvent } from 'react';
import { validId } from '../../../supabase/functions/_shared/sunshineSearch';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Loader2, LockKeyhole, RotateCcw, Send, ShieldCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/auth';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

type JobLink = { id: string; title: string; location: string };
type ChatTurn = { role: 'user' | 'assistant'; text: string; jobs?: JobLink[] };
type Budget = { limitUsd: number; countedUsd: number | null; reconciled: boolean };
type BetaResponse = { jobs?: JobLink[]; reply: string; model: string; budget: Budget };

const DEFAULT_MESSAGE = 'Hello Little Sunshine — please introduce yourself briefly and tell me what you can help with.';

const ERROR_COPY: Record<string, string> = {
  beta_switched_off: 'The beta is switched off. No AI request was made.',
  sign_in_required: 'Your sign-in session was not accepted. Sign in again, then return to this page.',
  private_beta: 'This account is not authorized for the private beta.',
  budget_exhausted: 'The US$10 testing budget is exhausted. No AI request was made.',
  tracking_failed: 'Usage tracking is unavailable, so the request stopped before AI.',
  conversation_too_long: 'This conversation is too long. Reset it before trying again.',
  ai_credits_unavailable: 'AI credits are unavailable. No reply was received.',
  ai_busy: 'The AI service is busy. Please try again later.',
  ai_unavailable: 'The AI service did not return a usable reply.',
};

async function invokeErrorMessage(error: unknown): Promise<string> {
  const response = (error as { context?: Response })?.context;
  if (response) {
    try {
      const body = await response.json() as { error?: string };
      if (body.error) return ERROR_COPY[body.error] ?? `The beta returned: ${body.error}`;
    } catch {
      // Fall through to the client error when the response has no JSON body.
    }
  }
  return error instanceof Error ? error.message : 'The test request failed.';
}

const Sunshine2Beta = () => {
  const { user } = useAuth();
  return <BetaSession key={user?.id ?? 'guest'} />;
};

const BetaSession = () => {
  const { user, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [model, setModel] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (authLoading) return () => { active = false; };
    if (!user) {
      setIsAdmin(false);
      return () => { active = false; };
    }
    setIsAdmin(null);
    supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' }).then(({ data, error: roleError }) => {
      if (active) setIsAdmin(!roleError && data === true);
    });
    return () => { active = false; };
  }, [user, authLoading]);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    const text = message.trim();
    if (!text || sending || !isAdmin) return;
    setSending(true);
    setError(null);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('sunshine2-beta', {
        body: { message: text, history: turns.slice(-12).map(({ role, text }) => ({ role, text })) },
      });
      if (invokeError) throw new Error(await invokeErrorMessage(invokeError));
      const result = data as BetaResponse;
      if (!result?.reply) throw new Error('The beta returned no reply.');
      setTurns((current) => [
        ...current,
        { role: 'user', text },
        { role: 'assistant', text: result.reply, jobs: result.jobs?.filter(job => validId(job.id)) },
      ]);
      setBudget(result.budget ?? null);
      setModel(result.model ?? null);
      setMessage('');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'The test request failed.');
    } finally {
      setSending(false);
    }
  };

  if (authLoading || isAdmin === null) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background" aria-label="Checking founder access">
        <Loader2 className="h-6 w-6 animate-spin text-primary" aria-hidden="true" />
      </main>
    );
  }

  if (!user || !isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background p-6">
        <Helmet><title>Private beta access | EmviApp</title><meta name="robots" content="noindex,nofollow,noarchive" /></Helmet>
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LockKeyhole className="h-5 w-5 text-primary" aria-hidden="true" />
              {user ? 'Admins only' : 'Founder sign-in required'}
            </CardTitle>
            <CardDescription>This private test screen is restricted to authorized EmviApp administrators.</CardDescription>
          </CardHeader>
          {!user && (
            <CardContent>
              <Button asChild><Link to="/signin">Sign in</Link></Button>
            </CardContent>
          )}
        </Card>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-background via-background to-primary/5 px-4 py-8 sm:px-6 lg:px-8">
      <Helmet><title>Little Sunshine 2.0 private beta | EmviApp</title><meta name="robots" content="noindex,nofollow,noarchive" /></Helmet>
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <img
            src="/images/little-sunshine-2.png"
            alt="Little Sunshine, EmviApp's AI assistant"
            width={88}
            height={88}
            className="h-[88px] w-[88px] rounded-3xl border border-primary/20 object-cover shadow-lg"
          />
          <div className="space-y-2">
            <Badge variant="outline" className="border-primary/30 text-primary">Private founder beta</Badge>
            <h1 className="text-3xl font-semibold tracking-tight">Little Sunshine 2.0</h1>
            <p className="text-sm text-muted-foreground">Admin-only connectivity and cost test. Nothing is posted, sent or changed.</p>
          </div>
        </header>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" /> Controlled test
            </CardTitle>
            <CardDescription>
              Only the last six exchanges are included in each request. AI usage may incur a small cost within the approved US$10 hard stop.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {turns.length > 0 && (
              <div className="space-y-3" aria-label="Test conversation" aria-live="polite">
                {turns.map((turn, index) => (
                  <div key={`${turn.role}-${index}`} className={turn.role === 'user' ? 'ml-8 rounded-2xl bg-primary px-4 py-3 text-primary-foreground' : 'mr-8 rounded-2xl border bg-card px-4 py-3'}>
                    <p className="mb-1 text-xs font-medium opacity-70">{turn.role === 'user' ? 'You' : 'Little Sunshine'}</p>
                    <p className="whitespace-pre-wrap text-sm leading-6">{turn.text}</p>
                    {turn.jobs?.map(job => (
                      <Link key={job.id} className="mt-2 block text-sm underline" to={'/jobs/' + job.id}>
                        {job.title} · {job.location}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            )}

            {error && <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

            <form onSubmit={send} className="space-y-3">
              <label htmlFor="sunshine2-message" className="text-sm font-medium">Test message</label>
              <Textarea
                id="sunshine2-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={600}
                rows={4}
                placeholder="Ask Little Sunshine a question…"
                disabled={sending}
              />
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={sending || !message.trim()}>
                  {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="mr-2 h-4 w-4" aria-hidden="true" />}
                  {sending ? 'Waiting for Sunshine…' : 'Send test request'}
                </Button>
                {turns.length > 0 && (
                  <Button type="button" variant="outline" onClick={() => { setTurns([]); setError(null); }} disabled={sending}>
                    <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" /> Reset conversation
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Usage and connectivity</CardTitle></CardHeader>
          <CardContent className="space-y-1 text-sm text-muted-foreground">
            <p>Budget limit: <strong className="text-foreground">US$10.00</strong> (unchanged)</p>
            <p>Counted usage: <strong className="text-foreground">{budget?.countedUsd == null ? 'Available after the first reply' : `US$${budget.countedUsd.toFixed(4)}`}</strong></p>
            {model && <p>Model: <strong className="text-foreground">{model}</strong></p>}
            {budget && <p>{budget.reconciled ? 'Actual usage reconciled with the reservation.' : 'Reserved usage was retained; review tracking before further tests.'}</p>}
          </CardContent>
        </Card>
      </div>
    </main>
  );
};

export default Sunshine2Beta;
