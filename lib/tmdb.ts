import { TMDB_BASE, TMDB_KEY, hasKey } from './config';

export type MediaType = 'movie' | 'tv';

export interface Media {
  id: number;
  media_type?: MediaType | 'person';
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
}

export interface Cast {
  id: number;
  name: string;
  character?: string;
  profile_path: string | null;
  order?: number;
}

export interface Video {
  id: string;
  key: string;
  site: string;
  type: string;
  name: string;
  official?: boolean;
}

export interface Details extends Media {
  runtime?: number;
  episode_run_time?: number[];
  number_of_seasons?: number;
  number_of_episodes?: number;
  genres?: { id: number; name: string }[];
  tagline?: string;
  status?: string;
  credits?: { cast: Cast[] };
  videos?: { results: Video[] };
  similar?: { results: Media[] };
  recommendations?: { results: Media[] };
}

const cache = new Map<string, Promise<unknown>>();

async function fetchJson<T>(url: string): Promise<T> {
  let last: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`TMDB ${r.status}`);
      return (await r.json()) as T;
    } catch (err) {
      last = err;
      if (attempt === 0) await new Promise((res) => setTimeout(res, 700));
    }
  }
  throw last instanceof Error ? last : new Error('TMDB_UNREACHABLE');
}


export async function tmdb<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  if (!hasKey()) throw new Error('TMDB_KEY_MISSING');
  const qs = new URLSearchParams({ api_key: TMDB_KEY, language: 'ar-SA', ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])) });
  const url = `${TMDB_BASE}${path}?${qs.toString()}`;
  const hit = cache.get(url) as Promise<T> | undefined;
  if (hit) return hit;
  // one retry: mobile networks drop the first request often enough to matter
  const pending = fetchJson<T>(url).catch((err) => {
    cache.delete(url);
    throw err;
  });
  cache.set(url, pending);
  return pending;
}

/** Arabic first, English fallback when a field is empty. */
export async function tmdbWithFallback<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  try {
    const ar = await tmdb<T>(path, params);
    return ar;
  } catch {
    return tmdb<T>(path, { ...params, language: 'en-US' });
  }
}

export const titleOf = (m: Media): string => m.title || m.name || 'بدون عنوان';
export const yearOf = (m: Media): string => (m.release_date || m.first_air_date || '').slice(0, 4);
export const typeOf = (m: Media): MediaType => (m.media_type === 'tv' || (!m.title && !!m.name) ? 'tv' : 'movie');
export const hrefOf = (m: Media): string => `/title/?type=${typeOf(m)}&id=${m.id}`;

export function img(path: string | null | undefined, size = 'w500'): string | null {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}

/** Best playable video for a title: official YouTube trailer first, then teaser, featurette, clip. */
export function trailerOf(videos?: { results: Video[] }): Video | null {
  if (!videos?.results?.length) return null;
  const yt = videos.results.filter((v) => v.site === 'YouTube');
  const byLang = (list: Video[]) =>
    list.find((v) => (v as Video & { iso_639_1?: string }).iso_639_1 === 'ar') ||
    list.find((v) => (v as Video & { iso_639_1?: string }).iso_639_1 === 'en') ||
    list[0];
  const tiers = [
    yt.filter((v) => v.type === 'Trailer' && v.official),
    yt.filter((v) => v.type === 'Trailer'),
    yt.filter((v) => v.type === 'Teaser'),
    yt.filter((v) => v.type === 'Featurette'),
    yt.filter((v) => v.type === 'Clip'),
    yt,
  ];
  for (const tier of tiers) {
    const pick = byLang(tier);
    if (pick) return pick;
  }
  return null;
}

export const youtubeWatchUrl = (key: string): string => `https://www.youtube.com/watch?v=${key}`;

/** Used when a title has no video at all: send people to YouTube search instead of a dead button. */
export const youtubeSearchUrl = (title: string): string =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(`${title} إعلان رسمي trailer`)}`;

export const videoWatchUrl = (v: Video): string =>
  v.site === 'YouTube' ? youtubeWatchUrl(v.key) : `https://vimeo.com/${v.key}`;
