import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Job } from '@/types/job';

import { useAuth } from '@/context/auth';
import { PUBLIC_JOB_COLUMNS } from '@/lib/jobs/publicJobColumns';

// Optional feature flag: if explicitly false, disable FOMO and show active to everyone
const getFomoEnabled = (): boolean | undefined => {
  try {
    const flag = (window as any)?.__env?.FOMO_LISTING_MODE;
    if (flag === false || flag === 'false') return false;
    if (flag === true || flag === 'true') return true;
  } catch {}
  return undefined;
};

export function useOptimizedJobsData(params?: { isSignedIn: boolean; limit?: number }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [hasMore, setHasMore] = useState(true);
  
  // Stable reference tracking to prevent unnecessary re-renders
  const jobsMapRef = useRef<Map<string, Job>>(new Map());

  const { isSignedIn: authSignedIn } = useAuth();
  const inputLimit = params?.limit ?? 50;
  const fomoEnabled = getFomoEnabled();
  const effectiveSignedIn = fomoEnabled === false ? true : (params?.isSignedIn ?? authSignedIn);

  // Guards to avoid double-fetch/subscriptions in React Strict Mode
  const initRef = useRef(false);
  const channelRef = useRef<any>(null);

  const isStale = (job: Job) => {
    const now = Date.now();
    const cutoff = now - 30 * 24 * 60 * 60 * 1000; // 30 days
    const createdAt = job.created_at ? new Date(job.created_at).getTime() : 0;
    const expiresAt = job.expires_at ? new Date(job.expires_at as any).getTime() : null;
    if (expiresAt) return expiresAt <= now;
    return createdAt <= cutoff;
  };

  const fetchJobs = useCallback(async () => {
    try {
      setError('');
      setLoading(true);

      const nowISO = new Date().toISOString();
      const thirtyDaysAgoISO = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

      let query = (supabase as any)
        .from('jobs')
        .select(PUBLIC_JOB_COLUMNS)
        .eq('status' as any, 'active')
        .is('seed_tag', null);

      // Always show active / fresh jobs for everyone
      query = query
        .or(`expires_at.gt.${nowISO},and(expires_at.is.null,created_at.gt.${thirtyDaysAgoISO})`)
        .order('pricing_tier' as any, { ascending: false })
        .order('created_at' as any, { ascending: false })
        .limit(inputLimit);

      const { data, error: fetchError } = await query;

      if (fetchError) {
        console.error('Error fetching jobs:', fetchError);
        setError(fetchError.message);
        return;
      }

      const transformedJobs = (data || []).map((job: any): Job => ({
        ...job, // Only PUBLIC_JOB_COLUMNS, including the listing photos and Vietnamese title.
        salary_range: job.compensation_details,
        pricing_tier: job.pricing_tier || 'free',
      }));

      // Update jobs using stable references to prevent scroll jumping
      setJobs(prevJobs => {
        const newJobsMap = new Map<string, Job>();
        transformedJobs.forEach(job => newJobsMap.set(job.id, job));
        
        // Check if jobs actually changed to prevent unnecessary updates
        const hasChanges = prevJobs.length !== transformedJobs.length || 
          prevJobs.some(job => {
            const newJob = newJobsMap.get(job.id);
            return !newJob || JSON.stringify(job) !== JSON.stringify(newJob);
          });
        
        if (!hasChanges) {
          return prevJobs; // Keep same reference if no changes
        }
        
        jobsMapRef.current = newJobsMap;
        return transformedJobs;
      });
      console.log(`✅ [OPTIMIZED-JOBS] Loaded ${transformedJobs.length} active jobs`);
      
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }, [effectiveSignedIn, inputLimit]);

  const refresh = useCallback(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Initial load
  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;
    fetchJobs();
  }, [fetchJobs]);

  // Real-time subscriptions for new jobs (with WebSocket guards)
  useEffect(() => {
    // Guard against insecure contexts (iOS PWA/in-app browsers)
    const isSecureForWebSocket = typeof window !== 'undefined' && 
                                window.isSecureContext && 
                                'WebSocket' in window;
    
    const isStandalone = typeof window !== 'undefined' && 
                        (window.matchMedia('(display-mode: standalone)').matches || 
                         (window.navigator as any).standalone);
    
    // Skip realtime in insecure contexts to prevent crashes
    if (!isSecureForWebSocket || isStandalone) {
      console.log('🚫 [OPTIMIZED-JOBS] Skipping realtime subscriptions (insecure context or PWA)');
      return;
    }

    // Ensure we don't create duplicate channels in Strict Mode
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    try {
      const channel = supabase
        .channel('jobs_channel')
        // Reload the public projection so private fields and seeded rows never enter the feed.
        .on('postgres_changes', { event: '*', schema: 'public', table: 'jobs' }, () => {
          void fetchJobs();
        })
        .subscribe();

      channelRef.current = channel;
      console.log('✅ [OPTIMIZED-JOBS] Realtime subscriptions established');
    } catch (error) {
      console.warn('⚠️ [OPTIMIZED-JOBS] Failed to establish realtime subscriptions:', error);
      // Continue with HTTP-only mode, don't crash
    }

    return () => {
      if (channelRef.current) {
        try {
          supabase.removeChannel(channelRef.current);
        } catch (error) {
          console.warn('⚠️ [OPTIMIZED-JOBS] Error cleaning up realtime:', error);
        }
        channelRef.current = null;
      }
    };
  }, [fetchJobs]);

  return {
    jobs,
    loading,
    initialLoading: loading,
    error,
    hasMore,
    loadMore: async () => {}, // Placeholder for pagination
    refresh,
    cacheSize: jobs.length,
    cacheKey: `${effectiveSignedIn ? 'jobs:authed' : 'jobs:public'}:${inputLimit}`
  };
}
