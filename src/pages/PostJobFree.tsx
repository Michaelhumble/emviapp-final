import SunshineWriter from '@/components/jobs/SunshineWriter';
import ShareOpening from '@/components/jobs/ShareOpening';
import type { PublicOpening } from '@/lib/jobs/announcement';
import { currentOpening } from '@/lib/jobs/visitor';
import { JobCard } from '@/components/jobs/JobCard';
import { specialties } from '@/lib/jobs/specialties';
import { prepareCover } from '@/lib/jobs/coverPhoto';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import React, { useEffect, useMemo, useState } from 'react';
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
  const [needsAccount, setNeedsAccount] = useState(false);
  const [published, setPublished] = useState<PublicOpening | null>(null);
  const [startedTracked, setStartedTracked] = useState(false);

  const vi = useLanguagePreference() === 'vi';
  const [cover, setCover] = useState<{blob: Blob; url: string} | null>(null);
  const [preparing, setPreparing] = useState(false);
  useEffect(() => () => { if (cover) URL.revokeObjectURL(cover.url); }, [cover]);
  const chooseCover = async (file: File) => {
    setPreparing(true);
    try {
      const blob = await prepareCover(file);
      setCover({blob, url: URL.createObjectURL(blob)});
    } catch {
      toast.error(vi ? 'Vui lòng chọn ảnh JPG, PNG hoặc WebP tối đa 10 MB.' : 'Choose a readable JPG, PNG or WebP up to 10 MB.');
    } finally { setPreparing(false); }
  };

  useEffect(() => {
    const slug = location.pathname.endsWith('/nails') ? 'nails' : new URLSearchParams(location.search).get('industry');
    const choice = specialties.find(item => item.slug === slug);
    if (choice) setDraft(d => d.category ? d : { ...d, category: choice.category });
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
    return m;
  }, [draft]);

  const publish = async () => {
    if (missing.length) {
      toast.error(`Please add: ${missing.join(', ')}`);
      return;
    }


    if (!isSignedIn || !user) {
      saveJobDraft(draft);
      setNeedsAccount(true);
      return;
    }

    if (publishing || preparing) return;
    setPublishing(true);
    let photoPath: string | undefined;
    try {
      let imageUrl: string | undefined;
      if (cover) {
        const bucket = supabase.storage.from('job-photos');
        const path = user.id + '/' + crypto.randomUUID() + '.jpg';
        const uploaded = await bucket.upload(path, cover.blob, { contentType: 'image/jpeg', upsert: false });
        if (uploaded.error) {
          toast.error(vi ? 'Chưa tải được ảnh. Hãy thử lại hoặc bỏ ảnh.' : 'Photo upload failed. Retry or remove the photo to continue.');
          return;
        }
        photoPath = path;
        imageUrl = bucket.getPublicUrl(path).data.publicUrl;
      }
      const { data, error } = await supabase
        .from('jobs')
        .insert({
          ...(imageUrl ? { image_url: imageUrl } : {}),
          title: draft.title.trim(),
          category: draft.category,
          location: draft.location.trim(),
          description: draft.description.trim(),
          vietnamese_description: draft.vietnameseDescription.trim() || null,
          compensation_type: 'negotiable',
          compensation_details: draft.compensationDetails.trim() || null,
          user_id: user.id,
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
        .select('id,title,location,compensation_details,image_url,status,created_at,expires_at,seed_tag')
        .single();

      if (error) {
        // Only remove a new upload on a definite rejected insert, never on a lost response.
        if (photoPath && /^(22|23|42)/.test(error.code)) await supabase.storage.from('job-photos').remove([photoPath]);
        throw error;
      }
      setCover(null);

      track('job_post_completed', { authed: true, job_id: data.id });
      track('free_job_published', { job_id: data.id });
      clearJobDraft();
      setPublished(data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      toast.error(vi ? 'Chưa xác nhận được tin. Hãy kiểm tra tin đã đăng trước khi thử lại.' : 'Could not confirm publication. Check My jobs before retrying.');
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
          <title>Job submission | EmviApp</title>
          <meta name="robots" content="noindex,follow" />
        </Helmet>
        <div className="container max-w-2xl mx-auto py-16 px-4">
          <Card className="text-center">
            <CardContent className="p-4 sm:p-8 space-y-6">
              <CheckCircle2 className="h-14 w-14 text-emerald-500 mx-auto" />
              <div>
                <h1 className="text-3xl font-semibold mb-2">{currentOpening(published) ? (vi ? 'Tin đã được đăng!' : 'Your job is live!') : (vi ? 'Đã nhận tin' : 'Job submitted')}</h1>
                <p className="text-muted-foreground">{published.title}</p>
              </div>
              <ShareOpening job={published} expanded />
              <div className="flex flex-col flex-wrap sm:flex-row gap-3 justify-center">
                <Button onClick={() => navigate(`/jobs/${published.id}`)}>View job</Button>
                <Button variant="outline" onClick={() => navigate('/my-jobs')}>
                  Manage my jobs
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setPublished(null);
                    setDraft(emptyJobDraft);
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
        <title>Post a Job — Free | EmviApp</title>
        <meta
          name="description"
          content="Post a beauty industry job for free on EmviApp. No payment, no credit card — reach nail techs, hair stylists, barbers and estheticians."
        />
      </Helmet>

      <PremiumServiceIntro service="hire" />
      <div id="premium-post-job-form" className="container max-w-2xl mx-auto py-10 px-4 scroll-mt-20">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-sm font-medium text-primary mb-3">
            <Sparkles className="h-4 w-4" /> Free during our growth stage
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold mb-2">Post a Job — Free</h1>
          <p className="text-muted-foreground">
            Takes about two minutes. No payment, no credit card. You only need an account when
            you publish.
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

            <SunshineWriter draft={draft} apply={copy => setDraft(d => ({...d,...copy}))} />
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
                <Label htmlFor="cname">Contact name</Label>
                <Input
                  id="cname"
                  value={draft.contactName}
                  onChange={(e) => update('contactName', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cphone">Phone</Label>
                <Input
                  id="cphone"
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

        <section className="mt-6 rounded-2xl border border-border bg-card p-4 sm:p-6" aria-labelledby="card-preview">
          <h2 id="card-preview" className="text-xl font-semibold">{vi ? 'Xem trước tin tuyển dụng' : 'Preview your listing'}</h2>
          <p className="my-3 text-sm text-muted-foreground">{vi ? 'Ảnh của tiệm sẽ hiển thị công khai. Nếu không có ảnh, tin sẽ dùng hình minh họa.' : 'Your business photo will be public. Without a photo, we’ll show a labeled illustration.'}</p>
          {isSignedIn ? <>
            <Label htmlFor="cover">{vi ? 'Ảnh tiệm (không bắt buộc)' : 'Business photo (optional)'} · JPG, PNG, WebP · 10 MB</Label>
            <input id="cover" className="mt-2 block min-h-11 w-full max-w-full text-sm file:mr-2 file:min-h-11 file:rounded-xl file:border-0 file:px-3"
              type="file" accept="image/jpeg,image/png,image/webp" disabled={preparing || publishing}
              onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void chooseCover(f); }} />
            {preparing && <p role="status">{vi ? 'Đang xử lý ảnh…' : 'Preparing photo…'}</p>}
            {cover && <Button type="button" disabled={publishing || preparing} variant="ghost" onClick={() => setCover(null)}>{vi ? 'Bỏ ảnh' : 'Remove photo'}</Button>}
          </> : <p>{vi ? 'Đăng nhập để thêm ảnh trước khi đăng tin.' : 'Sign in to add a photo before publishing.'}</p>}
          <div className="mx-auto mt-5 max-w-md">
            <JobCard preview localPhoto={cover?.url} job={{ id: 'preview', title: draft.title.trim() || (vi ? 'Tên công việc' : 'Your job title'),
              category: draft.category, location: draft.location.trim() || (vi ? 'Thành phố' : 'Your city'),
              description: draft.description.trim(), vietnamese_description: draft.vietnameseDescription.trim(),
              compensation_details: draft.compensationDetails, metadata: { salon_name: draft.salonName, employment_type: draft.employmentType } }} />
          </div>
        </section>
        {needsAccount && (
          <Alert className="mt-6">
            <AlertDescription className="space-y-3">
              <p className="font-medium">Your job is ready. Create a free account to publish it.</p>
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
            disabled={publishing || preparing || authLoading}
          >
            {publishing && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Publish job — Free
          </Button>
          <span className="text-sm text-muted-foreground">
            No payment, no credit card, no subscription.
          </span>
        </div>
      </div>
    </Layout>
  );
};

export default PostJobFree;
