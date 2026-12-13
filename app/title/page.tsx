'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, Play, Star } from 'lucide-react';
import TrailerModal from '@/components/TrailerModal';
import BookmarkButton from '@/components/BookmarkButton';
import Card from '@/components/Card';
import EmptyKey from '@/components/EmptyKey';
import { hasKey } from '@/lib/config';
import { hrefOf, img, titleOf, trailerOf, youtubeSearchUrl, type Details, type Media, type Video } from '@/lib/tmdb';

type WatchProvider = { provider_id: number; provider_name: string; logo_path: string | null };
type WatchInfo = {
  link?: string;
  flatrate?: WatchProvider[];
  free?: WatchProvider[];
  ads?: WatchProvider[];
  rent?: WatchProvider[];
  buy?: WatchProvider[];
};

function Inner() {
  const [params, setParams] = useState<{ type: string; id: string } | null>(null);
  const [data, setData] = useState<Details | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setParams({ type: p.get('type') || 'movie', id: p.get('id') || '' });
  }, []);

  useEffect(() => {
    if (!params?.id || !hasKey()) return;
    import('@/lib/tmdb').then(({ tmdb }) => {
      tmdb<Details>(`/${params.type}/${params.id}`, { append_to_response: 'videos,credits,similar' })
        .then(setData)
        .catch((e) => setError(String(e)));
    });
  }, [params]);

  const [extraVideo, setExtraVideo] = useState<Video | null>(null);
  const [watch, setWatch] = useState<WatchInfo | null>(null);

  useEffect(() => {
    if (!data || !params?.id) return;
    if (trailerOf(data.videos)) return;
    import('@/lib/tmdb').then(({ tmdb }) => {
      tmdb<{ results: Video[] }>(`/${params.type}/${params.id}/videos`, { language: 'en-US' })
        .then((v) => setExtraVideo(trailerOf(v)))
        .catch(() => setExtraVideo(null));
    });
  }, [data, params]);

  useEffect(() => {
    if (!data || !params?.id) return;
    import('@/lib/tmdb').then(({ tmdb }) => {
      tmdb<{ results: Record<string, WatchInfo> }>(`/${params.type}/${params.id}/watch/providers`)
        .then((r) => setWatch(r.results?.MA ?? null))
        .catch(() => setWatch(null));
    });
  }, [data, params]);

  const video: Video | null = useMemo(() => (data ? trailerOf(data.videos) ?? extraVideo : null), [data, extraVideo]);

  if (!hasKey()) return <div className="pt-16"><EmptyKey /></div>;

  if (error) {
    return (
      <div className="mx-auto max-w-lg px-6 py-32 text-center">
        <h1 className="text-xl font-extrabold">تعذّر تحميل هذا العمل</h1>
        <Link href="/" className="mt-6 inline-flex rounded bg-brand px-5 py-2 text-sm font-bold">الرئيسية</Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="pt-16">
        <div className="skeleton h-[60vh] w-full" />
        <div className="mx-auto max-w-[1700px] px-4 py-8 sm:px-8">
          <div className="skeleton h-6 w-64 rounded" />
          <div className="skeleton mt-4 h-3 w-full max-w-2xl rounded" />
          <div className="skeleton mt-2 h-3 w-3/4 max-w-xl rounded" />
        </div>
      </div>
    );
  }

  const backdrop = img(data.backdrop_path, 'original') || img(data.poster_path, 'original');
  const poster = img(data.poster_path, 'w500');
  const year = (data.release_date || data.first_air_date || '').slice(0, 4);
  const runtime = data.runtime
    ? `${Math.floor(data.runtime / 60)} س ${data.runtime % 60} د`
    : data.number_of_seasons
      ? `${data.number_of_seasons} موسم · ${data.number_of_episodes ?? '—'} حلقة`
      : '';
  const cast = (data.credits?.cast ?? []).slice(0, 12);
  const similar = (data.similar?.results ?? []).filter((m) => m.poster_path).slice(0, 18);

  return (
    <div className="pb-16">
      <div className="relative h-[62vh] min-h-[380px] w-full">
        {backdrop && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={backdrop} alt={titleOf(data)} className="h-full w-full object-cover object-top" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/20" />
      </div>

      <div className="mx-auto -mt-40 max-w-[1700px] px-4 sm:px-8">
        <div className="flex flex-col gap-6 md:flex-row">
          {poster && (
            <div className="w-40 shrink-0 overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/10 sm:w-56">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={poster} alt={titleOf(data)} className="h-full w-full object-cover" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-black leading-tight sm:text-4xl">{titleOf(data)}</h1>
            {data.tagline && <p className="mt-2 text-sm italic text-white/50">{data.tagline}</p>}

            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-white/80">
              <span className="flex items-center gap-1 font-bold text-gold">
                <Star size={14} className="fill-gold" strokeWidth={0} /> {data.vote_average ? data.vote_average.toFixed(1) : '—'}
              </span>
              <span className="text-white/40">|</span>
              <span className="text-white/60">{(data.vote_count ?? 0).toLocaleString('ar')} تقييم</span>
              {year && (<><span className="text-white/40">|</span><span>{year}</span></>)}
              {runtime && (<><span className="text-white/40">|</span><span className="flex items-center gap-1"><Clock size={13} /> {runtime}</span></>)}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {(data.genres ?? []).map((g) => (
                <Link key={g.id} href={`/browse/?type=${params?.type}&genre=${g.id}`} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-white/75 hover:border-white/40">
                  {g.name}
                </Link>
              ))}
            </div>

            {watch && (watch.flatrate?.length || watch.free?.length || watch.rent?.length) ? (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold text-white/45">متوفر في المغرب على</span>
                {[...(watch.flatrate ?? []), ...(watch.free ?? [])].slice(0, 6).map((pr) => (
                  <a
                    key={pr.provider_id}
                    href={watch.link ?? 'https://www.themoviedb.org/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-white/80 hover:border-white/40"
                  >
                    {pr.logo_path && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`https://image.tmdb.org/t/p/w45${pr.logo_path}`} alt={pr.provider_name} className="h-4 w-4 rounded" />
                    )}
                    {pr.provider_name}
                  </a>
                ))}
                {watch.link && (
                  <a href={watch.link} target="_blank" rel="noopener noreferrer" className="text-[11px] text-muted hover:text-white">
                    المزيد
                  </a>
                )}
              </div>
            ) : null}

            <p className="clamp-5 mt-4 max-w-3xl text-sm leading-7 text-white/75">{data.overview || 'لا يوجد وصف بالعربية لهذا العمل.'}</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {video ? (
                <button
                  onClick={() => setOpen(true)}
                  className="inline-flex items-center gap-2 rounded bg-white px-6 py-2.5 text-sm font-extrabold text-black transition hover:bg-white/90"
                >
                  <Play size={17} className="fill-black" strokeWidth={0} /> شاهد الإعلان
                </button>
              ) : (
                <a
                  href={youtubeSearchUrl(titleOf(data))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded bg-white px-6 py-2.5 text-sm font-extrabold text-black transition hover:bg-white/90"
                >
                  <Play size={17} className="fill-black" strokeWidth={0} /> ابحث عن الإعلان على يوتيوب
                </a>
              )}
              <BookmarkButton item={data} variant="detail" />
              <Link href="/" className="inline-flex items-center gap-1 rounded px-3 py-2.5 text-sm font-bold text-white/70 hover:text-white">
                <ArrowRight size={16} /> الرئيسية
              </Link>
            </div>
          </div>
        </div>

        {cast.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-3 text-lg font-extrabold">طاقم العمل</h2>
            <div className="no-bar flex gap-3 overflow-x-auto pb-2">
              {cast.map((c) => (
                <div key={c.id} className="w-24 shrink-0 text-center">
                  <div className="mx-auto h-24 w-24 overflow-hidden rounded-full bg-card ring-1 ring-white/10">
                    {c.profile_path ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={img(c.profile_path, 'w185') || ''} alt={c.name} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <div className="grid h-full w-full place-items-center text-xs text-white/40">{c.name.slice(0, 1)}</div>
                    )}
                  </div>
                  <div className="mt-1.5 clamp-2 text-[11px] font-bold leading-4">{c.name}</div>
                  <div className="clamp-2 text-[10px] text-muted">{c.character}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {similar.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-3 text-lg font-extrabold">أعمال مشابهة</h2>
            <div className="no-bar flex gap-2 overflow-x-auto pb-3">
              {similar.map((m: Media) => (
                <Card key={m.id} item={{ ...m, media_type: params?.type as 'movie' | 'tv' }} />
              ))}
            </div>
          </section>
        )}
      </div>

      {open && video && (
        <TrailerModal video={video} title={titleOf(data)} onClose={() => setOpen(false)} />
      )}
    </div>
  );
}

export default function TitlePage() {
  return (
    <Suspense fallback={<div className="pt-16"><div className="skeleton h-[60vh] w-full" /></div>}>
      <Inner />
    </Suspense>
  );
}
