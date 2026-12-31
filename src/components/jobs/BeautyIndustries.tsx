import { Link } from 'react-router-dom';
import { ArrowUpRight, Droplets, Eye, Flower2, Palette, Scissors, Sparkles, PenTool, Store } from 'lucide-react';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';

export const industries = [
  { id: 'nails', en: 'Nails', vi: 'Nail', icon: Sparkles, aliases: ['nail','nail-tech','nail-technician','manicurist','pedicurist'] },
  { id: 'hair', en: 'Hair', vi: 'Tóc', icon: Scissors, aliases: ['hairstylist','hair-stylist','hairdresser'] },
  { id: 'barber', en: 'Barber', vi: 'Tóc nam', icon: Store, aliases: ['barbering','barbers'] },
  { id: 'massage', en: 'Massage', vi: 'Massage', icon: Flower2, aliases: ['massage-therapist','massage-therapy'] },
  { id: 'skincare', en: 'Skincare', vi: 'Chăm sóc da', icon: Droplets, aliases: ['skin-care','esthetician','facial','facial-skincare'] },
  { id: 'makeup', en: 'Makeup', vi: 'Trang điểm', icon: Palette, aliases: ['make-up','makeup-artist'] },
  { id: 'brows-lashes', en: 'Brows & Lashes', vi: 'Chân mày & mi', icon: Eye, aliases: ['brows','lashes','lash','brow','lash-tech','lash-artist','brows-and-lashes'] },
  { id: 'tattoo', en: 'Tattoo', vi: 'Xăm nghệ thuật', icon: PenTool, aliases: ['tattoos','tattoo-artist'] },
];

export function industryFor(value?: string | null) {
  const key = value?.trim().toLowerCase().replace(/[^a-z]+/g, '-') || '';
  return industries.find(item => item.id === key || item.aliases.includes(key));
}

export function BeautyCategories() {
  const vi = useLanguagePreference() === 'vi';
  return <nav aria-label={vi ? 'Tìm việc theo nghề' : 'Browse by specialty'} className="grid grid-cols-2 gap-3 md:grid-cols-4">
    {industries.map(({id, icon: Icon, en, vi: label}, index) =>
      <Link key={id} to={'/jobs?industry=' + id + '#jobs-section'}
        className="group relative isolate overflow-hidden rounded-2xl border border-border bg-card p-4 text-left shadow-sm transition hover:border-primary focus-visible:ring-2 focus-visible:ring-primary sm:p-5">
        <div aria-hidden className={'absolute -right-8 -top-10 -z-10 size-32 rounded-full ' + (index % 2 ? 'bg-muted' : 'bg-primary/5')} />
        <span className="flex items-start justify-between text-primary"><Icon size={28} strokeWidth={1.6}/><ArrowUpRight size={18}/></span>
        <span className="mt-5 block font-semibold text-foreground">{vi ? label : en}</span>
      </Link>)}
  </nav>;
}
