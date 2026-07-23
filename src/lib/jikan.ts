const BASE = "https://api.jikan.moe/v4";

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

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function jikan<T>(path: string, attempt = 0): Promise<T> {
  try {
    const res = await fetch(`${BASE}${path}`);
    if (res.status === 429 || res.status === 503 || (res.status >= 500 && res.status < 600)) {
      if (attempt < 4) {
        await sleep(600 * Math.pow(2, attempt) + Math.random() * 300);
        return jikan<T>(path, attempt + 1);
      }
    }
    if (!res.ok) throw new Error(`Jikan ${res.status}: ${path}`);
    return res.json();
  } catch (e) {
    if (attempt < 4) {
      await sleep(600 * Math.pow(2, attempt) + Math.random() * 300);
      return jikan<T>(path, attempt + 1);
    }
    throw e;
  }
}

export const getTopAiring = () =>
  jikan<{ data: Anime[] }>("/top/anime?filter=airing&sfw=true&limit=8").then((r) => r.data);

export const getTopRated = () =>
  jikan<{ data: Anime[] }>("/top/anime?limit=20&sfw=true").then((r) => r.data);

export const getMostPopular = () =>
  jikan<{ data: Anime[] }>("/top/anime?filter=bypopularity&limit=20&sfw=true").then((r) => r.data);

export const getUpcoming = () =>
  jikan<{ data: Anime[] }>("/top/anime?filter=upcoming&limit=20&sfw=true").then((r) => r.data);

export const getAnimeFull = (id: number) =>
  jikan<{ data: Anime }>(`/anime/${id}/full`).then((r) => r.data);
