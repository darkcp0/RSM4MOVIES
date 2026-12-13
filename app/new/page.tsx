'use client';

import { Suspense, useEffect, useState } from 'react';
import Card from '@/components/Card';
import { GridSkeleton } from '@/components/Skeletons';
import EmptyKey from '@/components/EmptyKey';
import { hasKey } from '@/lib/config';
import { tmdb, type Media } from '@/lib/tmdb';

type Kind = 'all' | 'movie' | 'tv';
type Days = 7 | 30;

const iso = (d: Date) => d.toISOString().slice(0, 10);

function Inner() {
  const [kind, setKind] = useState<Kind>('all');
  const [days, setDays] = useState<Days>(7);
  const [items, setItems] = useState<Media[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!hasKey()) return;
    const today = new Date();
    const from = new Date(today.getTime() - days * 86400000);
    const movieParams = {
      sort_by: 'popularity.desc',
      'primary_release_date.gte': iso(from),
      'primary_release_date.lte': iso(today),
      'vote_count.gte': 5,
    };
    const tvParams = {
      sort_by: 'popularity.desc',
      'first_air_date.gte': iso(from),
      'first_air_date.lte': iso(today),
      'vote_count.gte': 5,
    };
    let alive = true;
    setItems(null);
    setFailed(false);
    const jobs: Promise<{ results: Media[] }>[] = [];
    if (kind !== 'tv') jobs.push(tmdb<{ results: Media[] }>('/discover/movie', movieParams));
    if (kind !== 'movie') jobs.push(tmdb<{ results: Media[] }>('/discover/tv', tvParams));
    Promise.all(jobs)
      .then((all) => {
        if (!alive) return;
        const merged = all
          .flatMap((r, i) =>
            (r.results ?? []).map((m) => ({
              ...m,
              media_type: (kind === 'all' ? (i === 0 ? 'movie' : 'tv') : kind) as 'movie' | 'tv',
            }))
          )
          .filter((m) => m.poster_path)
          .sort((a, b) => ((b as Media & { popularity: number }).popularity || 0) - ((a as Media & { popularity: number }).popularity || 0));
        setItems(merged.slice(0, 60));
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [kind, days, reload]);

  if (!hasKey()) return <div className="pt-16"><EmptyKey /></div>;

  return (
    <div className="mx-auto max-w-[1700px] px-4 pb-16 pt-24 sm:px-8">
      <h1 className="text-2xl font-black sm:text-3xl">جديد هاد الأسبوع</h1>
      <p className="mt-2 text-xs text-muted">الأعمال اللي تصدرات فعليًا فهاد المدة، حسب تواريخ الإصدار الرسمية من TMDB.</p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {([
          ['all', 'الكل'],
          ['movie', 'أفلام'],
          ['tv', 'مسلسلات'],
        ] as [Kind, string][]).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setKind(k)}
            className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
              kind === k ? 'border-brand bg-brand/15 text-brand' : 'border-white/15 text-white/65 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
        <span className="mx-1 h-5 w-px bg-white/10" />
        {([[7, 'آخر 7 أيام'], [30, 'آخر 30 يوم']] as [Days, string][]).map(([d, label]) => (
          <button
            key={d}
            onClick={() => setDays(d)}
            className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
              days === d ? 'border-white bg-white text-black' : 'border-white/15 text-white/65 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-7">
        {failed ? (
          <div className="py-24 text-center">
            <p className="text-sm text-muted">تعذّر الوصول إلى TMDB. تحقّق من اتصالك بالإنترنت.</p>
            <button onClick={() => setReload((r) => r + 1)} className="mt-5 rounded-full border border-white/20 px-5 py-2 text-xs font-bold text-white/80 hover:border-white/50">
              إعادة المحاولة
            </button>
          </div>
        ) : items === null ? (
          <GridSkeleton n={18} />
        ) : items.length === 0 ? (
          <p className="py-24 text-center text-sm text-muted">ما كاين حتى عمل جديد فهاد المدة. جرّب 30 يوم.</p>
        ) : (
          <>
            <p className="mb-4 text-[11px] text-white/40">{items.length.toLocaleString('ar')} عمل</p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
              {items.map((m) => (
                <div key={`${m.media_type}-${m.id}`} className="w-full [&>div]:w-full">
                  <Card item={m} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function NewPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1700px] px-4 pt-24 sm:px-8"><GridSkeleton /></div>}>
      <Inner />
    </Suspense>
  );
}
