/**
 * The only place the TMDB key lives.
 * Drop the v3 API key in here (or set NEXT_PUBLIC_TMDB_KEY at build time)
 * and every page picks it up. Nothing else needs to change.
 */
export const TMDB_KEY: string = process.env.NEXT_PUBLIC_TMDB_KEY || 'd277c9b6f6b6d1843cbc58999bc4ff7f';

export const TMDB_BASE = 'https://api.themoviedb.org/3';
export const IMG = 'https://image.tmdb.org/t/p';
export const SITE_NAME = 'RSM4MOVIES';

export const hasKey = (): boolean => TMDB_KEY.trim().length > 0;

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';
