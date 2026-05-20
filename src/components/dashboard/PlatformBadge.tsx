import { Badge } from '@/components/ui/Badge';
import { Platform } from '@/types';

const platformConfig: Record<
  Platform,
  { variant: 'blue' | 'indigo' | 'red' | 'amber'; emoji: string }
> = {
  LinkedIn: { variant: 'blue', emoji: 'in' },
  Facebook: { variant: 'indigo', emoji: 'f' },
  Instagram: { variant: 'red', emoji: 'ig' },
  Xiaohongshu: { variant: 'amber', emoji: '小' },
};

export function PlatformBadge({ platform }: { platform: Platform }) {
  const config = platformConfig[platform];
  return <Badge variant={config.variant}>{platform}</Badge>;
}
