import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/context/auth';
import { supabase } from '@/integrations/supabase/client';
import { track } from '@/lib/telemetry';
import {
  ApplicationDraft,
  emptyApplicationDraft,
  loadApplicationDraft,
  saveApplicationDraft,
  clearApplicationDraft,
  markPendingApplication,
} from '@/lib/jobs/applicationDraft';

interface ApplyFreeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobId: string;
  jobTitle: string;
}

const ApplyFreeDialog: React.FC<ApplyFreeDialogProps> = ({ open, onOpenChange, jobId, jobTitle }) => {
  const vi = useLanguagePreference() === 'vi';
  const { user, isSignedIn } = useAuth();
  const [draft, setDraft] = useState<ApplicationDraft>(
    () => loadApplicationDraft(jobId) ?? emptyApplicationDraft(jobId)
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const started = React.useRef(false);

  useEffect(() => {
    if (!open || started.current) return;
    started.current = true;
    track('application_started', { job_id: jobId, authed: !!isSignedIn });
  }, [open, jobId, isSignedIn]);

  // Persist the draft as it is typed (client-side only).
  useEffect(() => {
    if (submitted) return;
    saveApplicationDraft(draft);
  }, [draft, submitted]);

  // Check for an existing application once signed in.
  useEffect(() => {
    const check = async () => {
      if (!open || !isSignedIn || !user?.id) return;
      const { data } = await (supabase as any)
        .from('job_applications')
        .select('id')
        .eq('job_id', jobId)
        .eq('applicant_id', user.id)
        .maybeSingle();
      if (data) setAlreadyApplied(true);
    };
    check();
  }, [open, isSignedIn, user?.id, jobId]);

  const update = (key: 'message' | 'phone', value: string) => {
    setDraft((d) => ({ ...d, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!isSignedIn || !user?.id) {
      markPendingApplication(jobId);
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await (supabase as any).from('job_applications').insert({
        job_id: jobId,
        applicant_id: user.id,
        cover_letter: draft.message.trim() || null,
        phone: draft.phone.trim() || null,
        status: 'submitted',
      });

      if (error) {
        if ((error as any).code === '23505') {
          setAlreadyApplied(true);
          return;
        }
        throw error;
      }

      clearApplicationDraft(jobId);
      setSubmitted(true);
      track('application_submitted', { job_id: jobId });
    } catch (e: any) {
      console.error('[apply] failed', e);
      toast.error(vi ? 'Chưa gửi được đơn. Vui lòng thử lại.' : 'Could not send your application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const signInHref = `/signin?redirect=${encodeURIComponent(`/jobs/${jobId}`)}`;
  const signUpHref = `/signup?redirect=${encodeURIComponent(`/jobs/${jobId}`)}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{submitted ? (vi ? 'Đã gửi đơn' : 'Application sent') : (vi ? 'Ứng tuyển miễn phí' : 'Apply free')}</DialogTitle>
          <DialogDescription>
            {jobTitle}
          </DialogDescription>
        </DialogHeader>

        {submitted ? (
          <div className="space-y-4">
            <Alert>
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>
                {vi ? 'Đã gửi đơn đến tiệm. Bạn có thể theo dõi trạng thái trong mục Đơn đã gửi.' : 'Your application was sent to the salon. Check My applications for updates.'}
              </AlertDescription>
            </Alert>
            <Button asChild className="w-full">
              <Link to="/my-applications">{vi ? 'Xem đơn đã gửi' : 'View my applications'}</Link>
            </Button>
          </div>
        ) : alreadyApplied ? (
          <div className="space-y-4">
            <Alert>
              <AlertDescription>{vi ? 'Bạn đã ứng tuyển vị trí này.' : 'You already applied to this job.'}</AlertDescription>
            </Alert>
            <Button asChild variant="outline" className="w-full">
              <Link to="/my-applications">{vi ? 'Xem đơn đã gửi' : 'View my applications'}</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="apply-message">{vi ? 'Lời nhắn cho tiệm' : 'Short message to the salon'}</Label>
              <Textarea
                id="apply-message"
                rows={4}
                placeholder={vi ? 'Chào anh chị, em làm nail được 3 năm và có thể bắt đầu từ tuần sau.' : 'Hi! I have three years of nail experience and can start next week.'}
                value={draft.message}
                onChange={(e) => update('message', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="apply-phone">{vi ? 'Số điện thoại cho tiệm (không bắt buộc)' : 'Phone for the salon (optional)'}</Label>
              <Input
                id="apply-phone"
                inputMode="tel"
                placeholder="(555) 123-4567"
                value={draft.phone}
                onChange={(e) => update('phone', e.target.value)}
              />
            </div>

            {isSignedIn ? (
              <Button className="w-full" onClick={handleSubmit} disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {vi ? 'Đang gửi…' : 'Sending…'}
                  </>
                ) : (
                  vi ? 'Gửi đơn miễn phí' : 'Send application free'
                )}
              </Button>
            ) : (
              <div className="space-y-3">
                <Alert>
                  <AlertDescription>
                    {vi ? 'Đăng nhập hoặc tạo tài khoản miễn phí để gửi đơn. Dùng cùng trình duyệt để tiếp tục.' : 'Sign in or create a free account to send your application. Continue in this browser to resume your draft.'}
                  </AlertDescription>
                </Alert>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button asChild className="flex-1" onClick={() => markPendingApplication(jobId)}>
                    <a href={signUpHref}>{vi ? 'Tạo tài khoản miễn phí' : 'Create free account'}</a>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="flex-1"
                    onClick={() => markPendingApplication(jobId)}
                  >
                    <a href={signInHref}>{vi ? 'Đăng nhập' : 'Sign in'}</a>
                  </Button>
                </div>
              </div>
            )}
            <p className="text-xs text-muted-foreground text-center">
              {vi ? 'Ứng tuyển trên EmviApp hoàn toàn miễn phí.' : 'Applying on EmviApp is free.'}
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ApplyFreeDialog;
