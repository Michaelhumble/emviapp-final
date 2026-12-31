import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Calendar, ClipboardList, Settings, User } from 'lucide-react';
import { useAuth } from '@/context/auth';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { PRIMARY_JOURNEYS } from '@/config/primaryJourneys';
import { accountMode } from './visibility';

export default function AccountHome({ mode }: { mode: 'salon' | 'artist' | 'customer' }) {
  const { loading, isSignedIn, user, userProfile, userRole } = useAuth();
  const vi = useLanguagePreference() === 'vi';
  if (loading) return <p className="p-6" role="status">{vi ? 'Đang tải…' : 'Loading…'}</p>;
  if (!isSignedIn || !user) return <Navigate replace to="/signin" />;
  if (accountMode(userRole) !== mode) return <Navigate replace to="/dashboard" />;
  const salon = mode === 'salon';
  const customer = mode === 'customer';
  const name = (salon && userProfile?.salon_name) || userProfile?.full_name;
  const title = salon ? (vi ? 'Quản lý tuyển dụng' : 'Hiring') : customer ? (vi ? 'Tài khoản' : 'My account') : (vi ? 'Việc làm của tôi' : 'My job search');
  const primary = PRIMARY_JOURNEYS.find(item => item.key === (salon ? 'hireTalent' : 'findJob'))!;
  const tools = [
    ...(salon ? [{ path: '/my-jobs', icon: ClipboardList, label: vi ? 'Tin tuyển dụng và ứng viên' : 'My jobs & applicants' }]
      : [{ path: '/my-applications', icon: ClipboardList, label: vi ? 'Đơn đã gửi' : 'My applications' }]),
    ...(customer ? [{ path: '/my-bookings', icon: Calendar, label: vi ? 'Lịch hẹn của tôi' : 'My appointments' }] : []),
    { path: '/profile/edit', icon: User, label: vi ? 'Chỉnh sửa hồ sơ' : 'Edit profile' },
    { path: '/settings', icon: Settings, label: vi ? 'Cài đặt tài khoản' : 'Account settings' },
  ];
  return <section className="mobile-account mx-auto w-full max-w-3xl px-5 py-6 sm:py-16">
    <Helmet><title>{title} | EmviApp</title><meta name="robots" content="noindex,nofollow" /></Helmet>
    <p className="break-words text-muted-foreground">{vi ? 'Xin chào' : 'Welcome back'}{name && ', ' + name}</p>
    <h1 className="pearl-display mb-5 mt-2 text-3xl sm:text-4xl">{title}</h1>
    <Link to={primary.path} className="flex items-center gap-3 rounded-2xl bg-primary p-4 sm:p-5 font-semibold text-primary-foreground">
      <primary.icon aria-hidden />{vi ? primary.vi : primary.en}<ArrowRight className="ml-auto" aria-hidden />
    </Link>
    <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
      {tools.map(item => <Link key={item.path} to={item.path} className="flex items-center gap-3 p-4 sm:p-5 font-medium hover:text-primary">
        <item.icon aria-hidden className="w-5 text-primary" />{item.label}<ArrowRight aria-hidden className="ml-auto w-4" />
      </Link>)}
    </div>
    <Link to="/contact" className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-primary lg:hidden">
      {vi ? 'Liên hệ hỗ trợ' : 'Get help'}
    </Link>
  </section>;
}
