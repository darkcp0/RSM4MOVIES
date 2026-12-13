'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Card from '@/components/Card';
import EmptyKey from '@/components/EmptyKey';
import { GridSkeleton } from '@/components/Skeletons';
import { hasKey } from '@/lib/config';
import { tmdb, type Media } from '@/lib/tmdb';
import { MOVIE_GENRES, TV_GENRES } from '@/lib/genres';
import { maProviders, type Provider } from '@/lib/providers';

const SORTS = [
  { key: 'popularity', label: 'الأكثر رواجاً', value: 'popularity.desc' },
  { key: 'rating', label: 'الأعلى تقييماً', value: 'vote_average.desc' },
  { key: 'release', label: 'الأحدث', value: 'primary_release_date.desc' },
];

function Inner() {
  const [type, setType] = useState<'movie' | 'tv'>('movie');
  const [genre, setGenre] = useState<number | null>(null);
  const [sort, setSort] = useState('popularity');
  const [pages, setPages] = useState<Media[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [provider, setProvider] = useState<number | null>(null);
  const [provs, setProvs] = useState<Provider[]>([]);
  const sentinel = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const t = p.get('type');
    if (t === 'tv' || t === 'movie') setType(t);
    const g = p.get('genre');
    if (g) setGenre(Number(g));
    const s = p.get('sort');
    if (s) setSort(s);
    const pr = p.get('provider');
    if (pr) setProvider(Number(pr));
  }, []);

  useEffect(() => {
    setPages([]);
    setPage(1);
    setDone(false);
    setFailed(false);
    setLoading(true);
  }, [type, genre, sort, provider]);

  useEffect(() => {
    maProviders().then(setProvs).catch(() => setProvs([]));
  }, []);

  useEffect(() => {
    if (!hasKey() || done) return;
    let alive = true;
    const sortValue = SORTS.find((s) => s.key === sort)?.value ?? 'popularity.desc';
    const params: Record<string, string | number> = { sort_by: sortValue, page, 'vote_count.gte': sort === 'rating' ? 200 : 0 };
    if (genre) params.with_genres = genre;
    if (provider) {
      params.with_watch_providers = provider;
      params.watch_region = 'MA';
    }
    if (sort === 'release') {
      if (type === 'movie') params['primary_release_date.lte'] = new Date().toISOString().slice(0, 10);
      else params['first_air_date.lte'] = new Date().toISOString().slice(0, 10);
    }
    setLoading(true);
    tmdb<{ results: Media[]; total_pages: number }>(`/discover/${type}`, params)
      .then((d) => {
        if (!alive) return;
        const items = (d.results ?? []).filter((m) => m.poster_path);
        setPages((prev) => [...prev, ...items]);
        if (page >= Math.min(d.total_pages, 20)) setDone(true);
      })
      .catch(() => {
        if (!alive) return;
        setFailed(true);
        setDone(true);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [type, genre, sort, page, done, reloadKey, provider]);

  const loadMore = useCallback(() => {
    if (!loading && !done) setPage((p) => p + 1);
  }, [loading, done]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((e) => {
      if (e[0].isIntersecting) loadMore();
    }, { rootMargin: '600px' });
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore]);

  const genres = useMemo(() => (type === 'movie' ? MOVIE_GENRES : TV_GENRES), [type]);

  if (!hasKey()) return <div className="pt-16"><EmptyKey /></div>;

  return (
    <div className="mx-auto max-w-[1700px] px-4 pb-16 pt-24 sm:px-8">
      <h1 className="text-2xl font-black sm:text-3xl">{type === 'movie' ? 'كل الأفلام' : 'كل المسلسلات'}</h1>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <div className="flex overflow-hidden rounded-full border border-white/15">
          <Link href="/browse/?type=movie" className={`px-4 py-1.5 text-xs font-bold ${type === 'movie' ? 'bg-white text-black' : 'text-white/70'}`}>أفلام</Link>
          <Link href="/browse/?type=tv" className={`px-4 py-1.5 text-xs font-bold ${type === 'tv' ? 'bg-white text-black' : 'text-white/70'}`}>مسلسلات</Link>
        </div>
        {SORTS.map((s) => (
          <button
            key={s.key}
            onClick={() => setSort(s.key)}
            className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${sort === s.key ? 'border-brand bg-brand/15 text-brand' : 'border-white/15 text-white/60 hover:text-white'}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {provs.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setProvider(null)}
            className={`rounded-full border px-3 py-1 text-[11px] ${provider === null ? 'border-brand bg-brand/15 text-brand' : 'border-white/15 text-white/60'}`}
          >
            كل المنصات
          </button>
          {provs.map((pr) => (
            <button
              key={pr.provider_id}
              onClick={() => setProvider(pr.provider_id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] ${provider === pr.provider_id ? 'border-brand bg-brand/15 text-brand' : 'border-white/15 text-white/60 hover:text-white'}`}
            >
              {pr.logo_path && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`https://image.tmdb.org/t/p/w45${pr.logo_path}`} alt={pr.provider_name} className="h-4 w-4 rounded" />
              )}
              {pr.provider_name}
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button onClick={() => setGenre(null)} className={`rounded-full border px-3 py-1 text-[11px] ${genre === null ? 'border-white bg-white text-black' : 'border-white/15 text-white/60'}`}>كل التصنيفات</button>
        {genres.map(([id, name]) => (
          <button
            key={id}
            onClick={() => setGenre(id)}
            className={`rounded-full border px-3 py-1 text-[11px] ${genre === id ? 'border-white bg-white text-black' : 'border-white/15 text-white/60 hover:text-white'}`}
          >
            {name}
          </button>
        ))}
      </div>

      {failed && pages.length === 0 && (
        <div className="py-24 text-center">
          <p className="text-sm text-muted">تعذّر الوصول إلى TMDB. تحقّق من اتصالك بالإنترنت.</p>
          <button
            onClick={() => {
              setFailed(false);
              setDone(false);
              setReloadKey((k) => k + 1);
            }}
            className="mt-5 rounded-full border border-white/20 px-5 py-2 text-xs font-bold text-white/80 hover:border-white/50 hover:text-white"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
        {pages.map((m) => (
          <div key={`${m.media_type ?? type}-${m.id}`} className="w-full [&>div]:w-full">
            <Card item={{ ...m, media_type: type }} />
          </div>
        ))}
        {loading && <div className="col-span-full"><GridSkeleton n={12} /></div>}
      </div>
      <div ref={sentinel} className="h-10" />
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1700px] px-4 pt-24 sm:px-8"><GridSkeleton /></div>}>
      <Inner />
    </Suspense>
  );
}
