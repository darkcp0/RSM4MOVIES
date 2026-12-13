'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Card from './Card';
import { CardSkeleton } from './Skeletons';
import { tmdb, type Media } from '@/lib/tmdb';

export default function Top10Row() {
  const [items, setItems] = useState<Media[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    tmdb<{ results: Media[] }>('/trending/all/week')
      .then((d) => {
        if (!alive) return;
        setItems((d.results ?? []).filter((m) => m.media_type !== 'person' && (m.poster_path || m.backdrop_path)).slice(0, 10));
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section className="relative mt-7">
      <div className="mb-2 flex items-end justify-between px-4 sm:px-8">
        <div>
          <h2 className="text-base font-extrabold sm:text-xl">أفضل 10 ديال الأسبوع</h2>
          <p className="mt-1 text-[10px] text-white/45 sm:text-[11px]">مرتّبة حسب الأكثر رواجًا هذا الأسبوع على TMDB</p>
        </div>
        <Link href="/browse/?type=movie&sort=popularity" className="text-[11px] font-bold text-muted hover:text-white">
          عرض الكل
        </Link>
      </div>

      {failed ? (
        <p className="mx-4 rounded-md border border-white/10 bg-white/[0.03] px-4 py-4 text-xs text-muted sm:mx-8">تعذّر تحميل هذا القسم.</p>
      ) : (
        <div className="no-bar flex gap-2 overflow-x-auto px-4 pb-3 sm:px-8">
          {items
            ? items.map((m, i) => (
                <div key={`${m.media_type}-${m.id}`} className="flex shrink-0 items-end" dir="ltr">
                  <span
                    className="select-none pb-4 text-[74px] font-black leading-[0.75] sm:text-[96px]"
                    style={{ color: 'transparent', WebkitTextStroke: '2px rgba(255,255,255,.45)' }}
                  >
                    {i + 1}
                  </span>
                  <div className="-ml-3 sm:-ml-5">
                    <Card item={m} />
                  </div>
                </div>
              ))
            : Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      )}
    </section>
  );
}
