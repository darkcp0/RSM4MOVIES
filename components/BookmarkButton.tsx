'use client';

import { useEffect, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { isSaved, onListChange, toListItem, toggleItem } from '@/lib/list';
import type { Media } from '@/lib/tmdb';

export default function BookmarkButton({ item, variant = 'card' }: { item: Media; variant?: 'card' | 'detail' }) {
  const type = item.media_type === 'tv' || (!item.title && !!item.name) ? 'tv' : 'movie';
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(isSaved(item.id, type));
    sync();
    return onListChange(sync);
  }, [item.id, type]);

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSaved(toggleItem(toListItem(item)));
  };

  if (variant === 'detail') {
    return (
      <button
        onClick={onClick}
        className={`inline-flex items-center gap-2 rounded px-4 py-2.5 text-sm font-bold transition ${
          saved ? 'bg-white/15 text-white' : 'border border-white/25 text-white/80 hover:border-white/50 hover:text-white'
        }`}
        aria-pressed={saved}
      >
        {saved ? <Check size={16} /> : <Plus size={16} />}
        {saved ? 'في قائمتي' : 'أضف إلى قائمتي'}
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      aria-label={saved ? 'إزالة من قائمتي' : 'أضف إلى قائمتي'}
      aria-pressed={saved}
      className={`grid h-6 w-6 place-items-center rounded-full border transition ${
        saved ? 'border-brand bg-brand text-white' : 'border-white/40 text-white/90 hover:border-white'
      }`}
    >
      {saved ? <Check size={11} /> : <Plus size={11} />}
    </button>
  );
}
