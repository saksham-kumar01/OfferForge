import { Clock, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { deadlineLabel } from '@/lib/format';

export function DeadlineBadge({ deadline, className }: { deadline: string; className?: string }) {
  const { text, urgent, soon } = deadlineLabel(deadline);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium',
        urgent
          ? 'border-destructive/20 bg-destructive/10 text-destructive'
          : soon
            ? 'border-warning/20 bg-warning/10 text-warning'
            : 'border-border bg-muted/40 text-muted-foreground',
        className
      )}
    >
      {urgent ? <AlertCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
      {text}
    </span>
  );
}
