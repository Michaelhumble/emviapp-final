import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Job } from '@/types/job';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { MapPin, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { getStableKey } from '@/utils/getStableKey';
import { JobCover } from '@/components/marketplace/JobCover';
import { useLanguagePreference } from '@/hooks/useLanguagePreference';


interface JobCardProps {
  job: Job;
  onRenew?: (job: Job) => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onRenew }) => {
  const navigate = useNavigate();
  const vi = useLanguagePreference() === 'vi';
  const detailPath = `/jobs/${encodeURIComponent(job.id)}`;
  
  const formatSalary = (salary: any) => {
    if (typeof salary === 'number') return `$${salary.toLocaleString()}`;
    if (typeof salary === 'string') return salary;
    if (salary?.min && salary?.max) return `$${salary.min.toLocaleString()} - $${salary.max.toLocaleString()}`;
    return job.compensation_type || '';
  };

  const getPriorityBadge = (tier: string) => {
    const tiers = {
      'diamond': { label: 'Diamond', color: 'bg-purple-600 text-white' },
      'gold': { label: 'Gold', color: 'bg-yellow-500 text-white' },
      'premium': { label: 'Premium', color: 'bg-blue-600 text-white' },
      'free': { label: vi ? 'Thông thường' : 'Standard', color: 'bg-gray-500 text-white' }
    };
    
    const config = tiers[tier as keyof typeof tiers] || tiers.free;
    return (
      <Badge className={`${config.color} text-xs font-semibold`}>
        {config.label}
      </Badge>
    );
  };

  // Derive expired state for pill rendering
  const now = new Date();
  const createdAt = job.created_at ? new Date(job.created_at) : new Date(0);
  const expiresAt = job.expires_at ? new Date(job.expires_at as any) : null;
  const activeWindow = new Date(createdAt.getTime() + 30 * 24 * 60 * 60 * 1000);
  const isActive = job.status === 'active' && ((expiresAt && expiresAt > now) || (!expiresAt && activeWindow > now));
  const isExpired = !isActive;

  return (
    <Card 
      className="emvi-job-card flex h-full min-w-0 flex-col border border-border bg-card transition-shadow duration-200 md:hover:shadow-lg"
      data-job-id={job.id}
    >
      <JobCover job={job} />
      <CardHeader className="p-4 pb-3 sm:p-6 sm:pb-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="break-words text-lg font-semibold leading-snug text-foreground">
              {vi && job.vietnamese_title ? job.vietnamese_title : job.title}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {isExpired && (
              <Badge variant="secondary" className="bg-muted text-foreground/70 text-[10px] px-2 py-0.5 rounded-full">
                Expired
              </Badge>
            )}
            {job.pricing_tier && job.pricing_tier !== 'free' && getPriorityBadge(job.pricing_tier)}
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
          <div className="flex min-w-0 items-center gap-1">
            <MapPin className="h-4 w-4 shrink-0" />
            <span className="break-words">{job.location || 'Location TBD'}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 px-4 py-2 sm:px-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-green-600">

              <span className="font-semibold">{formatSalary(job.compensation_details || job.salary_range)}</span>
            </div>
          </div>

          {job.description && (
            <p className="line-clamp-3 break-words text-sm text-muted-foreground">
              {vi && job.vietnamese_description ? job.vietnamese_description : job.description}
            </p>
          )}

          {job.specialties && job.specialties.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {job.specialties.slice(0, 3).map((skill, index) => (
                <Badge key={getStableKey({skill, index}, 'specialty')} variant="secondary" className="text-xs">
                  {skill}
                </Badge>
              ))}
              {job.specialties.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{job.specialties.length - 3} more
                </Badge>
              )}
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="mt-auto border-t p-4 sm:p-6 sm:pt-3">
        <div className="w-full space-y-3">
          <p className="text-sm text-muted-foreground">{vi ? 'Ứng tuyển miễn phí trên EmviApp.' : 'Apply free through EmviApp.'}</p>
          <div className="grid w-full grid-cols-2 gap-2">
            <Button 
              className="min-h-12 w-full px-2 touch-manipulation" 
              size="sm"
              onClick={() => navigate(detailPath, { state: { fromGlobalJobs: true } })}
            >
              {vi ? 'Chi tiết' : 'View Details'}
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              className="min-h-12 w-full px-2 touch-manipulation"
              disabled={isExpired}
              onClick={() => navigate(detailPath + "?apply=1", { state: { fromGlobalJobs: true } })}
            >
              {vi ? 'Ứng tuyển' : 'Apply'}
            </Button>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
};
