import { Link } from 'react-router-dom';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';

export default function BookingPaused() {
  const vi = useLanguagePreference() === 'vi';
  return (
    <section className="mx-auto max-w-lg px-6 py-16 text-center">
      <h1 className="text-3xl font-semibold text-foreground">
        {vi ? 'Tạm ngưng đặt lịch' : 'Online booking is paused'}
      </h1>
      <p className="my-5 text-muted-foreground">
        {vi ? 'Bạn vẫn có thể xem hồ sơ thợ hoặc tìm việc trên EmviApp.' :
          'You can still explore artist profiles or look for a job on EmviApp.'}
      </p>
      <Link className="inline-flex min-h-12 items-center rounded-xl bg-primary px-5 text-primary-foreground" to="/artists">
        {vi ? 'Xem hồ sơ thợ' : 'Browse artists'}
      </Link>
      <Link className="mx-auto mt-2 flex min-h-12 w-fit items-center underline" to="/jobs">
        {vi ? 'Tìm việc làm' : 'Find a job'}
      </Link>
    </section>
  );
}
