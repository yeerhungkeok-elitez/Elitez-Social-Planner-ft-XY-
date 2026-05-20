import { clsx } from 'clsx';
import { PerformanceStatus } from '@/types';

const statusConfig: Record<PerformanceStatus, { label: string; className: string }> = {
  'No Metrics': { label: 'No Metrics', className: 'bg-slate-100 text-slate-500' },
  'Low':        { label: 'Low',        className: 'bg-rose-50 text-rose-600 border border-rose-100' },
  'Average':    { label: 'Average',    className: 'bg-amber-50 text-amber-700 border border-amber-100' },
  'Strong':     { label: 'Strong',     className: 'bg-green-50 text-green-700 border border-green-100' },
};

export function PerformanceBadge({ status }: { status: PerformanceStatus }) {
  const { label, className } = statusConfig[status];
  return (
    <span className={clsx('text-xs font-medium px-2 py-0.5 rounded-full', className)}>
      {label}
    </span>
  );
}
