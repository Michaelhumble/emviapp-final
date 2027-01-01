import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';
import { Button } from '@/components/ui/button';
import {
  nailSalonImages, hairSalonImages, barberShopImages, tattooStudioImages,
  makeupStudioImages, skincareClinicImages, eyebrowLashImages, massageStudioImages,
} from '@/utils/beautyExchangeImages';

const collectionKeys = ['nails','hair','skincare','barber','brows-lashes','makeup','massage','tattoo'] as const;
const collections = [
  ['Nail salons', 'Tiệm nail', nailSalonImages],
  ['Hair salons', 'Tiệm tóc', hairSalonImages],
  ['Skincare', 'Chăm sóc da', skincareClinicImages],
  ['Barbershops', 'Tiệm tóc nam', barberShopImages],
  ['Brows & lashes', 'Chân mày & mi', eyebrowLashImages],
  ['Makeup studios', 'Trang điểm', makeupStudioImages],
  ['Massage studios', 'Tiệm massage', massageStudioImages],
  ['Tattoo studios', 'Tiệm xăm', tattooStudioImages],
] as const;

function PhotoSeries({ label, images, vi, start }: {
  label: string; images: readonly string[]; vi: boolean; start: number;
}) {
  const [position, setPosition] = useState(start);
  const [failed, setFailed] = useState<string[]>([]);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const available = images.filter(src => !failed.includes(src));
  if (!available.length) return null;
  const index = position % available.length;
  const src = available[index];
  const move = (by: number) => setPosition(i => (i + by + available.length) % available.length);
  return <figure aria-label={label} className="relative isolate m-0 aspect-[5/4] min-w-0 overflow-hidden rounded-3xl bg-foreground text-white shadow-sm lg:aspect-[4/3]"
    onTouchStart={e => {
      const t = e.touches[0];
      touch.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
    }}
    onTouchCancel={() => { touch.current = null; }}
    onTouchEnd={e => {
      const initial = touch.current;
      touch.current = null;
      if (!initial || !e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - initial.x;
      const dy = e.changedTouches[0].clientY - initial.y;
      if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
    }}>
    <img key={src} src={src} loading="lazy" decoding="async" alt={vi ? 'Ảnh minh họa ' + label : label + ' inspiration'}
      onError={() => setFailed(prev => [...prev, src])}
      className="absolute inset-0 h-full w-full object-cover" />
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
    <span className="absolute left-4 top-4 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white">
      {vi ? 'Ảnh gợi ý' : 'Inspiration'}
    </span>
    <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 sm:p-5">
      <div className="min-w-0 text-white">
        <div aria-live="polite" aria-atomic="true" className="mb-1 text-xs font-semibold tracking-widest tabular-nums">
          {String(index + 1).padStart(2, '0')} / {String(available.length).padStart(2, '0')}
        </div>
        <span className="font-playfair text-2xl font-semibold leading-tight sm:text-3xl">{label}</span>
      </div>
      {available.length > 1 && <div className="flex shrink-0 gap-1.5">
        {[-1, 1].map(by => <button key={by} type="button" onClick={() => move(by)}
          aria-label={label + ' · ' + (by < 0 ? (vi ? 'Ảnh trước' : 'Previous photo') : (vi ? 'Ảnh tiếp theo' : 'Next photo'))}
          className="flex h-11 w-11 touch-manipulation items-center justify-center rounded-full border border-white/60 bg-black/50 text-white hover:bg-black/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
          {by < 0 ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
        </button>)}
      </div>}
    </figcaption>
  </figure>;
}

export default function SalonInspiration({ sale = false, start = 0, only }: { sale?: boolean; start?: number; only?: typeof collectionKeys[number] }) {
  const vi = useLanguagePreference() === 'vi';
  const heading = sale ? (vi ? 'Để tiệm mình tỏa sáng ở đây' : 'Your salon belongs here')
    : (vi ? 'Ai sẽ ngồi vào chiếc ghế kế bên bạn?' : 'Who’s joining your team next?');
  const action = sale ? (vi ? 'Đăng tin sang tiệm' : 'List your salon') : (vi ? 'Đăng tin tuyển thợ' : 'Post a job');
  return <section className="my-10 min-w-0" aria-label={heading}>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <div className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">{vi ? 'Góc cảm hứng' : 'The inspiration gallery'}</div>
        <h2 className="font-playfair text-3xl font-semibold leading-tight text-foreground sm:text-4xl">{heading}</h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">{sale
          ? (vi ? 'Đăng vài tấm hình góc bạn thương nhất trong tiệm. Biết đâu đó là nơi người khác đang mơ ước.' : 'Show the corner of your salon you love most. It might be just what the next owner is looking for.')
          : (vi ? 'Cho thợ thấy chỗ làm, kể một chút về đồng nghiệp và tay nghề tiệm đang cần.' : 'Share a photo of the workspace, introduce the team and tell artists what you need.')}</p>
        <p className="mt-2 text-sm text-muted-foreground">{vi ? 'Đây là ảnh minh họa. Các tiệm trong ảnh không đăng tin tại đây.' : 'These photos are for inspiration only. They don’t represent current listings.'}</p>
      </div>
      <Button asChild className="min-h-12 rounded-full px-6"><Link to={sale ? '/sell-salon' : only ? '/post-job?industry=' + only : '/post-job'}>{action}<ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
    </div>
    <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6">
      {collections.filter((_, index) => !only || collectionKeys[index] === only).map(([en, vn, images]) => <PhotoSeries key={en} label={vi ? vn : en} images={images} vi={vi} start={start} />)}
    </div>
  </section>;
}
