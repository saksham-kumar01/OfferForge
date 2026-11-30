import { useState, type ChangeEvent } from 'react';
import {
  Sparkles, FileText, Upload, CheckCircle2, AlertTriangle,
  Loader2, Bot, Send, Target, Wand2,
} from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { PageHeader } from '@/components/page-header';
import { MatchScoreRing } from '@/components/match-score-ring';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiFetch } from '@/lib/api';
import { useOfferForgeData } from '@/hooks/use-offerforge';
import { useToast } from '@/hooks/use-toast';

interface AtsResult {
  atsScore: number;
  summary: string;
  matchedSkills: string[];
  missingKeywords: string[];
  improvements: { section: string; issue: string; rewrite: string }[];
}

export default function AIStudioPage() {
  const { profile, refresh } = useOfferForgeData();
  const { toast } = useToast();

  // ATS Analyzer state
  const [targetRole, setTargetRole] = useState(profile.title || 'Full Stack Software Engineer');
  const [resumeText, setResumeText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [atsResult, setAtsResult] = useState<AtsResult | null>(null);

  // AI Career Coach state
  const [coachPrompt, setCoachPrompt] = useState('');
  const [coaching, setCoaching] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; text: string }[]>([
    {
      role: 'assistant',
      text: `Hi ${profile.name.split(' ')[0]}! Ask me to draft a tailored cover letter, generate mock technical interview questions, or review your salary negotiation strategy.`,
    },
  ]);

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setResumeText(text);
    toast({ title: 'File loaded', description: `Loaded ${file.name} for ATS analysis.` });
  };

  const loadSampleResume = () => {
    setResumeText(
      `${profile.name}\n${targetRole}\nSkills: ${profile.skills.join(', ') || 'React, TypeScript, Node.js, Python, PostgreSQL'}\n\nExperience:\n- Built full-stack web applications using React, TypeScript, and Node.js.\n- Designed REST APIs and relational database schemas in PostgreSQL.\n- Collaborated on UI performance improvements and responsive layouts.`
    );
  };

  const analyzeResume = async () => {
    if (resumeText.trim().length < 30) {
      toast({ title: 'Resume too short', description: 'Paste your resume text or upload a .txt/.md file first.', variant: 'destructive' });
      return;
    }
    setAnalyzing(true);
    try {
      const data = await apiFetch('/resume/analyze', {
        method: 'POST',
        body: JSON.stringify({ resumeText, targetRole }),
      });
      setAtsResult(data);
      await refresh();
      toast({ title: 'ATS Analysis Complete', description: `Score: ${data.atsScore}/100` });
    } catch (err: any) {
      toast({ title: 'Analysis failed', description: err.message || 'Check your Gemini API key in server/.env', variant: 'destructive' });
    } finally {
      setAnalyzing(false);
    }
  };

  const askCoach = async (customPrompt?: string) => {
    const query = (customPrompt ?? coachPrompt).trim();
    if (!query) return;
    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    if (!customPrompt) setCoachPrompt('');
    setCoaching(true);

    try {
      const data = await apiFetch('/coach/chat', {
        method: 'POST',
        body: JSON.stringify({ message: query }),
      });
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `Error: ${err.message || 'Could not reach AI Coach.'}` },
      ]);
    } finally {
      setCoaching(false);
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="AI Career Studio"
        description="ATS resume scoring, keyword gap detection, and personalized interview coaching powered by Gemini."
      >
        <Badge variant="secondary" className="gap-1.5"><Sparkles className="h-3 w-3" /> Gemini 2.5 Flash</Badge>
      </PageHeader>

      <Tabs defaultValue="ats" className="space-y-6">
        <TabsList>
          <TabsTrigger value="ats" className="gap-1.5"><FileText className="h-4 w-4" /> ATS Resume Analyzer</TabsTrigger>
          <TabsTrigger value="coach" className="gap-1.5"><Bot className="h-4 w-4" /> AI Career Coach</TabsTrigger>
        </TabsList>

        {/* TAB 1: ATS RESUME ANALYZER */}
        <TabsContent value="ats" className="space-y-6">
          <Card className="p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="target-role">Target Role</Label>
                <Input
                  id="target-role"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Full Stack Software Engineer"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="resume-file">Upload Resume (.txt / .md) or Paste Below</Label>
                <div className="flex gap-2">
                  <Input id="resume-file" type="file" accept=".txt,.md" onChange={handleFileUpload} className="cursor-pointer" />
                  <Button type="button" variant="outline" size="sm" onClick={loadSampleResume} className="shrink-0">
                    <Upload className="mr-1.5 h-3.5 w-3.5" /> Sample
                  </Button>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <Label htmlFor="resume-text">Resume Content</Label>
              <Textarea
                id="resume-text"
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your full resume text here to get an instant ATS score, keyword gap analysis, and quantified bullet rewrites..."
                className="min-h-[160px]"
              />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{resumeText.length} characters</span>
              <Button onClick={analyzeResume} disabled={analyzing || resumeText.trim().length < 30}>
                {analyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                {analyzing ? 'Scanning with Gemini...' : 'Run ATS Scan'}
              </Button>
            </div>
          </Card>

          {atsResult && (
            <div className="grid gap-6 lg:grid-cols-3">
              <Card className="p-6">
                <h3 className="text-sm font-semibold">ATS Compatibility Score</h3>
                <div className="mt-4 flex items-center gap-4">
                  <MatchScoreRing score={atsResult.atsScore} size="lg" />
                  <p className="text-xs leading-relaxed text-muted-foreground">{atsResult.summary}</p>
                </div>

                <div className="mt-5 space-y-3">
                  <div>
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-success">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Detected Skills
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(atsResult.matchedSkills || []).map((s) => (
                        <Badge key={s} variant="secondary" className="text-[11px]">{s}</Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-warning">
                      <AlertTriangle className="h-3.5 w-3.5" /> Missing Keywords
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(atsResult.missingKeywords || []).map((k) => (
                        <Badge key={k} variant="outline" className="text-[11px]">{k}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-6 lg:col-span-2">
                <h3 className="text-sm font-semibold">High-Impact Bullet Rewrites</h3>
                <p className="text-xs text-muted-foreground">Quantified improvements to raise your recruiter callback rate</p>
                <div className="mt-4 space-y-3">
                  {(atsResult.improvements || []).map((imp, idx) => (
                    <div key={idx} className="rounded-xl border border-border p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="text-[10px]">{imp.section}</Badge>
                        <span className="text-xs text-muted-foreground">{imp.issue}</span>
                      </div>
                      <p className="rounded-lg bg-muted/40 p-3 text-xs leading-relaxed font-medium">
                        {imp.rewrite}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* TAB 2: AI CAREER COACH */}
        <TabsContent value="coach" className="space-y-4">
          <Card className="p-6">
            <div className="mb-4 flex flex-wrap gap-2">
              {[
                'Write a tailored cover letter for a Full Stack Engineer role',
                'Give me 5 technical interview questions for my skill stack',
                'How should I structure my final round salary negotiation?',
              ].map((preset) => (
                <button
                  key={preset}
                  onClick={() => askCoach(preset)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted"
                >
                  <Target className="h-3 w-3 text-primary" /> {preset}
                </button>
              ))}
            </div>

            <div className="max-h-[380px] space-y-3 overflow-y-auto rounded-xl border border-border bg-muted/20 p-4">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-4 py-3 text-sm leading-relaxed ${m.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'border border-border bg-card text-foreground'
                      }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {coaching && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Coach is thinking...
                </div>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              <Input
                value={coachPrompt}
                onChange={(e) => setCoachPrompt(e.target.value)}
                placeholder="Ask for cover letters, interview prep, or resume advice..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    askCoach();
                  }
                }}
              />
              <Button onClick={() => askCoach()} disabled={coaching || !coachPrompt.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}