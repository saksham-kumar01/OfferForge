import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6">
      <div className="absolute inset-0 bg-grid opacity-30" />
      <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />

      <div className="absolute left-6 top-6"><Logo /></div>
      <div className="absolute right-6 top-6"><ThemeToggle /></div>

      <div className="relative text-center">
        <p className="font-mono text-sm font-medium text-primary">404</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Page not found</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/login"><ArrowLeft className="mr-2 h-4 w-4" /> Go back</Link>
          </Button>
          <Button asChild>
            <Link to="/app"><Home className="mr-2 h-4 w-4" /> Dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
