'use client';

import { useEffect, useState } from 'react';
import { SocialConnectors } from '@/components/connectors/SocialConnectors';
import { getAllDrafts, seedSampleData } from '@/lib/storage';
import { getActiveDraft } from '@/lib/export';

export default function ConnectorsPage() {
  const [lastCaption, setLastCaption] = useState<string>('');

  useEffect(() => {
    seedSampleData();
    const drafts = getAllDrafts();
    const latest = drafts
      .filter((d) => d.editedDraft || d.versions)
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      )[0];

    if (latest) {
      const post = getActiveDraft(latest);
      if (post) {
        setLastCaption(
          `${post.hook}\n\n${post.caption}\n\n${post.cta}\n\n${post.hashtags.join(' ')}`
        );
      }
    }
  }, []);

  return <SocialConnectors lastCaptionText={lastCaption} />;
}
