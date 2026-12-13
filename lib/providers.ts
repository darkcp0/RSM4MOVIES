import { tmdb } from './tmdb';

export const REGION = 'MA';

export interface Provider {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
  display_priority?: number;
}

/** Order we want rows in for Morocco. Only providers that TMDB actually returns for MA survive. */
const PREFERRED = [8, 119, 1715, 630, 344, 677];

let cache: Promise<Provider[]> | null = null;

export function maProviders(): Promise<Provider[]> {
  if (!cache) {
    cache = Promise.all([
      tmdb<{ results: Provider[] }>('/watch/providers/movie', { watch_region: REGION }),
      tmdb<{ results: Provider[] }>('/watch/providers/tv', { watch_region: REGION }),
    ])
      .then(([movies, tv]) => {
        const byId = new Map<number, Provider>();
        [...(movies.results ?? []), ...(tv.results ?? [])].forEach((p) => byId.set(p.provider_id, p));
        const list = PREFERRED.map((id) => byId.get(id)).filter((p): p is Provider => Boolean(p));
        return list;
      })
      .catch(() => {
        cache = null;
        return [] as Provider[];
      });
  }
  return cache;
}

export const providerLogo = (p: Provider, size = 'w92'): string | null =>
  p.logo_path ? `https://image.tmdb.org/t/p/${size}${p.logo_path}` : null;

/** Provider rows are only shown when TMDB really has titles for that provider in MA. */
export async function providerCounts(p: Provider): Promise<{ movie: number; tv: number }> {
  const q = { watch_region: REGION, with_watch_providers: p.provider_id, sort_by: 'popularity.desc' };
  const [m, t] = await Promise.all([
    tmdb<{ total_results: number }>('/discover/movie', q).catch(() => ({ total_results: 0 })),
    tmdb<{ total_results: number }>('/discover/tv', q).catch(() => ({ total_results: 0 })),
  ]);
  return { movie: m.total_results ?? 0, tv: t.total_results ?? 0 };
}
