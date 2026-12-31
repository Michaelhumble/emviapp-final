import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/context/auth';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { hiringLink } from '@/lib/jobs/visitor';

type Props<T> = {
  title: string;
  back?: string;
  read: (userId: string) => Promise<T>;
  children: (data: T, refresh: () => void) => React.ReactNode;
};

// Keep private results in the mounted view only. Switching account or route discards them.
export function Inbox<T>(props: Props<T>) {
  const { user, isSignedIn, loading } = useAuth();
  const { pathname } = useLocation();
  const vi = useLanguagePreference() === 'vi';
  return <Layout>
    <Helmet><title>{props.title} | EmviApp</title><meta name="robots" content="noindex,nofollow" /></Helmet>
    <section className="mobile-inbox mx-auto w-full max-w-3xl space-y-4 break-words px-4 py-4 sm:space-y-6 sm:px-5 sm:py-10">
      <Link to={props.back || '/dashboard'} className="text-sm font-medium text-primary">← {props.back ? (vi ? 'Tin đã đăng' : 'My jobs') : (vi ? 'Tài khoản' : 'My account')}</Link>
      <h1 className="pearl-display text-3xl sm:text-4xl">{props.title}</h1>
      {loading ? <p role="status">{vi ? 'Đang tải…' : 'Loading…'}</p>
        : !isSignedIn || !user?.id ? <Button asChild><Link to={hiringLink('/signin', pathname)}>{vi ? 'Đăng nhập để tiếp tục' : 'Sign in to continue'}</Link></Button>
        : <Results {...props} key={user.id + pathname} userId={user.id} vi={vi} />}
    </section>
  </Layout>;
}

function Results<T>({ read, children, userId, vi }: Props<T> & { userId: string; vi: boolean }) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ data: T } | 'failed' | 'loading'>('loading');
  const refresh = () => { setState('loading'); setAttempt(n => n + 1); };
  useEffect(() => {
    let active = true;
    read(userId).then(data => { if (active) setState({ data }); },
      () => { if (active) setState('failed'); });
    return () => { active = false; };
  }, [read, userId, attempt]);
  if (state === 'loading') return <p role="status">{vi ? 'Đang tải…' : 'Loading…'}</p>;
  if (state === 'failed') return <div role="alert" className="space-y-3">
    <p>{vi ? 'Chưa tải được dữ liệu. Vui lòng thử lại.' : 'We couldn’t load this information.'}</p>
    <Button variant="outline" onClick={refresh}>{vi ? 'Thử lại' : 'Try again'}</Button>
  </div>;
  return <>{children(state.data, refresh)}</>;
}
