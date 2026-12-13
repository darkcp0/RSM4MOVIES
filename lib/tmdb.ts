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

export async function tmdb<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  if (!hasKey()) throw new Error('TMDB_KEY_MISSING');
  const qs = new URLSearchParams({ api_key: TMDB_KEY, language: 'ar-SA', ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])) });
  const url = `${TMDB_BASE}${path}?${qs.toString()}`;
  if (!cache.has(url)) {
    cache.set(
      url,
      fetch(url).then((r) => {
        if (!r.ok) throw new Error(`TMDB ${r.status}`);
        return r.json();
      })
    );
  }
  return cache.get(url) as Promise<T>;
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

export function trailerOf(videos?: { results: Video[] }): Video | null {
  if (!videos?.results?.length) return null;
  const yt = videos.results.filter((v) => v.site === 'YouTube');
  return (
    yt.find((v) => v.type === 'Trailer' && v.official) ||
    yt.find((v) => v.type === 'Trailer') ||
    yt.find((v) => v.type === 'Teaser') ||
    yt.find((v) => v.type === 'Featurette') ||
    yt.find((v) => v.type === 'Clip') ||
    yt[0] ||
    null
  );
}
