import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Job } from '@/types/job';
import { PUBLIC_JOB_COLUMNS } from '@/lib/jobs/publicJobColumns';
import { currentOpening } from '@/lib/jobs/visitor';

export function useOptimizedJobsData(params?: { isSignedIn: boolean; limit?: number }) {
  const step = params?.limit ?? 50;
  const [extra, setExtra] = useState(0);
  const limit = step + extra;
  const { data, isLoading, isFetching, isError, refetch } = useQuery({
    queryKey: ['visitor-openings', limit],
    queryFn: async () => {
      const now = Date.now();
      const { data, error } = await supabase.from('jobs').select(PUBLIC_JOB_COLUMNS)
        .eq('status', 'active').is('seed_tag', null)
        .or(`expires_at.gt.${new Date(now).toISOString()},and(expires_at.is.null,created_at.gt.${new Date(now - 30 * 86400000).toISOString()})`)
        .order('created_at', { ascending: false }).order('id').limit(limit + 1);
      if (error) throw error;
      return (data || []).filter(row => currentOpening(row, now)).map(row => ({
        ...row, salary_range: row.compensation_details, specialties: [],
      })) as unknown as Job[];
    },
    retry: 1, refetchInterval: 60000,
  });
  const refresh = useCallback(() => { void refetch(); }, [refetch]);
  useEffect(() => {
    if (!window.isSecureContext || !window.WebSocket) return;
    // Invalidate only. Never copy raw change payloads into the public list.
    const channel = supabase.channel('visitor-openings-' + Math.random())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'jobs' }, refresh)
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [refresh]);
  const jobs = (data ?? []).slice(0, limit).filter(row => currentOpening(row));
  return {
    jobs, loading: isLoading, initialLoading: isLoading, error: isError ? 'Unavailable' : '',
    hasMore: (data?.length ?? 0) > limit, refresh,
    loadMore: async () => { if (!isFetching) setExtra(n => n + step); },
    cacheSize: jobs.length, cacheKey: 'jobs:public:' + limit,
  };
}
