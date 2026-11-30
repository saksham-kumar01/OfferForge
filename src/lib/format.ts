export function formatCurrency(n: number, opts: { compact?: boolean } = {}) {
  if (opts.compact && n >= 1000) {
    return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  }
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}

export function formatSalary(min: number, max: number) {
  return `$${Math.round(min / 1000)}k–$${Math.round(max / 1000)}k`;
}

export function formatNumber(n: number, compact = false) {
  return new Intl.NumberFormat('en-US', {
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: 1,
  }).format(n);
}

export function formatPercent(n: number, digits = 1) {
  return `${n > 0 ? '+' : ''}${n.toFixed(digits)}%`;
}

export function formatRelativeDate(daysAgo: number) {
  if (daysAgo === 0) return 'Today';
  if (daysAgo === 1) return 'Yesterday';
  if (daysAgo < 7) return `${daysAgo}d ago`;
  if (daysAgo < 30) return `${Math.floor(daysAgo / 7)}w ago`;
  return `${Math.floor(daysAgo / 30)}mo ago`;
}

export function daysUntil(dateStr: string): number {
  const today = new Date('2026-08-20');
  const target = new Date(dateStr);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function deadlineLabel(dateStr: string): { text: string; urgent: boolean; soon: boolean } {
  const days = daysUntil(dateStr);
  if (days < 0) return { text: 'Expired', urgent: false, soon: false };
  if (days === 0) return { text: 'Due today', urgent: true, soon: true };
  if (days === 1) return { text: '1 day left', urgent: true, soon: true };
  if (days <= 3) return { text: `${days} days left`, urgent: true, soon: true };
  if (days <= 7) return { text: `${days} days left`, urgent: false, soon: true };
  return { text: `${days} days left`, urgent: false, soon: false };
}
