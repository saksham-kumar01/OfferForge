import { useState } from 'react';
import { User, Bell, Shield, CreditCard, SlidersHorizontal, Check } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard-layout';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { profile } from '@/lib/mock-data';

const sections = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'preferences', label: 'Job Preferences', icon: SlidersHorizontal },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'security', label: 'Security', icon: Shield },
];

export default function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [active, setActive] = useState('profile');
  const [name, setName] = useState(user?.name ?? 'Avery Chen');
  const [email, setEmail] = useState(user?.email ?? 'avery@offerforge.dev');
  const [targetSalary, setTargetSalary] = useState(String(profile.targetSalary));
  const [preferredModes, setPreferredModes] = useState<string[]>(profile.preferredWorkMode);

  const save = () => toast({ title: 'Settings saved', description: 'Your changes have been saved.' });

  const toggleMode = (mode: string) => {
    setPreferredModes((prev) => (prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode]));
  };

  return (
    <DashboardLayout>
      <PageHeader title="Settings" description="Manage your profile, job preferences, and account." />

      <Tabs value={active} onValueChange={setActive} className="gap-6">
        <div className="flex flex-col gap-6 lg:flex-row">
          <TabsList className="flex h-auto w-full shrink-0 flex-col gap-1 bg-transparent p-0 lg:w-56" aria-orientation="vertical">
            {sections.map((s) => {
              const Icon = s.icon;
              return (
                <TabsTrigger
                  key={s.id}
                  value={s.id}
                  className="justify-start gap-2.5 rounded-lg px-3 py-2 text-sm font-medium data-[state=active]:bg-muted data-[state=active]:shadow-none"
                >
                  <Icon className="h-4 w-4" /> {s.label}
                </TabsTrigger>
              );
            })}
          </TabsList>

          <div className="min-w-0 flex-1">
            {/* Profile */}
            <TabsContent value="profile" className="mt-0">
              <Card className="p-6">
                <h3 className="text-base font-semibold">Profile</h3>
                <p className="text-sm text-muted-foreground">Update your personal information and avatar.</p>
                <Separator className="my-5" />

                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16 border border-border">
                    <AvatarFallback className="bg-gradient-to-br from-primary to-accent font-semibold text-primary-foreground">
                      {user?.avatar ?? 'AC'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <Button variant="outline" size="sm">Change avatar</Button>
                    <p className="mt-1.5 text-xs text-muted-foreground">JPG, PNG or GIF. Max 2MB.</p>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full name</Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title">Professional title</Label>
                    <Input id="title" defaultValue={profile.title} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" defaultValue={profile.location} />
                  </div>
                </div>

                <div className="mt-6">
                  <Label htmlFor="skills" className="mb-2 block">Skills</Label>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.skills.map((s) => (
                      <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Add or remove skills to improve your match scores.</p>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <Button variant="outline">Cancel</Button>
                  <Button onClick={save}>Save changes</Button>
                </div>
              </Card>
            </TabsContent>

            {/* Job Preferences */}
            <TabsContent value="preferences" className="mt-0">
              <Card className="p-6">
                <h3 className="text-base font-semibold">Job Preferences</h3>
                <p className="text-sm text-muted-foreground">Tell us what you're looking for to get better matches.</p>
                <Separator className="my-5" />

                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="salary">Target salary (annual)</Label>
                    <div className="relative max-w-xs">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                      <Input id="salary" type="number" value={targetSalary} onChange={(e) => setTargetSalary(e.target.value)} className="pl-7" />
                    </div>
                    <p className="text-xs text-muted-foreground">We'll prioritize jobs at or above this range.</p>
                  </div>

                  <div>
                    <Label className="mb-3 block">Preferred work mode</Label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: 'Remote', value: 'remote' },
                        { label: 'Hybrid', value: 'hybrid' },
                        { label: 'On-site', value: 'on-site' },
                      ].map((m) => (
                        <button
                          key={m.value}
                          onClick={() => toggleMode(m.value)}
                          className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                            preferredModes.includes(m.value)
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-muted/30 text-muted-foreground hover:bg-muted hover:text-foreground'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="experience">Years of experience</Label>
                      <Input id="experience" type="number" defaultValue={String(profile.experience)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="open">Open to work</Label>
                      <div className="flex items-center gap-2 pt-2">
                        <Switch defaultChecked id="open" />
                        <Label htmlFor="open" className="text-sm text-muted-foreground cursor-pointer">Visible to recruiters</Label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <Button variant="outline">Cancel</Button>
                  <Button onClick={save}>Save preferences</Button>
                </div>
              </Card>
            </TabsContent>

            {/* Notifications */}
            <TabsContent value="notifications" className="mt-0">
              <Card className="p-6">
                <h3 className="text-base font-semibold">Notifications</h3>
                <p className="text-sm text-muted-foreground">Choose what job search updates you want to receive.</p>
                <Separator className="my-5" />
                <div className="space-y-5">
                  {[
                    { title: 'New job matches', desc: 'Get notified when high-match jobs are posted.' },
                    { title: 'Application updates', desc: 'Alerts when a company views or updates your application.' },
                    { title: 'Interview reminders', desc: 'Reminders 24 hours before scheduled interviews.' },
                    { title: 'Deadline warnings', desc: 'Notifications when application deadlines are approaching.' },
                    { title: 'Weekly digest', desc: 'A summary of your search activity every Monday.' },
                  ].map((n, i) => (
                    <div key={n.title} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{n.title}</p>
                        <p className="text-xs text-muted-foreground">{n.desc}</p>
                      </div>
                      <Switch defaultChecked={i < 3} />
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex justify-end"><Button onClick={save}>Save preferences</Button></div>
              </Card>
            </TabsContent>

            {/* Billing */}
            <TabsContent value="billing" className="mt-0">
              <div className="space-y-4">
                <Card className="relative overflow-hidden p-6">
                  <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
                  <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <Badge variant="secondary" className="gap-1.5"><Check className="h-3 w-3" /> Pro Plan</Badge>
                      <h3 className="mt-3 text-lg font-semibold">$12 <span className="text-sm font-normal text-muted-foreground">/ month</span></h3>
                      <p className="text-sm text-muted-foreground">Renews on Sep 20, 2026 · Unlimited applications & AI matching</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline">Manage plan</Button>
                      <Button>Upgrade</Button>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="text-base font-semibold">Payment Method</h3>
                  <p className="text-sm text-muted-foreground">Your default payment method.</p>
                  <Separator className="my-5" />
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-14 place-items-center rounded-lg border border-border bg-muted text-xs font-semibold">VISA</div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">•••• •••• •••• 4242</p>
                      <p className="text-xs text-muted-foreground">Expires 08 / 2028</p>
                    </div>
                    <Button variant="outline" size="sm">Update</Button>
                  </div>
                </Card>
              </div>
            </TabsContent>

            {/* Security */}
            <TabsContent value="security" className="mt-0">
              <Card className="p-6">
                <h3 className="text-base font-semibold">Security</h3>
                <p className="text-sm text-muted-foreground">Protect your account with extra security.</p>
                <Separator className="my-5" />
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Two-factor authentication</p>
                      <p className="text-xs text-muted-foreground">Require a verification code at sign in.</p>
                    </div>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Single sign-on (SSO)</p>
                      <p className="text-xs text-muted-foreground">Available on Enterprise plans.</p>
                    </div>
                    <Button variant="outline" size="sm" disabled>Configure</Button>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium">Change password</p>
                    <p className="text-xs text-muted-foreground">Use at least 8 characters with a mix of letters and numbers.</p>
                    <div className="mt-3 grid max-w-md gap-3">
                      <Input type="password" placeholder="Current password" />
                      <Input type="password" placeholder="New password" />
                      <Input type="password" placeholder="Confirm new password" />
                    </div>
                    <Button className="mt-3" size="sm" onClick={save}>Update password</Button>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </div>
        </div>
      </Tabs>
    </DashboardLayout>
  );
}
