import { Link } from 'react-router-dom';
import { MapPin, Briefcase, DollarSign, Users, Bookmark, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Job } from '@/lib/mock-data';
import { CompanyLogo } from '@/components/company-logo';
import { MatchScoreRing } from '@/components/match-score-ring';
import { DeadlineBadge } from '@/components/deadline-badge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatSalary, formatRelativeDate, formatNumber } from '@/lib/format';

const typeLabel: Record<string, string> = {
  'full-time': 'Full-time', 'part-time': 'Part-time', contract: 'Contract', internship: 'Internship',
};
const levelLabel: Record<string, string> = {
  entry: 'Entry', mid: 'Mid', senior: 'Senior', lead: 'Lead',
};

export function JobCard({ job, onToggleSave, isSaved }: { job: Job; onToggleSave?: (id: string) => void; isSaved?: boolean }) {
  return (
    <Link
      to={`/app/jobs/${job.id}`}
      className="group block rounded-xl border border-border bg-card p-5 transition-all duration-200 hover:border-primary/30 hover:shadow-md"
    >
      <div className="flex items-start gap-4">
        <CompanyLogo letter={job.logo} color={job.logoColor} />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-base font-semibold tracking-tight group-hover:text-primary transition-colors">
                {job.title}
              </h3>
              <p className="truncate text-sm text-muted-foreground">{job.company}</p>
            </div>
            <MatchScoreRing score={job.matchScore} size="sm" />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {job.location}</span>
            <span className="inline-flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" /> {typeLabel[job.type]}</span>
            <span className="inline-flex items-center gap-1"><DollarSign className="h-3.5 w-3.5" /> {formatSalary(job.salaryMin, job.salaryMax)}</span>
            <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {formatNumber(job.applicants)} applicants</span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {job.skills.slice(0, 4).map((s) => (
              <Badge key={s} variant="secondary" className="text-[10px] font-medium">{s}</Badge>
            ))}
            {job.skills.length > 4 && (
              <Badge variant="outline" className="text-[10px] font-medium">+{job.skills.length - 4}</Badge>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
            <div className="flex items-center gap-2">
              <DeadlineBadge deadline={job.deadline} />
              <span className="text-[11px] text-muted-foreground">{formatRelativeDate(job.postedDaysAgo)}</span>
              {job.featured && <Badge variant="default" className="text-[10px]">Featured</Badge>}
            </div>
            {onToggleSave && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={(e) => { e.preventDefault(); onToggleSave(job.id); }}
                aria-label={isSaved ? 'Unsave job' : 'Save job'}
              >
                <Bookmark className={cn('h-4 w-4', isSaved && 'fill-primary text-primary')} />
              </Button>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

export function JobCardCompact({ job }: { job: Job }) {
  return (
    <Link
      to={`/app/jobs/${job.id}`}
      className="group flex items-center gap-3 rounded-lg border border-border p-3 transition-all hover:border-primary/30 hover:bg-muted/30"
    >
      <CompanyLogo letter={job.logo} color={job.logoColor} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium group-hover:text-primary transition-colors">{job.title}</p>
        <p className="truncate text-xs text-muted-foreground">{job.company} · {job.location}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className={cn('text-xs font-semibold', job.matchScore >= 85 ? 'text-success' : job.matchScore >= 70 ? 'text-primary' : 'text-muted-foreground')}>
          {job.matchScore}%
        </span>
        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
    </Link>
  );
}
