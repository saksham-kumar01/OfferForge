import { cn } from '@/lib/utils';

export function Logo({ className, showText = true, size = 'md' }: { className?: string; showText?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const dim = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const text = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';
  return (
    <div className={cn('flex items-center gap-2.5 select-none', className)}>
      <div className={cn('relative grid place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20', dim)}>
        <svg viewBox="0 0 24 24" fill="none" className="h-1/2 w-1/2">
          <path d="M12 2L20 7v6c0 4.5-3.2 8.4-8 9-4.8-.6-8-4.5-8-9V7l8-5z" fill="currentColor" opacity="0.3" />
          <path d="M12 2L20 7v6c0 4.5-3.2 8.4-8 9-4.8-.6-8-4.5-8-9V7l8-5z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M8.5 11.5l2.2 2.2 4.8-4.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {showText && (
        <span className={cn('font-semibold tracking-tight', text)}>
          Offer<span className="text-primary">Forge</span>
        </span>
      )}
    </div>
  );
}
