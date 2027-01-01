import { reviewedJobs } from '@/lib/marketplace/reviewApi';
import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Job } from '@/types/job';
import { useAuth } from '@/context/auth';
import { PUBLIC_JOB_COLUMNS } from '@/lib/jobs/publicJobColumns';
import { freshnessFilter, preparePublicFeed } from '@/lib/jobs/publicJobFeed';

const REFRESH_INTERVAL_MS = 60_000;

export function useOptimizedJobsData(params?: { isSignedIn?: boolean; limit?: number }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isSignedIn: authSignedIn } = useAuth();
  const inputLimit = params?.limit ?? 50;
  const effectiveSignedIn = params?.isSignedIn ?? authSignedIn;
  const requestRef = useRef<AbortController | null>(null);

  const fetchJobs = useCallback(async (showLoading = false) => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    const now = Date.now();
    if (showLoading) setLoading(true);
    setError('');
    try {
      // Public projected data only. Never subscribe to or merge raw row payloads.
      const { data, error: fetchError } = await (supabase as any)
        .from('jobs')
        .select(PUBLIC_JOB_COLUMNS)
        .eq('status', 'active')
        .is('seed_tag', null)
        .lte('created_at', new Date(now).toISOString())
        .or(freshnessFilter(now))
        .order('pricing_tier', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(inputLimit)
        .abortSignal(controller.signal);

      if (controller.signal.aborted || requestRef.current !== controller) return;
      if (fetchError) throw fetchError;
      const nextJobs: Job[] = preparePublicFeed(await reviewedJobs(data || []));
      if (controller.signal.aborted || requestRef.current !== controller) return;
      setJobs(previous => JSON.stringify(previous) === JSON.stringify(nextJobs) ? previous : nextJobs);
    } catch {
      if (controller.signal.aborted || requestRef.current !== controller) return;
      // Do not present an outdated snapshot as current following a failed refresh.
      setJobs([]);
      setError('Unable to refresh current jobs. Please try again.');
    } finally {
      if (!controller.signal.aborted && requestRef.current === controller) {
        requestRef.current = null;
        setLoading(false);
      }
    }
  }, [inputLimit, effectiveSignedIn]);

  const refresh = useCallback(() => fetchJobs(true), [fetchJobs]);
  useEffect(() => {
    setJobs([]);
    void fetchJobs(true);
    // Refresh on a visible tab instead of receiving privileged change payloads.
    const refreshVisible = () => {
      if (document.visibilityState === 'visible' && !requestRef.current) void fetchJobs(false);
    };
    const interval = window.setInterval(refreshVisible, REFRESH_INTERVAL_MS);
    document.addEventListener('visibilitychange', refreshVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', refreshVisible);
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, [fetchJobs]);

  return {
    jobs, loading, initialLoading: loading, error,
    hasMore: false, loadMore: async () => {}, // No pagination implemented; do not advertise it.
    refresh, cacheSize: jobs.length,
    cacheKey: `${effectiveSignedIn ? 'jobs:authed' : 'jobs:public'}:${inputLimit}`
  };
}
