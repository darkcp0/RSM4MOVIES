'use client';

import { Fragment, useEffect, useMemo, useState } from 'react';
import Row from './Row';
import { maProviders, providerCounts, REGION, type Provider } from '@/lib/providers';

function ProviderRow({ p, kind }: { p: Provider; kind: 'movie' | 'tv' }) {
  const params = useMemo(
    () => ({
      watch_region: REGION,
      with_watch_providers: p.provider_id,
      sort_by: 'popularity.desc',
      'vote_count.gte': kind === 'movie' ? 50 : 20,
    }),
    [p.provider_id, kind]
  );
  return (
    <Row
      title={`${kind === 'movie' ? 'أفلام' : 'مسلسلات'} على ${p.provider_name}`}
      path={`/discover/${kind}`}
      params={params}
      moreHref={`/browse/?type=${kind}&provider=${p.provider_id}`}
    />
  );
}

export default function ProviderRows() {
  const [ready, setReady] = useState<{ p: Provider; movie: number; tv: number }[] | null>(null);

  useEffect(() => {
    let alive = true;
    maProviders()
      .then(async (list) => {
        const withCounts = await Promise.all(list.map(async (p) => ({ p, ...(await providerCounts(p)) })));
        if (!alive) return;
        setReady(withCounts.filter((c) => c.movie > 0 || c.tv > 0).slice(0, 4));
      })
      .catch(() => alive && setReady([]));
    return () => {
      alive = false;
    };
  }, []);

  if (!ready || ready.length === 0) return null;

  return (
    <>
      {ready.map(({ p, movie, tv }) => (
        <Fragment key={p.provider_id}>
          {movie > 0 && <ProviderRow p={p} kind="movie" />}
          {tv > 0 && <ProviderRow p={p} kind="tv" />}
        </Fragment>
      ))}
    </>
  );
}
