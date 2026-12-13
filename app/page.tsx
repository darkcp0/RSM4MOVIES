'use client';

import { Fragment, useEffect, useMemo, useState } from 'react';
import Hero from '@/components/Hero';
import Row from '@/components/Row';
import ProviderRows from '@/components/ProviderRows';
import Top10Row from '@/components/Top10Row';
import TrailerModal from '@/components/TrailerModal';
import EmptyKey from '@/components/EmptyKey';
import { HeroSkeleton } from '@/components/Skeletons';
import { hasKey } from '@/lib/config';
import { tmdb, trailerOf, type Media, type Video } from '@/lib/tmdb';
import { MOVIE_GENRES, TV_GENRES } from '@/lib/genres';

export default function HomePage() {
  const [hero, setHero] = useState<Media | null>(null);
  const [video, setVideo] = useState<Video | null>(null);
  const [openTrailer, setOpenTrailer] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const keyPresent = hasKey();

  useEffect(() => {
    if (!keyPresent) return;
    tmdb<{ results: Media[] }>('/trending/all/week')
      .then(async (d) => {
        const pool = (d.results ?? []).filter((m) => m.backdrop_path && m.media_type !== 'person').slice(0, 6);
        if (!pool.length) return;
        // prefer a title that actually has a trailer, so the hero button always plays something
        for (const pick of pool) {
          const type = pick.media_type === 'tv' ? 'tv' : 'movie';
          try {
            const v = await tmdb<{ results: Video[] }>(`/${type}/${pick.id}/videos`, { language: 'en-US' });
            const t = trailerOf(v);
            if (t) {
              setHero(pick);
              setVideo(t);
              return;
            }
          } catch {
            /* keep looking */
          }
        }
        setHero(pool[0]);
        setVideo(null);
      })
      .catch((e) => setError(String(e)));
  }, [keyPresent]);

  const rows = useMemo(() => {
    const base = [
      { title: 'الأكثر رواجاً الآن', path: '/trending/all/week', ranked: true, moreHref: '/browse/?type=movie&sort=popularity' },
      { title: 'أفلام جديدة', path: '/movie/now_playing', moreHref: '/browse/?type=movie&sort=release' },
      { title: 'مسلسلات رائجة', path: '/tv/popular', moreHref: '/browse/?type=tv&sort=popularity' },
      { title: 'أفلام الأعلى تقييماً', path: '/movie/top_rated', moreHref: '/browse/?type=movie&sort=rating' },
      { title: 'مسلسلات الأعلى تقييماً', path: '/tv/top_rated', moreHref: '/browse/?type=tv&sort=rating' },
      { title: 'قادم قريباً', path: '/movie/upcoming' },
      { title: 'مسلسلات تُعرض الآن', path: '/tv/on_the_air' },
    ];
    const movieRows = MOVIE_GENRES.map(([id, name]) => ({
      title: `أفلام ${name}`,
      path: '/discover/movie',
      params: { with_genres: id, sort_by: 'popularity.desc' },
      moreHref: `/browse/?type=movie&genre=${id}`,
    }));
    const tvRows = TV_GENRES.map(([id, name]) => ({
      title: `مسلسلات ${name}`,
      path: '/discover/tv',
      params: { with_genres: id, sort_by: 'popularity.desc' },
      moreHref: `/browse/?type=tv&genre=${id}`,
    }));
    return [...base, ...movieRows, ...tvRows];
  }, []);

  if (!keyPresent) return <div className="pt-16"><EmptyKey /></div>;

  if (error) {
    return (
      <div className="mx-auto max-w-lg px-6 py-32 text-center">
        <h1 className="text-xl font-extrabold">تعذّر الوصول إلى TMDB</h1>
        <p className="mt-3 text-sm text-muted">تحقّق من المفتاح أو من اتصال الشبكة، ثم أعد المحاولة.</p>
      </div>
    );
  }

  return (
    <div className="pb-16">
      {hero ? <Hero item={hero} video={video} onPlay={() => setOpenTrailer(true)} /> : <div className="pt-16"><HeroSkeleton /></div>}

      <div className="-mt-16 sm:-mt-24">
        <Top10Row />
        {rows.map((r, i) => (
          <Fragment key={r.title}>
            <Row title={r.title} path={r.path} params={(r as { params?: Record<string, string | number> }).params} moreHref={r.moreHref} ranked={(r as { ranked?: boolean }).ranked} />
            {i === 6 && <ProviderRows />}
          </Fragment>
        ))}
      </div>

      {openTrailer && video && hero && (
        <TrailerModal video={video} title={hero.title || hero.name || ''} onClose={() => setOpenTrailer(false)} />
      )}
    </div>
  );
}
