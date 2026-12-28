import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';

/** Presentation only; posting forms and access checks stay at their existing destinations. */
export default function PremiumServiceIntro({ service }: { service: 'hire' | 'sell' }) {
  const vi = useLanguagePreference() === 'vi';
  const hire = service === 'hire';
  return <section className="premium-service-intro" aria-label={vi ? 'Giới thiệu dịch vụ' : 'Service introduction'}>
    <img src={hire ? '/lovable-uploads/e030bd9f-ee46-4d04-978e-3cb813d7616c.png' : '/lovable-uploads/e84078f4-339e-4231-b027-e8cd67c8e4ae.png'} alt={vi ? 'Dịch vụ làm đẹp trong tiệm' : 'Beauty professional at work'} width={1920} height={1280} />
    <div><p className="premium-eyebrow">{vi ? 'CHẶNG ĐƯỜNG MỚI BẮT ĐẦU TỪ ĐÂY' : 'YOUR NEXT CHAPTER STARTS HERE'}</p><h2>{hire ? vi ? 'Tuyển thợ' : 'Hire Talent' : vi ? 'Sang tiệm' : 'Sell a Salon'}</h2><p>{hire ? vi ? 'Tìm người có tay nghề cho tiệm của bạn.' : 'Find skilled professionals for your team.' : vi ? 'Tự tin bước sang chặng đường mới.' : 'Start your next chapter with confidence.'}</p>
      {hire ? <Button onClick={() => document.getElementById('premium-post-job-form')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>{vi ? 'Đăng tin tuyển thợ' : 'Post a Job'}</Button> : <Button asChild variant="outline"><Link to="/salon-worth">{vi ? 'Ước tính giá trị tiệm' : 'Estimate Salon Value'}</Link></Button>}
    </div>
  </section>;
}
