import { Badge } from '@/components/ui/Badge';
import { ContentStatus } from '@/types';

const statusConfig: Record<
  string,
  { variant: 'slate' | 'blue' | 'amber' | 'green' | 'purple' | 'emerald' | 'rose'; label: string }
> = {
  Idea: { variant: 'slate', label: 'Idea' },
  Draft: { variant: 'blue', label: 'Draft' },
  'In Review': { variant: 'amber', label: 'In Review' },
  'Changes Requested': { variant: 'rose', label: 'Changes Requested' },
  'Pending Review': { variant: 'amber', label: 'In Review' }, // backward compat
  Approved: { variant: 'green', label: 'Approved' },
  Scheduled: { variant: 'purple', label: 'Scheduled' },
  Published: { variant: 'emerald', label: 'Published' },
};

export function StatusBadge({ status }: { status: ContentStatus | string }) {
  const config = statusConfig[status] ?? { variant: 'slate' as const, label: status };
  return (
    <Badge variant={config.variant} dot>
      {config.label}
    </Badge>
  );
}
