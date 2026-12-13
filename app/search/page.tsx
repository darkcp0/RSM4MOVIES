'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import Card from '@/components/Card';
import EmptyKey from '@/components/EmptyKey';
import { GridSkeleton } from '@/components/Skeletons';
import { hasKey } from '@/lib/config';
import { tmdb, type Media } from '@/lib/tmdb';

const FILTERS = [
  { key: 'all', label: 'الكل' },
  { key: 'movie', label: 'أفلام' },
  { key: 'tv', label: 'مسلسلات' },
];

function Inner() {
  const [q, setQ] = useState('');
  const [debounced, setDebounced] = useState('');
  const [filter, setFilter] = useState<'all' | 'movie' | 'tv'>('all');
  const [results, setResults] = useState<Media[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(24);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const sentinel = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const initial = p.get('q') || '';
    setQ(initial);
    setDebounced(initial);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    setVisible(24);
    if (!hasKey() || debounced.length < 1) {
      setResults(null);
      return;
    }
    let alive = true;
    setLoading(true);
    setFailed(false);
    tmdb<{ results: Media[] }>('/search/multi', { query: debounced, include_adult: 'false' })
      .then((d) => {
        if (!alive) return;
        setResults((d.results ?? []).filter((m) => m.media_type === 'movie' || m.media_type === 'tv'));
      })
      .catch(() => {
        if (!alive) return;
        setFailed(true);
        setResults([]);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [debounced, reloadKey]);

  const shown = useMemo(() => {
    const list = (results ?? []).filter((m) => (filter === 'all' ? true : m.media_type === filter));
    return list;
  }, [results, filter]);

  const loadMore = useCallback(() => setVisible((v) => v + 24), []);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((e) => {
      if (e[0].isIntersecting) loadMore();
    }, { rootMargin: '500px' });
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore]);

  if (!hasKey()) return <div className="pt-16"><EmptyKey /></div>;

  return (
    <div className="mx-auto max-w-[1700px] px-4 pb-16 pt-24 sm:px-8">
      <div className="flex items-center gap-2 rounded-lg border border-white/15 bg-black/40 px-4 py-3">
        <SearchIcon size={18} className="text-white/50" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ابحث عن فيلم أو مسلسل أو شخص"
          className="w-full bg-transparent text-base outline-none placeholder:text-white/40"
        />
      </div>

      <div className="mt-4 flex items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key as 'all' | 'movie' | 'tv')}
            className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${filter === f.key ? 'border-brand bg-brand/15 text-brand' : 'border-white/15 text-white/60 hover:text-white'}`}
          >
            {f.label}
          </button>
        ))}
        {results && (
          <span className="mr-auto text-xs text-muted">{shown.length.toLocaleString('ar')} نتيجة</span>
        )}
      </div>

      <div className="mt-6">
        {loading ? (
          <GridSkeleton n={18} />
        ) : failed ? (
          <div className="py-20 text-center">
            <p className="text-sm text-muted">تعذّر الوصول إلى TMDB. تحقّق من اتصالك بالإنترنت.</p>
            <button
              onClick={() => setReloadKey((k) => k + 1)}
              className="mt-5 rounded-full border border-white/20 px-5 py-2 text-xs font-bold text-white/80 hover:border-white/50 hover:text-white"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : !debounced ? (
          <p className="py-20 text-center text-sm text-muted">اكتب اسماً للبحث. النتائج تظهر أثناء الكتابة.</p>
        ) : shown.length === 0 ? (
          <p className="py-20 text-center text-sm text-muted">لا نتائج مطابقة لـ «{debounced}».</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
              {shown.slice(0, visible).map((m) => (
                <div key={`${m.media_type}-${m.id}`} className="w-full [&>div]:w-full">
                  <Card item={m} />
                </div>
              ))}
            </div>
            <div ref={sentinel} className="h-8" />
          </>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1700px] px-4 pt-24 sm:px-8"><GridSkeleton /></div>}>
      <Inner />
    </Suspense>
  );
}
