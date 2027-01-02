import React, { useEffect, useMemo, useState } from 'react';
import entryPages from '@/config/publicEntryPages.json';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import PremiumServiceIntro from '@/components/layout/PremiumServiceIntro';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/auth';
import { supabase } from '@/integrations/supabase/client';
import { plausibleOwnerName, plausibleBusinessPhone } from '@/lib/marketplace/contactQuality';
import { track } from '@/lib/telemetry';
import {
  JobDraft,
  emptyJobDraft,
  loadJobDraft,
  saveJobDraft,
  clearJobDraft,
} from '@/lib/jobs/jobDraft';

const CATEGORIES = [
  'Nail Tech',
  'Hair Stylist',
  'Barber',
  'Lash Tech',
  'Esthetician',
  'Makeup Artist',
  'Massage',
  'Tattoo',
  'Receptionist',
  'Other',
];

const EMPLOYMENT_TYPES = [
  { value: 'full-time', label: 'Full-time' },
  { value: 'part-time', label: 'Part-time' },
  { value: 'contract', label: 'Booth rent / Contract' },
  { value: 'flexible', label: 'Flexible' },
];

const PostJobFree: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isSignedIn, loading: authLoading } = useAuth();

  const [draft, setDraft] = useState<JobDraft>(() => loadJobDraft() ?? emptyJobDraft);
  const [publishing, setPublishing] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [submissionError, setSubmissionError] = useState('');
  const [needsAccount, setNeedsAccount] = useState(false);
  const [published, setPublished] = useState<{ id: string; title: string } | null>(null);
  const [startedTracked, setStartedTracked] = useState(false);

  // Prefill category from /post-job/nails
  useEffect(() => {
    const industry = new URLSearchParams(location.search).get('industry');
    const categories: Record<string, string> = { nails: 'Nail Tech', hair: 'Hair Stylist', barber: 'Barber', massage: 'Massage', skincare: 'Esthetician', makeup: 'Makeup Artist', 'brows-lashes': 'Lash Tech', tattoo: 'Tattoo' };
    const category = location.pathname.includes('/nails') ? 'Nail Tech' : industry && categories[industry];
    if (category) setDraft(d => d.category ? d : { ...d, category });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search]);

  // Persist the draft as it is typed (client-side only).
  useEffect(() => {
    if (published) return;
    saveJobDraft(draft);
  }, [draft, published]);

  const update = (key: keyof JobDraft, value: string) => {
    if (!startedTracked) {
      track('job_post_started', { authed: !!isSignedIn });
      setStartedTracked(true);
    }
    setDraft((d) => ({ ...d, [key]: value }));
  };

  const missing = useMemo(() => {
    const m: string[] = [];
    if (!draft.title.trim()) m.push('Job title');
    if (!draft.category) m.push('Specialty');
    if (!draft.salonName.trim()) m.push('Salon name');
    if (!draft.location.trim()) m.push('City / location');
    if (draft.description.trim().length < 20) m.push('Job description (at least 20 characters)');
    if (!plausibleOwnerName(draft.contactName)) m.push('Owner / contact name');
    if (!plausibleBusinessPhone(draft.contactPhone)) m.push('Valid contact phone (include country code outside the US)');
    return m;
  }, [draft]);

  const publish = async () => {
    setAttempted(true);
    setSubmissionError('');
    if (missing.length) {
      toast.error(`Please add: ${missing.join(', ')}`);
      return;
    }
    track('job_post_completed', { authed: !!isSignedIn });

    if (!isSignedIn || !user) {
      saveJobDraft(draft);
      setNeedsAccount(true);
      return;
    }

    setPublishing(true);
    try {
      const { data, error } = await supabase
        .from('jobs')
        .insert({
          title: draft.title.trim(),
          category: draft.category,
          location: draft.location.trim(),
          description: draft.description.trim(),
          vietnamese_description: draft.vietnameseDescription.trim() || null,
          compensation_type: 'negotiable',
          compensation_details: draft.compensationDetails.trim() || null,
          user_id: user.id,
          status: "pending",
          contact_info: {
            owner_name: draft.contactName.trim() || null,
            phone: draft.contactPhone.trim() || null,
            email: draft.contactEmail.trim() || null,
            salon_name: draft.salonName.trim(),
          },
          metadata: {
            salon_name: draft.salonName.trim(),
            employment_type: draft.employmentType,
          },
        })
        .select('id, title')
        .single();

      if (error) throw error;

      track('free_job_submitted', { job_id: data.id });
      clearJobDraft();
      setPublished({ id: data.id, title: data.title });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('Failed to publish job', err);
      setSubmissionError('Could not submit your job. Your draft is saved; please try again.');
    } finally {
      setPublishing(false);
    }
  };

  // When the visitor comes back signed in, keep them on their draft.
  useEffect(() => {
    if (isSignedIn) setNeedsAccount(false);
  }, [isSignedIn]);

  const authHref = (path: string) =>
    `${path}?redirect=${encodeURIComponent(location.pathname)}`;

  if (published) {
    return (
      <Layout>
        <Helmet>
          <title>Job submitted | EmviApp</title>
          <meta name="robots" content="noindex,follow" />
        </Helmet>
        <div className="container max-w-2xl mx-auto py-16 px-4">
          <Card className="text-center">
            <CardContent className="p-10 space-y-6">
              <CheckCircle2 className="h-14 w-14 text-emerald-500 mx-auto" />
              <div>
                <h1 className="text-3xl font-semibold mb-2">Your job has been submitted!</h1>
                <p className="text-muted-foreground">{published.title}</p><p className="text-sm text-muted-foreground">We review owner contact details before showing your opening in the marketplace. You can manage your submission from My Jobs.</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button variant="outline" onClick={() => navigate('/my-jobs')}>
                  Manage my jobs
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setPublished(null);
                    setDraft(emptyJobDraft);
                    setAttempted(false);
                    clearJobDraft();
                  }}
                >
                  Post another job
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Helmet>
        <title>{entryPages.hire.title}</title>
        <meta name="description" content={entryPages.hire.description} />
        <link rel="canonical" href="https://www.emvi.app/post-job" />
        <meta property="og:title" content={entryPages.hire.title} />
        <meta property="og:description" content={entryPages.hire.description} />
        <meta property="og:url" content="https://www.emvi.app/post-job" />
      </Helmet>

      <PremiumServiceIntro service="hire" />
      <div id="premium-post-job-form" className="container max-w-2xl mx-auto py-10 px-4 scroll-mt-20">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-primary mb-3">
            <Sparkles className="h-4 w-4" /> Free during our growth stage
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold mb-2">{entryPages.hire.heading}</h1>
          <p className="text-muted-foreground">
            {entryPages.hire.intro}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Job details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="title">Position / job title *</Label>
              <Input
                id="title"
                value={draft.title}
                onChange={(e) => update('title', e.target.value)}
                placeholder="Nail Technician"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Specialty *</Label>
                <Select value={draft.category} onValueChange={(v) => update('category', v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a specialty" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Schedule</Label>
                <Select
                  value={draft.employmentType}
                  onValueChange={(v) => update('employmentType', v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EMPLOYMENT_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="salon">Salon / business name *</Label>
                <Input
                  id="salon"
                  value={draft.salonName}
                  onChange={(e) => update('salonName', e.target.value)}
                  placeholder="Magic Nails"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">City / location *</Label>
                <Input
                  id="location"
                  value={draft.location}
                  onChange={(e) => update('location', e.target.value)}
                  placeholder="Houston, TX"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pay">Pay</Label>
              <Input
                id="pay"
                value={draft.compensationDetails}
                onChange={(e) => update('compensationDetails', e.target.value)}
                placeholder="$1,200–$1,800/week, tips daily"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Job description *</Label>
              <Textarea
                id="description"
                rows={6}
                value={draft.description}
                onChange={(e) => update('description', e.target.value)}
                placeholder="What the job involves, who you're looking for, salon atmosphere…"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vi">Mô tả tiếng Việt (optional)</Label>
              <Textarea
                id="vi"
                rows={4}
                value={draft.vietnameseDescription}
                onChange={(e) => update('vietnameseDescription', e.target.value)}
                placeholder="Tiệm cần thợ nails…"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">How candidates reach you</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="text-sm text-muted-foreground">
              Kept private. Your phone and email are never exposed to anonymous visitors.
            </p>
            <div className="grid gap-5 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="cname">Owner / contact name *</Label>
                <Input
                  id="cname"
                  value={draft.contactName}
                  onChange={(e) => update('contactName', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cphone">Phone *</Label>
                <Input
                  id="cphone"
                  type="tel"
                  autoComplete="tel"
                  value={draft.contactPhone}
                  onChange={(e) => update('contactPhone', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cemail">Email</Label>
                <Input
                  id="cemail"
                  type="email"
                  value={draft.contactEmail}
                  onChange={(e) => update('contactEmail', e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {attempted && missing.length > 0 && <Alert variant="destructive" className="mt-6" role="alert"><AlertDescription>Please add or correct: {missing.join(', ')}.</AlertDescription></Alert>}
        {submissionError && <Alert variant="destructive" className="mt-6" role="alert"><AlertDescription>{submissionError}</AlertDescription></Alert>}
        {needsAccount && (
          <Alert className="mt-6">
            <AlertDescription className="space-y-3">
              <p className="font-medium">Your job is ready. Create a free account to submit it for review.</p>
              <p className="text-sm text-muted-foreground">
                Your draft is saved — you'll come right back to it.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button asChild>
                  <Link to={authHref('/signup')}>Create free account</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to={authHref('/signin')}>I already have an account</Link>
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
          <Button
            size="lg"
            className="w-full sm:w-auto"
            onClick={publish}
            disabled={publishing || authLoading}
          >
            {publishing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Submit job — Free
          </Button>
          <span className="text-sm text-muted-foreground">
            No payment, no credit card, no subscription.
          </span>
        </div>
        <nav className="mt-10 border-t border-border pt-5 text-sm" aria-label="Hiring resources">
          <h2 className="font-semibold mb-3">Make your next hire with a clearer job post.</h2>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {entryPages.hire.links.map(([path, label]) => <Link className="text-primary underline underline-offset-4" to={path} key={path}>{label}</Link>)}
          </div>
        </nav>
      </div>
    </Layout>
  );
};

export default PostJobFree;

