export interface AnimeImage {
  jpg: { image_url: string; large_image_url: string; small_image_url?: string };
  webp?: { image_url: string; large_image_url: string };
}

export interface Anime {
  mal_id: number;
  idMal?: number | null;
  title: string;
  title_english?: string | null;
  images: AnimeImage;
  synopsis?: string | null;
  score?: number | null;
  scored_by?: number | null;
  rank?: number | null;
  popularity?: number | null;
  members?: number | null;
  favorites?: number | null;
  episodes?: number | null;
  status?: string | null;
  type?: string | null;
  year?: number | null;
  season?: string | null;
  duration?: string | null;
  rating?: string | null;
  source?: string | null;
  aired?: { from?: string | null; to?: string | null; string?: string | null };
  genres?: { mal_id: number; name: string }[];
  themes?: { mal_id: number; name: string }[];
  studios?: { mal_id: number; name: string }[];
  trailer?: { youtube_id?: string | null; embed_url?: string | null; url?: string | null };
  background?: string | null;
  nextAiringEpisode?: number | null;
}

export interface PaginationMeta {
  last_visible_page: number;
  has_next_page: boolean;
  current_page: number;
  items: { count: number; total: number; per_page: number };
}

export interface AnimeListResponse {
  data: Anime[];
  pagination?: PaginationMeta;
}

export {
  getTopAiring,
  getTopRated,
  getMostPopular,
  getUpcoming,
  getSeasonNow,
  getTopFavorites,
  getTopMovies,
  getAnimeFull,
  searchAnime,
  searchAnimeFiltered,
} from "@/lib/anilist";
