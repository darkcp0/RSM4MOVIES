export interface RowDef {
  key: string;
  title: string;
  type: 'movie' | 'tv' | 'mixed';
  path: string;
  params?: Record<string, string | number>;
}

export const MOVIE_GENRES: [number, string][] = [
  [28, 'أكشن'],
  [12, 'مغامرة'],
  [16, 'أنيميشن'],
  [35, 'كوميديا'],
  [80, 'جريمة'],
  [99, 'وثائقي'],
  [18, 'دراما'],
  [10751, 'عائلي'],
  [14, 'فانتازيا'],
  [36, 'تاريخ'],
  [27, 'رعب'],
  [10402, 'موسيقى'],
  [9648, 'غموض'],
  [10749, 'رومانسي'],
  [878, 'خيال علمي'],
  [10714, 'فيلم تلفزيوني'],
  [53, 'إثارة'],
  [10752, 'حرب'],
  [37, 'غربي'],
];

export const TV_GENRES: [number, string][] = [
  [10759, 'أكشن ومغامرة'],
  [16, 'أنيميشن'],
  [35, 'كوميديا'],
  [80, 'جريمة'],
  [99, 'وثائقي'],
  [18, 'دراما'],
  [10751, 'عائلي'],
  [10762, 'أطفال'],
  [9648, 'غموض'],
  [10763, 'أخبار'],
  [10764, 'واقعي'],
  [10765, 'خيال علمي وفانتازيا'],
  [10766, 'دراما متسلسلة'],
  [10767, 'حوارية'],
  [10768, 'حرب وسياسة'],
  [37, 'غربي'],
];

export const GENRE_NAME: Record<number, string> = Object.fromEntries([...MOVIE_GENRES, ...TV_GENRES]);

export function genreName(id: number): string {
  return GENRE_NAME[id] ?? '';
}
