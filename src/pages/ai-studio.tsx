import { useState } from 'react';
import { Sparkles, Send, Wand2, TrendingUp, Clock, Zap, Loader2, Check, ArrowRight } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Suggestion {
  title: string;
  type: string;
  discount: string;
  audience: string;
  projectedLift: string;
  reasoning: string;
}

const templates = [
  { icon: TrendingUp, label: 'Boost revenue', prompt: 'Increase revenue from existing customers with high lifetime value' },
  { icon: Clock, label: 'Win back churned', prompt: 'Re-engage customers who have not purchased in 60+ days' },
  { icon: Zap, label: 'Flash sale', prompt: 'Create urgency with a limited-time weekend flash offer' },
];

const suggestions: Suggestion[] = [
  {
    title: 'VIP 20% Tier Upgrade',
    type: 'Discount',
    discount: '20% off next order',
    audience: 'High-Value Loyalists (12,840)',
    projectedLift: '+34% revenue',
    reasoning: 'This segment has a 3.2x higher AOV. A tier-based discount reinforces loyalty and drives repeat purchases within 14 days.',
  },
  {
    title: 'Free Shipping Win-Back',
    type: 'Free Shipping',
    discount: 'Free shipping + $10 credit',
    audience: 'At-Risk Churn (6,210)',
    projectedLift: '+22% reactivation',
    reasoning: 'Removing shipping friction is the top driver for churned customer reactivation, especially when paired with a small credit.',
  },
  {
    title: 'BOGO Weekend Flash',
    type: 'BOGO',
    discount: 'Buy one, get one free',
    audience: 'Mobile-First Shoppers (18,920)',
    projectedLift: '+41% weekend AOV',
    reasoning: 'BOGO creates urgency and pairs well with mobile push notifications. Weekend timing captures impulse mobile purchases.',
  },
];

export default function AIStudioPage() {
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [results, setResults] = useState<Suggestion[] | null>(null);

  const generate = async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 1400));
    setGenerating(false);
    setResults(suggestions);
  };

  return (
    <DashboardLayout>
      <PageHeader title="AI Studio" description="Generate high-converting offers with AI, grounded in your customer data.">
        <Badge variant="secondary" className="gap-1.5"><Sparkles className="h-3 w-3" /> Beta</Badge>
      </PageHeader>

      {/* Prompt composer */}
      <Card className="relative overflow-hidden p-6">
        <div className="absolute -right-20 -top-20 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative">
          <div className="mb-4 flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground">
              <Wand2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold">Offer Generator</h2>
              <p className="text-xs text-muted-foreground">Describe your goal and AI will craft optimized offers</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="prompt">What do you want to achieve?</Label>
              <Textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Increase revenue from high-value customers who haven't shopped in 30 days"
                className="min-h-[90px] resize-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label className="text-xs">Goal</Label>
                <Select defaultValue="revenue">
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="revenue">Maximize revenue</SelectItem>
                    <SelectItem value="retention">Improve retention</SelectItem>
                    <SelectItem value="acquisition">New customers</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Channel</Label>
                <Select defaultValue="email">
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="web">Web</SelectItem>
                    <SelectItem value="mobile">Mobile</SelectItem>
                    <SelectItem value="social">Social</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Audience</Label>
                <Select defaultValue="auto">
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto-select</SelectItem>
                    <SelectItem value="loyalists">High-Value Loyalists</SelectItem>
                    <SelectItem value="churn">At-Risk Churn</SelectItem>
                    <SelectItem value="new">New Subscribers</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {templates.map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.label}
                    onClick={() => setPrompt(t.prompt)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <Icon className="h-3.5 w-3.5" /> {t.label}
                  </button>
                );
              })}
            </div>

            <Button onClick={generate} disabled={generating || !prompt.trim()} className="w-full sm:w-auto">
              {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              {generating ? 'Generating offers...' : 'Generate offers'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Results */}
      {results && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-success" />
            <h3 className="text-sm font-semibold">AI Recommendations</h3>
            <span className="text-xs text-muted-foreground">3 offers generated</span>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {results.map((s, i) => (
              <Card key={i} className="group relative overflow-hidden p-5 transition-shadow hover:shadow-md animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="absolute -right-10 -top-10 h-24 w-24 rounded-full bg-gradient-to-br from-primary/10 to-accent/5 blur-2xl" />
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-[10px]">{s.type}</Badge>
                    <span className="text-xs font-medium text-success">{s.projectedLift}</span>
                  </div>
                  <h4 className="mt-3 text-base font-semibold">{s.title}</h4>
                  <p className="mt-1 text-sm text-primary">{s.discount}</p>
                  <p className="mt-3 text-xs text-muted-foreground">{s.reasoning}</p>

                  <div className="mt-4 rounded-lg bg-muted/40 px-3 py-2 text-xs">
                    <span className="text-muted-foreground">Target: </span>
                    <span className="font-medium">{s.audience}</span>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Button size="sm" className="flex-1">Create campaign <ArrowRight className="ml-1 h-3.5 w-3.5" /></Button>
                    <Button size="sm" variant="outline">Refine</Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {!results && !generating && (
        <div className="mt-6">
          <h3 className="mb-3 text-sm font-semibold text-muted-foreground">How it works</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { step: '01', title: 'Describe your goal', desc: 'Tell the AI what you want to achieve in plain language.' },
              { step: '02', title: 'AI analyzes your data', desc: 'It studies your segments, past campaigns, and performance.' },
              { step: '03', title: 'Get optimized offers', desc: 'Receive ready-to-launch offers with projected lift.' },
            ].map((s) => (
              <Card key={s.step} className="p-5">
                <span className="font-mono text-xs text-primary">{s.step}</span>
                <h4 className="mt-2 text-sm font-semibold">{s.title}</h4>
                <p className="mt-1 text-xs text-muted-foreground">{s.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
