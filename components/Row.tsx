'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Card from './Card';
import { CardSkeleton } from './Skeletons';
import { tmdb, type Media } from '@/lib/tmdb';

export default function Row({
  title,
  path,
  params,
  moreHref,
  ranked = false,
}: {
  title: string;
  path: string;
  params?: Record<string, string | number>;
  moreHref?: string;
  ranked?: boolean;
}) {
  const [items, setItems] = useState<Media[] | null>(null);
  const [failed, setFailed] = useState(false);
  const wrap = useRef<HTMLElement | null>(null);
  const scroller = useRef<HTMLDivElement | null>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || started.current) return;
        started.current = true;
        tmdb<{ results: Media[] }>(path, params)
          .then((d) => setItems((d.results ?? []).filter((m) => m.poster_path || m.backdrop_path)))
          .catch(() => setFailed(true));
      },
      { rootMargin: '500px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [path, params]);

  const nudge = (dir: 1 | -1) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.85), behavior: 'smooth' });
  };

  if (failed) return null;

  return (
    <section ref={wrap as never} className="group/row relative mt-7">
      <div className="mb-2 flex items-center justify-between px-4 sm:px-8">
        <h2 className="text-base font-extrabold sm:text-lg">{title}</h2>
        <div className="flex items-center gap-2">
          {moreHref && <Link href={moreHref} className="text-[11px] font-bold text-muted hover:text-white">عرض الكل</Link>}
          <div className="hidden items-center gap-1 sm:flex">
            <button onClick={() => nudge(1)} aria-label="السابق" className="grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-black/50 text-white/70 hover:border-white/40 hover:text-white">
              <ChevronRight size={15} />
            </button>
            <button onClick={() => nudge(-1)} aria-label="التالي" className="grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-black/50 text-white/70 hover:border-white/40 hover:text-white">
              <ChevronLeft size={15} />
            </button>
          </div>
        </div>
      </div>

      <div ref={scroller} className="row-scroll no-bar flex gap-2 overflow-x-auto px-4 pb-3 sm:px-8">
        {items
          ? items.slice(0, 20).map((m, i) => <Card key={`${m.id}-${i}`} item={m} rank={ranked ? i + 1 : undefined} />)
          : Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
      </div>
    </section>
  );
}
