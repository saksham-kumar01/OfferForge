import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Zap, BarChart3 } from 'lucide-react';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';

const features = [
  { icon: Zap, title: 'AI-powered offers', desc: 'Generate high-converting campaigns in seconds.' },
  { icon: BarChart3, title: 'Real-time analytics', desc: 'Track revenue, conversions, and ROI live.' },
  { icon: ShieldCheck, title: 'Enterprise-grade', desc: 'SOC 2 compliant with role-based access.' },
];

export function AuthLayout({ children, title, subtitle, footer }: { children: ReactNode; title: string; subtitle: string; footer?: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Form side */}
      <div className="relative flex flex-col px-6 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Link to="/login" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to sign in
          </Link>
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm animate-fade-in-up">
            <div className="mb-8 lg:hidden">
              <Logo size="lg" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
          </div>
        </div>

        <p className="text-center text-xs text-muted-foreground">© 2026 OfferForge. All rights reserved.</p>
      </div>

      {/* Brand side */}
      <div className="relative hidden overflow-hidden border-l border-border bg-gradient-to-br from-primary/15 via-accent/10 to-background lg:block">
        <div className="absolute inset-0 bg-grid opacity-40" />
        <div className="absolute -right-24 top-1/4 h-72 w-72 rounded-full bg-primary/20 blur-3xl animate-float" />
        <div className="absolute -left-16 bottom-1/4 h-64 w-64 rounded-full bg-accent/20 blur-3xl animate-float" style={{ animationDelay: '1.5s' }} />

        <div className="relative flex h-full flex-col justify-center p-12 xl:p-16">
          <Logo size="lg" />
          <h2 className="mt-8 max-w-md text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
            Forge offers your customers can't ignore.
          </h2>
          <p className="mt-3 max-w-md text-muted-foreground">
            The AI-native platform for building, targeting, and optimizing promotional campaigns at scale.
          </p>

          <div className="mt-10 space-y-5">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="flex items-start gap-4">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-background/60 backdrop-blur text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{f.title}</p>
                    <p className="text-sm text-muted-foreground">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex items-center gap-3 text-sm text-muted-foreground">
            <div className="flex -space-x-2">
              {['AC', 'JP', 'MR', 'LO'].map((i) => (
                <div key={i} className="grid h-7 w-7 place-items-center rounded-full border-2 border-background bg-gradient-to-br from-primary to-accent text-[10px] font-semibold text-primary-foreground">
                  {i}
                </div>
              ))}
            </div>
            Trusted by 2,400+ growth teams
          </div>
        </div>
      </div>
    </div>
  );
}
