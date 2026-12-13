import type { Media } from './tmdb';

export interface ListItem {
  id: number;
  media_type: 'movie' | 'tv';
  title: string;
  poster_path: string | null;
  vote_average: number;
  year: string;
}

const KEY = 'rsm4movies:list:v1';
const EVENT = 'rsm-list-change';

function read(): ListItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as ListItem[]) : [];
  } catch {
    return [];
  }
}

function write(items: ListItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* storage full or blocked: the list just stays as it was */
  }
  window.dispatchEvent(new Event(EVENT));
}

export const toListItem = (m: Media): ListItem => ({
  id: m.id,
  media_type: (m.media_type === 'tv' || (!m.title && !!m.name) ? 'tv' : 'movie') as 'movie' | 'tv',
  title: m.title || m.name || 'بدون عنوان',
  poster_path: m.poster_path ?? null,
  vote_average: m.vote_average ?? 0,
  year: (m.release_date || m.first_air_date || '').slice(0, 4),
});

export function getList(): ListItem[] {
  if (typeof window === 'undefined') return [];
  return read();
}

export function isSaved(id: number, mediaType: string): boolean {
  return getList().some((i) => i.id === id && i.media_type === mediaType);
}

export function toggleItem(item: ListItem): boolean {
  const items = read();
  const idx = items.findIndex((i) => i.id === item.id && i.media_type === item.media_type);
  if (idx >= 0) {
    items.splice(idx, 1);
    write(items);
    return false;
  }
  write([item, ...items]);
  return true;
}

export function removeItem(id: number, mediaType: string) {
  write(read().filter((i) => !(i.id === id && i.media_type === mediaType)));
}

export function onListChange(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}
