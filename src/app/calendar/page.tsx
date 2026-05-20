'use client';

import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ContentCalendar } from '@/components/calendar/ContentCalendar';
import { ContentDraft } from '@/types';
import { getAllDrafts, getDraftById, saveDraft, seedSampleData } from '@/lib/storage';
import { exportCalendarAsCsv } from '@/lib/export';

export default function CalendarPage() {
  const [drafts, setDrafts] = useState<ContentDraft[]>([]);

  useEffect(() => {
    seedSampleData();
    setDrafts(getAllDrafts());
  }, []);

  const handleReschedule = (id: string, scheduledAt: string | undefined) => {
    const draft = getDraftById(id);
    if (!draft) return;
    saveDraft({
      ...draft,
      scheduledAt,
      status: scheduledAt ? 'Scheduled' : draft.status,
    });
    setDrafts(getAllDrafts());
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">
            {drafts.filter((d) => d.scheduledAt).length} posts scheduled •{' '}
            {drafts.filter((d) => d.status === 'Published').length} published
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          icon={<Download className="w-3.5 h-3.5" />}
          onClick={() => exportCalendarAsCsv(drafts)}
        >
          Export CSV
        </Button>
      </div>

      <ContentCalendar drafts={drafts} onReschedule={handleReschedule} />
    </div>
  );
}
