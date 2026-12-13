'use client';

import Link from 'next/link';
import { Info, Play, Star } from 'lucide-react';
import { hrefOf, img, titleOf, typeOf, yearOf, type Media } from '@/lib/tmdb';
import { genreName } from '@/lib/genres';
import BookmarkButton from './BookmarkButton';

export default function Card({ item, rank }: { item: Media; rank?: number }) {
  const poster = img(item.poster_path, 'w342');
  const type = typeOf(item);
  const genres = (item.genre_ids ?? []).slice(0, 2).map(genreName).filter(Boolean);

  return (
    <div className="group relative w-[132px] shrink-0 sm:w-[158px] md:w-[176px]">
      <Link
        href={hrefOf(item)}
        className="relative block aspect-[2/3] overflow-hidden rounded-md bg-card ring-1 ring-white/5 transition-all duration-300 group-hover:z-20 group-hover:scale-105 group-hover:ring-white/25"
      >
        {poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={poster} alt={titleOf(item)} loading="lazy" decoding="async" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-card to-ink p-3 text-center text-[11px] text-white/60">
            {titleOf(item)}
          </div>
        )}

        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/95 via-black/45 to-transparent p-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <div className="mb-1.5 flex items-center gap-2 text-[11px] font-bold text-[#46d369]">
            <span className="flex items-center gap-0.5 text-gold">
              <Star size={11} className="fill-gold" strokeWidth={0} /> {item.vote_average ? item.vote_average.toFixed(1) : '—'}
            </span>
            <span className="text-white/60">{yearOf(item)}</span>
          </div>
          <div className="clamp-2 text-[10px] leading-4 text-white/70">{genres.join(' · ') || (type === 'tv' ? 'مسلسل' : 'فيلم')}</div>
          <div className="mt-2 flex items-center gap-1.5">
            <span className="flex flex-1 items-center justify-center gap-1 rounded bg-white px-2 py-1 text-[11px] font-extrabold text-black">
              <Play size={11} className="fill-black" strokeWidth={0} /> شاهد
            </span>
            <span className="grid h-6 w-6 place-items-center rounded-full border border-white/40 text-white/90">
              <Info size={11} />
            </span>
          </div>
        </div>
      </Link>

      <div className="absolute left-1.5 top-1.5 z-20">
        <BookmarkButton item={item} />
      </div>

      {typeof rank === 'number' && (
        <span className="pointer-events-none absolute -right-1 -top-2 z-10 rounded bg-brand px-1.5 py-0.5 text-[10px] font-black">{rank}</span>
      )}

      <div className="mt-1.5 px-0.5">
        <Link href={hrefOf(item)} className="clamp-2 text-[12px] font-bold leading-4 text-white/90 hover:text-white">{titleOf(item)}</Link>
      </div>
    </div>
  );
}
