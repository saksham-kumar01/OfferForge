import { cn } from '@/lib/utils';

interface CompanyLogoProps {
  letter: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function CompanyLogo({ letter, color, size = 'md', className }: CompanyLogoProps) {
  const dims = size === 'sm' ? 'h-8 w-8 text-sm' : size === 'lg' ? 'h-14 w-14 text-xl' : 'h-10 w-10 text-base';
  return (
    <div className={cn('grid shrink-0 place-items-center rounded-xl bg-gradient-to-br font-semibold text-white shadow-sm', color, dims, className)}>
      {letter}
    </div>
  );
}
