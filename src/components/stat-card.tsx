import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';

interface StatCardProps {
  label: string;
  value: string;
  change?: number;
  icon: ReactNode;
  accent?: 'primary' | 'accent' | 'success' | 'warning';
}

const accentMap = {
  primary: 'from-primary/15 to-primary/5 text-primary',
  accent: 'from-accent/15 to-accent/5 text-accent',
  success: 'from-success/15 to-success/5 text-success',
  warning: 'from-warning/15 to-warning/5 text-warning',
};

export function StatCard({ label, value, change, icon, accent = 'primary' }: StatCardProps) {
  const positive = (change ?? 0) >= 0;
  return (
    <Card className="group relative overflow-hidden p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tracking-tight">{value}</p>
        </div>
        <div className={cn('grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br', accentMap[accent])}>
          {icon}
        </div>
      </div>
      {change !== undefined && (
        <div className="mt-3 flex items-center gap-1.5 text-xs">
          <span className={cn('inline-flex items-center gap-0.5 font-medium', positive ? 'text-success' : 'text-destructive')}>
            {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(change).toFixed(1)}%
          </span>
          <span className="text-muted-foreground">vs last 30 days</span>
        </div>
      )}
    </Card>
  );
}
