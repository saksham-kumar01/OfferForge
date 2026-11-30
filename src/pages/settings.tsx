import { useState, useEffect } from 'react';
import { Save, Plus, X, Loader2, User, Code2, Briefcase, Github } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useOfferForgeData } from '@/hooks/use-offerforge';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const { profile, updateProfile } = useOfferForgeData();
  const { user } = useAuth();
  const { toast } = useToast();

  const [fullName, setFullName] = useState(profile.name);
  const [targetRole, setTargetRole] = useState(profile.title);
  const [yearsExp, setYearsExp] = useState(String(profile.experience));
  const [githubUrl, setGithubUrl] = useState(profile.githubUrl || '');
  const [skills, setSkills] = useState<string[]>(profile.skills);
  const [newSkill, setNewSkill] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(profile.name);
    setTargetRole(profile.title);
    setYearsExp(String(profile.experience));
    setGithubUrl(profile.githubUrl || '');
    setSkills(profile.skills);
  }, [profile]);

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (!skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkills([...skills, trimmed]);
    }
    setNewSkill('');
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({
        full_name: fullName.trim() || 'Candidate',
        target_role: targetRole.trim() || 'Full Stack Software Engineer',
        years_experience: Number(yearsExp) || 0,
        skills,
        github_url: githubUrl.trim() || undefined,
      });
      toast({
        title: 'Profile updated',
        description: 'Your job match scores have been recalculated across OfferForge.',
      });
    } catch {
      toast({ title: 'Save failed', description: 'Could not update profile.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Profile & Preferences"
        description="Customize your skills and target role to power real-time job match scoring."
      >
        <Button size="sm" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          {saving ? 'Saving...' : 'Save changes'}
        </Button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2 space-y-5">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold">Candidate Details</h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Account Email</Label>
              <Input id="email" value={user?.email || ''} disabled className="opacity-70" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="targetRole" className="flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5 text-muted-foreground" /> Target Role
              </Label>
              <Input id="targetRole" value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="Full Stack Software Engineer" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="yearsExp">Years of Experience</Label>
              <Input id="yearsExp" type="number" min={0} max={40} step="0.5" value={yearsExp} onChange={(e) => setYearsExp(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="github" className="flex items-center gap-1.5">
              <Github className="h-3.5 w-3.5 text-muted-foreground" /> GitHub / Portfolio URL
            </Label>
            <Input id="github" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/yourusername" />
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Code2 className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold">Technical Skills (Match Engine Inputs)</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Every skill here is weighted directly against job requirements to compute your match score.
            </p>

            <div className="flex gap-2">
              <Input
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add a skill (e.g. React, Docker, AWS)..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={addSkill}>
                <Plus className="mr-1.5 h-4 w-4" /> Add
              </Button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {skills.map((skill) => (
                <Badge key={skill} variant="secondary" className="gap-1.5 py-1 pl-3 pr-2 text-xs">
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="rounded-full p-0.5 hover:bg-muted"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              {skills.length === 0 && (
                <p className="text-xs text-muted-foreground">No skills added yet.</p>
              )}
            </div>
          </div>
        </Card>

        <Card className="p-6 h-fit space-y-4">
          <h3 className="text-sm font-semibold">Live Match Engine Preview</h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            OfferForge evaluates every job in PostgreSQL using a weighted formula:
          </p>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li>• <strong>70%</strong> Required Skill Overlap</li>
            <li>• <strong>20%</strong> Experience Eligibility</li>
            <li>• <strong>10%</strong> Role Keyword Alignment</li>
          </ul>
          <Separator />
          <p className="text-xs text-muted-foreground">
            Active skills: <strong className="text-foreground">{skills.length}</strong>
          </p>
        </Card>
      </div>
    </DashboardLayout>
  );
}