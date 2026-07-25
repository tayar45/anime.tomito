export interface AnimeImage {
  jpg: { image_url: string; large_image_url: string; small_image_url?: string };
  webp?: { image_url: string; large_image_url: string };
}

export interface Anime {
  mal_id: number;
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
}

async function jikan<T>(resource: string, extra?: Record<string, string | number>): Promise<T> {
  const params = new URLSearchParams({ resource });
  if (extra) {
    for (const [k, v] of Object.entries(extra)) params.set(k, String(v));
  }

  const res = await fetch(`/api/public/jikan?${params.toString()}`, {
    headers: { Accept: "application/json" },
  });
  const body = await res.json();

  if (!res.ok) throw new Error(body?.error || `Jikan proxy ${res.status}`);
  return body;
}

export const getTopAiring = () => jikan<{ data: Anime[] }>("airing").then((r) => r.data);
export const getTopRated = () => jikan<{ data: Anime[] }>("top").then((r) => r.data);
export const getMostPopular = () => jikan<{ data: Anime[] }>("popular").then((r) => r.data);
export const getUpcoming = () => jikan<{ data: Anime[] }>("upcoming").then((r) => r.data);
export const getSeasonNow = () => jikan<{ data: Anime[] }>("season").then((r) => r.data);
export const getTopFavorites = () => jikan<{ data: Anime[] }>("favorites").then((r) => r.data);
export const getTopMovies = () => jikan<{ data: Anime[] }>("movies").then((r) => r.data);

export const getAnimeFull = (id: number) => jikan<{ data: Anime }>("anime", { id }).then((r) => r.data);

export const searchAnime = (q: string) =>
  jikan<{ data: Anime[] }>("search", { q }).then((r) => r.data);
