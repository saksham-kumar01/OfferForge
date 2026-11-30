import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis, RadialBar, RadialBarChart,
} from 'recharts';
import { Send, Phone, Trophy, Target, Download } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/stat-card';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { stageOrder, stageLabels, stageColors } from '@/lib/mock-data';
import { useOfferForgeData } from '@/hooks/use-offerforge';
import { useToast } from '@/hooks/use-toast';

const tooltipStyle = {
  backgroundColor: 'hsl(var(--popover))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '0.5rem',
  fontSize: '12px',
  color: 'hsl(var(--popover-foreground))',
};

export default function AnalyticsPage() {
  const { applications, jobs, profile, getJobById } = useOfferForgeData();
  const { toast } = useToast();

  const totalApps = applications.length;
  const submittedApps = applications.filter((a) => a.stage !== 'saved');
  const respondedApps = applications.filter((a) =>
    ['phone-screen', 'interview', 'offer'].includes(a.stage)
  );
  const offersCount = applications.filter((a) => a.stage === 'offer').length;

  const responseRate = submittedApps.length
    ? Math.round((respondedApps.length / submittedApps.length) * 100)
    : 0;
  const offerRate = submittedApps.length
    ? Math.round((offersCount / submittedApps.length) * 100)
    : 0;
  const avgMatchScore = jobs.length
    ? Math.round(jobs.reduce((acc, j) => acc + j.matchScore, 0) / jobs.length)
    : 0;
  const profileStrength = profile.skills.length > 0 ? 85 : 50;

  const weeklyData = Array.from({ length: 8 }, (_, i) => ({
    week: `W${i + 1}`,
    applications: i === 7 ? totalApps : Math.max(0, Math.round(totalApps * ((i + 1) / 8))),
    interviews: i === 7 ? respondedApps.length : Math.max(0, Math.round(respondedApps.length * ((i + 1) / 8))),
  }));

  const stageData = stageOrder.map((stage) => ({
    stage: stageLabels[stage],
    count: applications.filter((a) => a.stage === stage).length,
    fill: `hsl(var(--chart-${(stageOrder.indexOf(stage) % 5) + 1}))`,
  }));

  const matchDistribution = [
    { range: '85-100', count: jobs.filter((j) => j.matchScore >= 85).length, fill: 'hsl(var(--success))' },
    { range: '70-84', count: jobs.filter((j) => j.matchScore >= 70 && j.matchScore < 85).length, fill: 'hsl(var(--chart-1))' },
    { range: '55-69', count: jobs.filter((j) => j.matchScore >= 55 && j.matchScore < 70).length, fill: 'hsl(var(--warning))' },
    { range: '<55', count: jobs.filter((j) => j.matchScore < 55).length, fill: 'hsl(var(--muted-foreground))' },
  ];

  const radialData = [
    { name: 'Response Rate', value: responseRate, fill: 'hsl(var(--chart-1))' },
    { name: 'Avg Match', value: avgMatchScore, fill: 'hsl(var(--chart-2))' },
    { name: 'Profile Strength', value: profileStrength, fill: 'hsl(var(--chart-3))' },
  ];

  const stageDistribution = stageOrder.map((stage) => ({
    stage,
    label: stageLabels[stage],
    count: applications.filter((a) => a.stage === stage).length,
    pct: totalApps > 0 ? (applications.filter((a) => a.stage === stage).length / totalApps) * 100 : 0,
  }));

  const exportCsvReport = () => {
    const headers = ['Company', 'Role', 'Stage', 'Match Score', 'Applied Date', 'Deadline'];
    const rows = applications.map((app) => {
      const job = getJobById(app.jobId);
      return [
        `"${job?.company || 'Unknown'}"`,
        `"${job?.title || 'Unknown'}"`,
        `"${stageLabels[app.stage]}"`,
        `${job?.matchScore ?? 0}%`,
        app.appliedDate || 'N/A',
        app.deadline || 'N/A',
      ].join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `offerforge-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Report exported', description: 'Downloaded your application pipeline CSV.' });
  };

  return (
    <DashboardLayout>
      <PageHeader title="Analytics" description="Real-time insights into your job search performance.">
        <Button variant="outline" size="sm" onClick={exportCsvReport}>
          <Download className="mr-2 h-4 w-4" /> Export report
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Applications" value={String(totalApps)} icon={<Send className="h-5 w-5" />} accent="primary" />
        <StatCard label="Response Rate" value={`${responseRate}%`} icon={<Phone className="h-5 w-5" />} accent="accent" />
        <StatCard label="Offer Rate" value={`${offerRate}%`} icon={<Trophy className="h-5 w-5" />} accent="success" />
        <StatCard label="Avg Match" value={`${avgMatchScore}%`} icon={<Target className="h-5 w-5" />} accent="warning" />
      </div>

      <Card className="mt-6 p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold">Application Activity</h3>
            <p className="text-xs text-muted-foreground">Cumulative pipeline momentum</p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" /> Applications</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-accent" /> Interviews</span>
          </div>
        </div>
        <div className="mt-4 h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyData} margin={{ left: -16, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="a1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="a2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--chart-2))" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="applications" stroke="hsl(var(--chart-1))" strokeWidth={2.5} fill="url(#a1)" />
              <Area type="monotone" dataKey="interviews" stroke="hsl(var(--chart-2))" strokeWidth={2} fill="url(#a2)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold">Applications by Stage</h3>
          <p className="text-xs text-muted-foreground">Live breakdown from saved to offer</p>
          <div className="mt-4 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageData} margin={{ left: -16, right: 8, top: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="stage" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48}>
                  {stageData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold">Key Metrics</h3>
          <p className="text-xs text-muted-foreground">Search health scores</p>
          <div className="mt-4 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart innerRadius="30%" outerRadius="100%" data={radialData} startAngle={90} endAngle={-270}>
                <RadialBar background dataKey="value" cornerRadius={8} />
                <Tooltip contentStyle={tooltipStyle} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-2">
            {radialData.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: d.fill }} /> {d.name}</span>
                <span className="font-medium">{d.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-sm font-semibold">Conversion Funnel</h3>
          <p className="text-xs text-muted-foreground">Stage progression across your tracked roles</p>
          <div className="mt-5 space-y-3">
            {stageDistribution.filter((s) => s.count > 0).length === 0 ? (
              <p className="py-10 text-center text-xs text-muted-foreground">
                Apply to jobs in Job Discovery to populate your conversion funnel.
              </p>
            ) : (
              stageDistribution.filter((s) => s.count > 0).map((s, i, arr) => {
                const prev = i === 0 ? s.count : arr[i - 1].count;
                const drop = i === 0 ? 0 : Math.max(0, ((prev - s.count) / prev) * 100);
                const color = stageColors[s.stage];
                return (
                  <div key={s.stage}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">{s.label}</span>
                      <span className="font-medium">{s.count} {i > 0 && <span className="text-muted-foreground">({drop.toFixed(0)}% drop)</span>}</span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-muted">
                      <div className={`h-full rounded-full ${color.bar} transition-all duration-700`} style={{ width: `${Math.max(s.pct, 8)}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold">Match Score Distribution</h3>
          <p className="text-xs text-muted-foreground">How well available jobs match your skills</p>
          <div className="mt-4 flex items-center gap-6">
            <div className="h-[200px] w-[200px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={matchDistribution} dataKey="count" nameKey="range" innerRadius={56} outerRadius={84} paddingAngle={3} stroke="none">
                    {matchDistribution.map((d) => <Cell key={d.range} fill={d.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-3">
              {matchDistribution.map((d) => (
                <div key={d.range} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full" style={{ background: d.fill }} /> {d.range}%</span>
                  <span className="font-medium">{d.count} jobs</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}