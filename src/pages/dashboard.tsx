import { Link } from 'react-router-dom';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  Briefcase, Send, Phone, Trophy, ArrowRight,
  Clock, Target, Sparkles, Compass,
} from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/stat-card';
import { CompanyLogo } from '@/components/company-logo';
import { MatchScoreRing } from '@/components/match-score-ring';
import { DeadlineBadge } from '@/components/deadline-badge';
import { JobCardCompact } from '@/components/job-card';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { stageLabels, stageOrder, stageColors } from '@/lib/mock-data';
import { deadlineLabel } from '@/lib/format';
import { useOfferForgeData } from '@/hooks/use-offerforge';

const tooltipStyle = {
  backgroundColor: 'hsl(var(--popover))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '0.5rem',
  fontSize: '12px',
  color: 'hsl(var(--popover-foreground))',
};

const applicationTrend = Array.from({ length: 14 }, (_, i) => ({
  day: i + 1,
  applications: Math.round(2 + Math.sin(i / 2) * 2 + i * 0.3),
  interviews: Math.round(Math.max(0, Math.sin(i / 3) + i * 0.1)),
}));

const activityIcon = {
  application: Send, interview: Phone, offer: Trophy, deadline: Clock, job: Briefcase,
};

export default function DashboardPage() {
  const { profile, jobs, applications, activityFeed, getJobById } = useOfferForgeData();

  const totalApplications = applications.length;
  const interviewsCount = applications.filter((a) => a.stage === 'interview').length;
  const offersCount = applications.filter((a) => a.stage === 'offer').length;
  const avgMatchScore = jobs.length
    ? Math.round(jobs.reduce((acc, j) => acc + j.matchScore, 0) / jobs.length)
    : 0;

  const stageCounts = stageOrder.map((stage) => ({
    stage,
    count: applications.filter((a) => a.stage === stage).length,
  }));
  const activeApps = applications.filter((a) => a.stage !== 'rejected' && a.stage !== 'saved');
  const upcomingDeadlines = applications
    .filter((a) => a.deadline && deadlineLabel(a.deadline).soon)
    .sort((a, b) => (a.deadline! > b.deadline! ? 1 : -1))
    .slice(0, 4);
  const recommended = [...jobs].sort((a, b) => b.matchScore - a.matchScore).slice(0, 4);

  return (
    <DashboardLayout>
      <PageHeader title={`Welcome back, ${profile.name.split(' ')[0]}`} description="Here's your job search at a glance.">
        <Button size="sm" asChild>
          <Link to="/app/jobs"><Compass /> Discover jobs</Link>
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Applications" value={String(totalApplications)} icon={<Briefcase className="h-5 w-5" />} accent="primary" />
        <StatCard label="Interviews" value={String(interviewsCount)} icon={<Phone className="h-5 w-5" />} accent="warning" />
        <StatCard label="Offers" value={String(offersCount)} icon={<Trophy className="h-5 w-5" />} accent="success" />
        <StatCard label="Avg Match Score" value={`${avgMatchScore}%`} icon={<Target className="h-5 w-5" />} accent="accent" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">Application Pipeline</h3>
              <p className="text-xs text-muted-foreground">Where your applications stand</p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/app/tracker">View board <ArrowRight className="ml-1 h-3.5 w-3.5" /></Link>
            </Button>
          </div>

          <div className="mt-5 space-y-3">
            {stageCounts.filter((s) => s.stage !== 'rejected').map((s) => {
              const maxCount = Math.max(...stageCounts.map((x) => x.count), 1);
              const pct = (s.count / maxCount) * 100;
              const color = stageColors[s.stage];
              return (
                <div key={s.stage} className="flex items-center gap-3">
                  <span className="w-24 shrink-0 text-xs font-medium text-muted-foreground">{stageLabels[s.stage]}</span>
                  <div className="relative h-7 flex-1 overflow-hidden rounded-lg bg-muted/40">
                    <div
                      className={`absolute inset-y-0 left-0 rounded-lg ${color.bar} opacity-80 transition-all duration-700`}
                      style={{ width: `${Math.max(pct, s.count > 0 ? 8 : 0)}%` }}
                    />
                    <span className="absolute inset-y-0 left-3 flex items-center text-xs font-semibold">
                      {s.count}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 border-t border-border pt-5">
            <h4 className="text-xs font-medium text-muted-foreground">Activity over 14 days</h4>
            <div className="mt-3 h-[120px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={applicationTrend} margin={{ left: -24, right: 8, top: 4 }}>
                  <defs>
                    <linearGradient id="apps" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="applications" stroke="hsl(var(--chart-1))" strokeWidth={2} fill="url(#apps)" />
                  <Area type="monotone" dataKey="interviews" stroke="hsl(var(--chart-2))" strokeWidth={2} fill="none" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold">Upcoming Deadlines</h3>
          <p className="text-xs text-muted-foreground">Don't miss these dates</p>
          <div className="mt-4 space-y-2">
            {upcomingDeadlines.length === 0 && (
              <p className="py-6 text-center text-xs text-muted-foreground">No upcoming deadlines</p>
            )}
            {upcomingDeadlines.map((a) => {
              const job = getJobById(a.jobId);
              if (!job) return null;
              return (
                <Link
                  key={a.id}
                  to={`/app/tracker`}
                  className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/30"
                >
                  <CompanyLogo letter={job.logo} color={job.logoColor} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{job.title}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{job.company}</p>
                  </div>
                  <DeadlineBadge deadline={a.deadline!} />
                </Link>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">Active Applications</h3>
              <p className="text-xs text-muted-foreground">{activeApps.length} in progress</p>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/app/tracker">View all <ArrowRight className="ml-1 h-3.5 w-3.5" /></Link>
            </Button>
          </div>
          <div className="mt-4 space-y-2">
            {activeApps.length === 0 && (
              <p className="py-6 text-center text-xs text-muted-foreground">No active applications yet. Discover jobs to apply!</p>
            )}
            {activeApps.slice(0, 5).map((a) => {
              const job = getJobById(a.jobId);
              if (!job) return null;
              const color = stageColors[a.stage];
              return (
                <Link
                  key={a.id}
                  to="/app/tracker"
                  className="group flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/30"
                >
                  <CompanyLogo letter={job.logo} color={job.logoColor} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium group-hover:text-primary transition-colors">{job.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{job.company} · Applied {a.appliedDate}</p>
                  </div>
                  {a.deadline && <DeadlineBadge deadline={a.deadline} className="hidden sm:inline-flex" />}
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${color.bg} ${color.text} ${color.border}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${color.dot}`} />
                    {stageLabels[a.stage]}
                  </span>
                </Link>
              );
            })}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Top Matches</h3>
            <Badge variant="secondary" className="text-[10px] gap-1"><Sparkles className="h-3 w-3" /> AI</Badge>
          </div>
          <p className="text-xs text-muted-foreground">Best fit for your profile</p>
          <div className="mt-4 space-y-2">
            {recommended.slice(0, 4).map((job) => (
              <JobCardCompact key={job.id} job={job} />
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <h3 className="text-sm font-semibold">Profile Strength</h3>
          <p className="text-xs text-muted-foreground">Complete your profile to boost matches</p>
          <div className="mt-5 flex items-center gap-4">
            <MatchScoreRing score={profile.skills.length > 0 ? 85 : 50} size="lg" />
            <div className="flex-1 space-y-2">
              {[
                { label: 'Skills', pct: profile.skills.length > 0 ? 90 : 30 },
                { label: 'Experience', pct: 80 },
                { label: 'Portfolio', pct: 75 },
                { label: 'Preferences', pct: 85 },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground">{item.label}</span>
                    <span className="font-medium">{item.pct}%</span>
                  </div>
                  <Progress value={item.pct} className="mt-1 h-1.5" />
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold">Recent Activity</h3>
          <p className="text-xs text-muted-foreground">Latest updates on your applications</p>
          <div className="mt-4 space-y-1">
            {activityFeed.map((a) => {
              const Icon = activityIcon[a.type] || Send;
              return (
                <div key={a.id} className="flex gap-3 rounded-lg p-2.5 transition-colors hover:bg-muted/30">
                  <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium leading-tight">{a.title}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{a.description}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground/70">{a.timestamp}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}