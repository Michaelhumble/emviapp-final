import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { PRIMARY_JOURNEYS } from '@/config/primaryJourneys';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import Layout from '@/components/layout/Layout';

const copy = {
  artists: ['Artist directory', 'Danh sách thợ'],
  community: ['Community', 'Cộng đồng'],
  bookings: ['New appointments', 'Đặt lịch mới'],
};

export default function PausedPage({ page }: { page: keyof typeof copy }) {
  const vi = useLanguagePreference() === 'vi';
  const title = copy[page][vi ? 1 : 0];
  return <Layout><section className="mx-auto max-w-2xl px-5 py-16">
    <Helmet><title>{title} | EmviApp</title><meta name="robots" content="noindex,follow" /></Helmet>
    <h1 className="pearl-display text-4xl">{title}</h1>
    <p className="my-5 text-muted-foreground">{vi ? 'Mục này đang tạm đóng. Bạn vẫn có thể tìm việc hoặc đăng tin tuyển thợ miễn phí.' : 'This section is paused. You can still browse openings or post a job for free.'}</p>
    <div className="flex flex-wrap gap-3">
      {PRIMARY_JOURNEYS.filter(item => ['findJob', 'hireTalent'].includes(item.key)).map(item =>
        <Link key={item.key} to={item.path} className="rounded-xl border border-border bg-card px-5 py-3 font-medium text-primary">{vi ? item.vi : item.en}</Link>)}
    </div>
    {page === 'bookings' && <Link className="mt-6 inline-block underline" to="/my-bookings">{vi ? 'Xem lịch hẹn đã đặt' : 'View existing appointments'}</Link>}
  </section></Layout>;
}
