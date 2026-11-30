import { cn } from '@/lib/utils';

interface MatchScoreRingProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

function scoreColor(score: number) {
  if (score >= 85) return { stroke: 'hsl(var(--success))', text: 'text-success' };
  if (score >= 70) return { stroke: 'hsl(var(--primary))', text: 'text-primary' };
  if (score >= 55) return { stroke: 'hsl(var(--warning))', text: 'text-warning' };
  return { stroke: 'hsl(var(--muted-foreground))', text: 'text-muted-foreground' };
}

export function MatchScoreRing({ score, size = 'md', showLabel = true, className }: MatchScoreRingProps) {
  const dims = size === 'sm' ? 40 : size === 'lg' ? 80 : 56;
  const stroke = size === 'sm' ? 3 : size === 'lg' ? 6 : 4;
  const radius = (dims - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = scoreColor(score);

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} style={{ width: dims, height: dims }}>
      <svg width={dims} height={dims} className="-rotate-90">
        <circle cx={dims / 2} cy={dims / 2} r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth={stroke} />
        <circle
          cx={dims / 2}
          cy={dims / 2}
          r={radius}
          fill="none"
          stroke={color.stroke}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn('font-semibold leading-none', color.text, size === 'sm' ? 'text-[10px]' : size === 'lg' ? 'text-xl' : 'text-sm')}>
            {score}
          </span>
          {size !== 'sm' && <span className="mt-0.5 text-[8px] text-muted-foreground">MATCH</span>}
        </div>
      )}
    </div>
  );
}
