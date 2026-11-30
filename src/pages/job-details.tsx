import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Briefcase, DollarSign, Users, Calendar, Building2,
  Bookmark, Share2, Send, Check, Clock, Zap, Target,
  CheckCircle2, ExternalLink, Loader2, X,
} from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { CompanyLogo } from '@/components/company-logo';
import { MatchScoreRing } from '@/components/match-score-ring';
import { DeadlineBadge } from '@/components/deadline-badge';
import { JobCardCompact } from '@/components/job-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { stageLabels, stageColors } from '@/lib/mock-data';
import { formatSalary, formatRelativeDate, formatNumber, deadlineLabel } from '@/lib/format';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { useOfferForgeData } from '@/hooks/use-offerforge';
import { cn } from '@/lib/utils';

const typeLabel: Record<string, string> = {
  'full-time': 'Full-time', 'part-time': 'Part-time', contract: 'Contract', internship: 'Internship',
};

export default function JobDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const {
    loading,
    profile,
    jobs,
    applications,
    getJobById,
    saveOrApplyJob,
    deleteApplication,
  } = useOfferForgeData();

  const [applyOpen, setApplyOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-24 text-sm text-muted-foreground">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading job details...
        </div>
      </DashboardLayout>
    );
  }

  const job = id ? getJobById(id) : undefined;

  if (!job) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <h2 className="text-lg font-semibold">Job not found</h2>
          <p className="mt-1 text-sm text-muted-foreground">This job may have been removed.</p>
          <Button className="mt-4" onClick={() => navigate('/app/jobs')}>Back to jobs</Button>
        </div>
      </DashboardLayout>
    );
  }

  const existingApp = applications.find((a) => a.jobId === job.id);
  const isSavedOnly = existingApp?.stage === 'saved';
  const isApplied = existingApp && existingApp.stage !== 'saved';
  const similar = jobs.filter((j) => j.id !== job.id && j.skills.some((s) => job.skills.includes(s))).slice(0, 4);
  const { soon } = deadlineLabel(job.deadline);

  const submitApplication = async () => {
    setSubmitting(true);
    try {
      await saveOrApplyJob(job, 'applied', coverLetter);
      setApplyOpen(false);
      setCoverLetter('');
      toast({ title: 'Application submitted', description: `You applied to ${job.title} at ${job.company}.` });
    } catch {
      toast({ title: 'Submission failed', description: 'Could not save application.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveToggle = async () => {
    try {
      if (!existingApp) {
        await saveOrApplyJob(job, 'saved');
        toast({ title: 'Job saved', description: 'Added to your Saved column in Tracker.' });
      } else if (isSavedOnly) {
        await deleteApplication(existingApp.id);
        toast({ title: 'Removed from saved' });
      }
    } catch {
      toast({ title: 'Action failed', variant: 'destructive' });
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/app/jobs" className="inline-flex items-center gap-1 transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Jobs
        </Link>
        <span>/</span>
        <span className="truncate text-foreground">{job.title}</span>
      </div>

      <Card className="relative overflow-hidden p-6">
        <div className={cn('absolute -right-20 -top-20 h-48 w-48 rounded-full opacity-10 blur-3xl bg-gradient-to-br', job.logoColor)} />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
          <CompanyLogo letter={job.logo} color={job.logoColor} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{job.title}</h1>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Building2 className="h-4 w-4" /> {job.company}
                </p>
              </div>
              <MatchScoreRing score={job.matchScore} size="md" />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {job.location}</span>
              <span className="inline-flex items-center gap-1.5"><Briefcase className="h-4 w-4" /> {typeLabel[job.type]}</span>
              <span className="inline-flex items-center gap-1.5"><DollarSign className="h-4 w-4" /> {formatSalary(job.salaryMin, job.salaryMax)}</span>
              <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4" /> {formatNumber(job.applicants)} applicants</span>
              <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {formatRelativeDate(job.postedDaysAgo)}</span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <Badge variant="secondary" className="capitalize">{job.workMode.replace('-', ' ')}</Badge>
              <Badge variant="secondary" className="capitalize">{job.level}</Badge>
              <DeadlineBadge deadline={job.deadline} />
              {job.featured && <Badge variant="default">Featured</Badge>}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {isApplied && existingApp ? (
                <span className={cn('inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium', stageColors[existingApp.stage].bg, stageColors[existingApp.stage].text, stageColors[existingApp.stage].border)}>
                  <CheckCircle2 className="h-4 w-4" /> {stageLabels[existingApp.stage]}
                </span>
              ) : (
                <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm"><Send className="mr-2 h-4 w-4" /> Apply now</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Apply to {job.title}</DialogTitle>
                      <DialogDescription>Review your profile details before submitting to {job.company}.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                      <div className="flex items-center gap-3 rounded-lg border border-border p-3">
                        <CompanyLogo letter={job.logo} color={job.logoColor} size="sm" />
                        <div>
                          <p className="text-sm font-medium">{job.company}</p>
                          <p className="text-xs text-muted-foreground">{job.title} · {job.matchScore}% match</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="name">Full name</Label>
                        <Input id="name" defaultValue={profile.name} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" defaultValue={user?.email || ''} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cover">Cover note (saved to your Tracker)</Label>
                        <Textarea id="cover" value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} placeholder="Why are you a great fit for this role?" className="min-h-[80px] resize-none" />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setApplyOpen(false)}>Cancel</Button>
                      <Button onClick={submitApplication} disabled={submitting}>
                        {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                        {submitting ? 'Submitting...' : 'Submit application'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}

              {!isApplied && (
                <Button variant="outline" size="sm" onClick={handleSaveToggle}>
                  <Bookmark className={cn('mr-2 h-4 w-4', isSavedOnly && 'fill-primary text-primary')} />
                  {isSavedOnly ? 'Saved' : 'Save'}
                </Button>
              )}

              <Button variant="outline" size="sm" onClick={() => { navigator.clipboard.writeText(window.location.href); toast({ title: 'Link copied', description: 'Job link copied to clipboard.' }); }}>
                <Share2 className="mr-2 h-4 w-4" /> Share
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Tabs defaultValue="description">
            <TabsList>
              <TabsTrigger value="description">Description</TabsTrigger>
              <TabsTrigger value="match">Match Analysis</TabsTrigger>
              <TabsTrigger value="company">Company</TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="mt-4 space-y-6">
              <Card className="p-6">
                <h3 className="text-sm font-semibold">About the role</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{job.description}</p>

                <Separator className="my-5" />
                <h3 className="text-sm font-semibold">What you'll do</h3>
                <ul className="mt-3 space-y-2.5">
                  {job.responsibilities.map((r, i) => (
                    <li key={i} className="flex gap-2.5 text-sm text-muted-foreground">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      {r}
                    </li>
                  ))}
                </ul>

                <Separator className="my-5" />
                <h3 className="text-sm font-semibold">What we're looking for</h3>
                <ul className="mt-3 space-y-2.5">
                  {job.requirements.map((r, i) => (
                    <li key={i} className="flex gap-2.5 text-sm text-muted-foreground">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      {r}
                    </li>
                  ))}
                </ul>

                <Separator className="my-5" />
                <h3 className="text-sm font-semibold">Benefits</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {job.benefits.map((b) => (
                    <Badge key={b} variant="outline" className="font-normal">{b}</Badge>
                  ))}
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="match" className="mt-4 space-y-4">
              <Card className="p-6">
                <div className="flex items-center gap-4">
                  <MatchScoreRing score={job.matchScore} size="lg" />
                  <div>
                    <h3 className="text-sm font-semibold">Weighted Match Breakdown</h3>
                    <p className="text-xs text-muted-foreground">Computed against {profile.name}'s profile skills</p>
                    <Badge variant="secondary" className="mt-2 gap-1"><Zap className="h-3 w-3" /> Live Match Engine</Badge>
                  </div>
                </div>

                <div className="mt-5 space-y-4">
                  {job.matchReasons.map((reason) => (
                    <div key={reason.label}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2"><Target className="h-4 w-4 text-primary" /> {reason.label}</span>
                        <span className="font-medium">{reason.weight}%</span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700" style={{ width: `${Math.min(reason.weight, 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-5" />
                <h4 className="text-sm font-semibold">Required skills comparison</h4>
                <div className="mt-3 flex flex-wrap gap-2">
                  {job.skills.map((s) => {
                    const hasSkill = profile.skills.some((u) => u.toLowerCase() === s.toLowerCase());
                    return (
                      <Badge key={s} variant={hasSkill ? 'secondary' : 'outline'} className="gap-1">
                        {hasSkill ? <Check className="h-3 w-3 text-success" /> : <X className="h-3 w-3 text-muted-foreground" />}
                        {s}
                      </Badge>
                    );
                  })}
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="company" className="mt-4">
              <Card className="p-6">
                <div className="flex items-center gap-4">
                  <CompanyLogo letter={job.logo} color={job.logoColor} size="lg" />
                  <div>
                    <h3 className="text-base font-semibold">{job.company}</h3>
                    <p className="text-sm text-muted-foreground">Technology · {job.location}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                  {job.company} builds modern software products at scale and hires engineers across {job.location}.
                </p>
                <Button variant="outline" size="sm" className="mt-4" asChild>
                  <Link to="/app/ai"><ExternalLink className="mr-2 h-4 w-4" /> Prep interview with AI Studio</Link>
                </Button>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="text-sm font-semibold">Job Summary</h3>
            <div className="mt-4 space-y-3 text-sm">
              {[
                { icon: DollarSign, label: 'Salary', value: formatSalary(job.salaryMin, job.salaryMax) },
                { icon: Briefcase, label: 'Type', value: typeLabel[job.type] },
                { icon: MapPin, label: 'Location', value: job.location },
                { icon: Users, label: 'Applicants', value: formatNumber(job.applicants) },
                { icon: Calendar, label: 'Posted', value: formatRelativeDate(job.postedDaysAgo) },
                { icon: Clock, label: 'Deadline', value: soon ? deadlineLabel(job.deadline).text : job.deadline },
              ].map((row) => {
                const Icon = row.icon;
                return (
                  <div key={row.label} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-muted-foreground"><Icon className="h-4 w-4" /> {row.label}</span>
                    <span className="font-medium">{row.value}</span>
                  </div>
                );
              })}
            </div>
          </Card>

          {existingApp && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold">Your Application</h3>
              <div className={cn('mt-3 flex items-center gap-2 rounded-lg border p-3', stageColors[existingApp.stage].bg, stageColors[existingApp.stage].border)}>
                <span className={cn('h-2 w-2 rounded-full', stageColors[existingApp.stage].dot)} />
                <span className={cn('text-sm font-medium', stageColors[existingApp.stage].text)}>{stageLabels[existingApp.stage]}</span>
              </div>
              <Button variant="outline" size="sm" className="mt-3 w-full" asChild>
                <Link to="/app/tracker">View in tracker</Link>
              </Button>
            </Card>
          )}

          <Card className="p-5">
            <h3 className="text-sm font-semibold">Similar Jobs</h3>
            <div className="mt-3 space-y-2">
              {similar.map((j) => (
                <JobCardCompact key={j.id} job={j} />
              ))}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}