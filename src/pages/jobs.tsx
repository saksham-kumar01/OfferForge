import { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, X, ChevronDown, Compass, TrendingUp } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { PageHeader } from '@/components/page-header';
import { JobCard } from '@/components/job-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from '@/components/ui/sheet';
import { type JobType, type WorkMode, type ExperienceLevel } from '@/lib/mock-data';
import { useOfferForgeData } from '@/hooks/use-offerforge';
import { useToast } from '@/hooks/use-toast';

const jobTypes: { label: string; value: JobType }[] = [
  { label: 'Full-time', value: 'full-time' },
  { label: 'Part-time', value: 'part-time' },
  { label: 'Contract', value: 'contract' },
  { label: 'Internship', value: 'internship' },
];

const workModes: { label: string; value: WorkMode }[] = [
  { label: 'Remote', value: 'remote' },
  { label: 'Hybrid', value: 'hybrid' },
  { label: 'On-site', value: 'on-site' },
];

const levels: { label: string; value: ExperienceLevel }[] = [
  { label: 'Entry', value: 'entry' },
  { label: 'Mid', value: 'mid' },
  { label: 'Senior', value: 'senior' },
  { label: 'Lead', value: 'lead' },
];

const sortOptions = [
  { label: 'Best match', value: 'match' },
  { label: 'Newest', value: 'newest' },
  { label: 'Salary high', value: 'salary' },
] as const;

type SortValue = (typeof sortOptions)[number]['value'];

export default function JobsPage() {
  const { jobs, applications, saveOrApplyJob, deleteApplication } = useOfferForgeData();
  const { toast } = useToast();

  const [query, setQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState<JobType[]>([]);
  const [selectedModes, setSelectedModes] = useState<WorkMode[]>([]);
  const [selectedLevels, setSelectedLevels] = useState<ExperienceLevel[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [minMatch, setMinMatch] = useState(0);
  const [sort, setSort] = useState<SortValue>('match');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const skillOptions = useMemo(() => {
    const allSkills = Array.from(new Set(jobs.flatMap((j) => j.skills)));
    return allSkills.length > 0
      ? allSkills.slice(0, 10)
      : ['React', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL', 'Next.js', 'Tailwind CSS', 'Figma'];
  }, [jobs]);

  const trackedJobIds = useMemo(
    () => new Set(applications.map((a) => a.jobId)),
    [applications]
  );

  const toggleArray = <T,>(arr: T[], val: T, setter: (v: T[]) => void) => {
    setter(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  };

  const filtered = useMemo(() => {
    let result = jobs.filter((j) => {
      if (query && !`${j.title} ${j.company} ${j.skills.join(' ')}`.toLowerCase().includes(query.toLowerCase())) return false;
      if (selectedTypes.length && !selectedTypes.includes(j.type)) return false;
      if (selectedModes.length && !selectedModes.includes(j.workMode)) return false;
      if (selectedLevels.length && !selectedLevels.includes(j.level)) return false;
      if (selectedSkills.length && !selectedSkills.some((s) => j.skills.includes(s))) return false;
      if (j.matchScore < minMatch) return false;
      return true;
    });
    result = [...result].sort((a, b) => {
      if (sort === 'match') return b.matchScore - a.matchScore;
      if (sort === 'newest') return a.postedDaysAgo - b.postedDaysAgo;
      if (sort === 'salary') return b.salaryMax - a.salaryMax;
      return 0;
    });
    return result;
  }, [jobs, query, selectedTypes, selectedModes, selectedLevels, selectedSkills, minMatch, sort]);

  const activeFilterCount =
    selectedTypes.length + selectedModes.length + selectedLevels.length + selectedSkills.length + (minMatch > 0 ? 1 : 0);

  const clearAll = () => {
    setSelectedTypes([]); setSelectedModes([]); setSelectedLevels([]); setSelectedSkills([]); setMinMatch(0);
  };

  const toggleSave = async (id: string) => {
    const job = jobs.find((j) => j.id === id);
    if (!job) return;

    const existing = applications.find((a) => a.jobId === id);
    try {
      if (!existing) {
        await saveOrApplyJob(job, 'saved');
        toast({ title: 'Job saved', description: `${job.title} at ${job.company} added to your tracker.` });
      } else if (existing.stage === 'saved') {
        await deleteApplication(existing.id);
        toast({ title: 'Removed from saved', description: `${job.title} removed from your tracker.` });
      } else {
        toast({ title: 'Already in pipeline', description: `This role is currently in "${existing.stage}".` });
      }
    } catch {
      toast({ title: 'Action failed', description: 'Could not update saved job.', variant: 'destructive' });
    }
  };

  const FiltersContent = () => (
    <div className="space-y-6">
      <div>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Job Type</h4>
        <div className="space-y-2.5">
          {jobTypes.map((t) => (
            <div key={t.value} className="flex items-center gap-2.5">
              <Checkbox
                id={`type-${t.value}`}
                checked={selectedTypes.includes(t.value)}
                onCheckedChange={() => toggleArray(selectedTypes, t.value, setSelectedTypes)}
              />
              <Label htmlFor={`type-${t.value}`} className="text-sm font-normal cursor-pointer">{t.label}</Label>
            </div>
          ))}
        </div>
      </div>
      <Separator />
      <div>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Work Mode</h4>
        <div className="space-y-2.5">
          {workModes.map((m) => (
            <div key={m.value} className="flex items-center gap-2.5">
              <Checkbox
                id={`mode-${m.value}`}
                checked={selectedModes.includes(m.value)}
                onCheckedChange={() => toggleArray(selectedModes, m.value, setSelectedModes)}
              />
              <Label htmlFor={`mode-${m.value}`} className="text-sm font-normal cursor-pointer">{m.label}</Label>
            </div>
          ))}
        </div>
      </div>
      <Separator />
      <div>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Experience Level</h4>
        <div className="space-y-2.5">
          {levels.map((l) => (
            <div key={l.value} className="flex items-center gap-2.5">
              <Checkbox
                id={`level-${l.value}`}
                checked={selectedLevels.includes(l.value)}
                onCheckedChange={() => toggleArray(selectedLevels, l.value, setSelectedLevels)}
              />
              <Label htmlFor={`level-${l.value}`} className="text-sm font-normal cursor-pointer">{l.label}</Label>
            </div>
          ))}
        </div>
      </div>
      <Separator />
      <div>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Skills</h4>
        <div className="flex flex-wrap gap-1.5">
          {skillOptions.map((s) => (
            <button
              key={s}
              onClick={() => toggleArray(selectedSkills, s, setSelectedSkills)}
              className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${selectedSkills.includes(s)
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-muted/30 text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <Separator />
      <div>
        <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Minimum Match Score</h4>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={minMatch}
          onChange={(e) => setMinMatch(Number(e.target.value))}
          className="w-full accent-primary"
        />
        <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
          <span>0%</span>
          <span className="font-medium text-foreground">{minMatch}%+</span>
          <span>100%</span>
        </div>
      </div>
      {activeFilterCount > 0 && (
        <Button variant="outline" size="sm" className="w-full" onClick={clearAll}>
          <X className="mr-2 h-3.5 w-3.5" /> Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <DashboardLayout>
      <PageHeader title="Job Discovery" description={`${filtered.length} opportunities matched to your profile.`}>
        <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setFiltersOpen(true)}>
          <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
          {activeFilterCount > 0 && <Badge variant="default" className="ml-1.5 h-4 px-1 text-[10px]">{activeFilterCount}</Badge>}
        </Button>
      </PageHeader>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search job title, company, or skill..." className="h-10 pl-9" />
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortValue)}
              className="h-10 appearance-none rounded-lg border border-border bg-background pl-9 pr-8 text-sm font-medium outline-none transition-colors hover:bg-muted/40 focus:border-primary"
            >
              {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            {sort === 'match' ? <Compass className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /> : <TrendingUp className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />}
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>
      </div>

      <div className="mt-5 flex gap-6">
        <div className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-20">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Filters</h3>
              {activeFilterCount > 0 && (
                <button onClick={clearAll} className="text-xs text-primary hover:underline">Clear</button>
              )}
            </div>
            <FiltersContent />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          {filtered.length > 0 ? (
            <div className="grid gap-4 xl:grid-cols-2">
              {filtered.map((job) => (
                <JobCard key={job.id} job={job} onToggleSave={toggleSave} isSaved={trackedJobIds.has(job.id)} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-20 text-center">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-muted text-muted-foreground">
                <Compass className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-semibold">No jobs found</h3>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">Try adjusting your filters or search terms to find more opportunities.</p>
              {activeFilterCount > 0 && <Button variant="outline" size="sm" className="mt-4" onClick={clearAll}>Clear filters</Button>}
            </div>
          )}
        </div>
      </div>

      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="left" className="w-[300px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
          </SheetHeader>
          <div className="mt-4">
            <FiltersContent />
          </div>
        </SheetContent>
      </Sheet>
    </DashboardLayout>
  );
}