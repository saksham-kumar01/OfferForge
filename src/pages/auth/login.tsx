import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, Mail } from 'lucide-react';
import { AuthLayout } from '@/components/auth-layout';
import { PasswordInput } from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState('avery@offerforge.dev');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signIn(email, password);
      toast({ title: 'Welcome back', description: 'You have signed in successfully.' });
      navigate('/app');
    } catch {
      toast({ title: 'Sign in failed', description: 'Please check your credentials.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in to your account"
      subtitle="Welcome back. Enter your credentials to continue."
      footer={
        <>
          Don't have an account?{' '}
          <Link to="/signup" className="font-medium text-primary hover:underline">Create one</Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9" placeholder="you@company.com" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-xs text-muted-foreground transition-colors hover:text-foreground">Forgot password?</Link>
          </div>
          <PasswordInput id="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" />
        </div>

        <div className="flex items-center gap-2">
          <Checkbox id="remember" defaultChecked />
          <Label htmlFor="remember" className="text-sm text-muted-foreground">Keep me signed in for 30 days</Label>
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {loading ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">or</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" type="button" className="w-full" onClick={() => { signIn('demo@offerforge.dev', 'x'); navigate('/app'); }}>
          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="currentColor" opacity=".6" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/></svg>
          Google
        </Button>
        <Button variant="outline" type="button" className="w-full" onClick={() => { signIn('demo@offerforge.dev', 'x'); navigate('/app'); }}>
          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24"><path fill="currentColor" d="M16.365 1.43c0 1.14-.41 2.13-1.23 2.93-.88.86-1.95 1.36-3.13 1.36-.03 0-.06 0-.09 0-.02-1.13.43-2.1 1.3-2.96.86-.85 1.9-1.33 3.09-1.33.02 0 .04 0 .06 0zm4.49 17.86c-.2.46-.46.95-.78 1.46-.45.71-.82 1.2-1.11 1.47-.44.41-.91.62-1.41.64-.36 0-.8-.1-1.31-.31-.51-.21-.98-.31-1.41-.31-.45 0-.93.1-1.45.31-.52.21-.94.32-1.26.33-.49.02-.97-.19-1.45-.64-.31-.27-.7-.78-1.16-1.53-.49-.79-.88-1.7-1.16-2.74-.3-1.12-.45-2.2-.45-3.25 0-1.2.26-2.24.78-3.11.41-.7.95-1.25 1.62-1.66.67-.41 1.39-.62 2.16-.63.38 0 .87.12 1.49.35.61.23 1 .35 1.17.35.13 0 .57-.14 1.32-.41.71-.26 1.31-.36 1.8-.32 1.33.11 2.33.63 2.99 1.58-1.19.72-1.78 1.73-1.76 3.02.01.1.03.21.04.31.04.16.1.31.17.45.06.14.13.28.2.41.07.13.16.26.25.38.09.12.2.24.31.36.11.12.24.23.38.34.14.11.29.21.45.31z"/></svg>
          Apple
        </Button>
      </div>
    </AuthLayout>
  );
}
