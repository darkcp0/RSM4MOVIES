'use client';

import Link from 'next/link';
import { Info, Play, Star } from 'lucide-react';
import { hrefOf, img, titleOf, typeOf, yearOf, type Media, type Video } from '@/lib/tmdb';
import { genreName } from '@/lib/genres';

export default function Hero({ item, video, onPlay }: { item: Media; video: Video | null; onPlay: () => void }) {
  const backdrop = img(item.backdrop_path, 'original') || img(item.poster_path, 'original');
  const genres = (item.genre_ids ?? []).slice(0, 3).map(genreName).filter(Boolean);

  return (
    <section className="relative h-[72vh] min-h-[440px] w-full">
      {backdrop && (
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={backdrop} alt={titleOf(item)} className="h-full w-full object-cover object-top" />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-l from-ink via-ink/70 to-ink/10" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-ink to-transparent" />

      <div className="absolute inset-x-0 bottom-16 mx-auto max-w-[1700px] px-4 sm:bottom-24 sm:px-8">
        <div className="max-w-2xl animate-fadeUp">
          <span className="inline-flex items-center gap-1 rounded bg-brand/90 px-2 py-0.5 text-[11px] font-black">
            {typeOf(item) === 'tv' ? 'مسلسل' : 'فيلم'} رائج
          </span>
          <h1 className="mt-3 text-3xl font-black leading-tight sm:text-5xl">{titleOf(item)}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-white/80">
            <span className="flex items-center gap-1 font-bold text-gold">
              <Star size={14} className="fill-gold" strokeWidth={0} /> {item.vote_average ? item.vote_average.toFixed(1) : '—'}
            </span>
            <span className="text-white/40">|</span>
            <span>{yearOf(item)}</span>
            {genres.length > 0 && (
              <>
                <span className="text-white/40">|</span>
                <span>{genres.join(' · ')}</span>
              </>
            )}
          </div>
          <p className="clamp-3 mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
            {item.overview || 'لا يوجد وصف بالعربية لهذا العمل.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={onPlay}
              disabled={!video}
              className="inline-flex items-center gap-2 rounded bg-white px-6 py-2.5 text-sm font-extrabold text-black transition hover:bg-white/90 disabled:opacity-50"
            >
              <Play size={18} className="fill-black" strokeWidth={0} /> {video ? 'شاهد الإعلان' : 'لا يوجد إعلان'}
            </button>
            <Link href={hrefOf(item)} className="inline-flex items-center gap-2 rounded bg-white/20 px-6 py-2.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/30">
              <Info size={18} /> التفاصيل
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
