const ANILIST_URL = "https://graphql.anilist.co";

const MEDIA_PAGE_QUERY = `query (
  $page: Int = 1
  $perPage: Int = 25
  $sort: [MediaSort] = [POPULARITY_DESC]
  $type: MediaType = ANIME
  $format: MediaFormat
  $status: MediaStatus
  $season: MediaSeason
  $seasonYear: Int
  $search: String
) {
  Page(page: $page, perPage: $perPage) {
    pageInfo { hasNextPage currentPage }
    media(
      type: $type sort: $sort format: $format
      status: $status season: $season seasonYear: $seasonYear
      search: $search
    ) {
      id
      idMal
      title { romaji english native }
      coverImage { large medium }
      bannerImage
      description(asHtml: false)
      averageScore
      popularity
      favourites
      format
      status
      episodes
      duration
      season
      seasonYear
      source
      genres
      studios(isMain: true) { nodes { id name } }
      trailer { id site }
      rankings { rank type context year season allTime }
    }
  }
}`;

const MEDIA_DETAIL_QUERY = `query ($id: Int!) {
  Media(id: $id, type: ANIME) {
    id
    idMal
    title { romaji english native }
    coverImage { large medium }
    bannerImage
    description(asHtml: false)
    averageScore
    meanScore
    popularity
    favourites
    format
    status
    episodes
    duration
    season
    seasonYear
    source
    genres
    studios(isMain: true) { nodes { id name } }
    trailer { id site }
    rankings { rank type context year season allTime }
    nextAiringEpisode { episode }
  }
}`;

export interface AniMedia {
  id: number;
  idMal: number | null;
  title: { romaji: string; english: string | null; native: string | null };
  coverImage: { large: string | null; medium: string | null };
  bannerImage: string | null;
  description: string | null;
  averageScore: number | null;
  popularity: number | null;
  favourites: number | null;
  format: string | null;
  status: string | null;
  episodes: number | null;
  duration: number | null;
  season: string | null;
  seasonYear: number | null;
  source: string | null;
  genres: string[];
  studios: { nodes: { id: number; name: string }[] };
  trailer: { id: string; site: string } | null;
  rankings: { rank: number; type: string; context: string; year: number | null; season: string | null; allTime: boolean | null }[];
  nextAiringEpisode: { episode: number } | null;
}

export interface AniPageResponse {
  data: {
    Page: {
      pageInfo: { hasNextPage: boolean; currentPage: number };
      media: AniMedia[];
    };
  };
}

export interface AniDetailResponse {
  data: { Media: AniMedia };
}

let lastRequestAt = 0;

async function rateLimit() {
  const diff = 700 - (Date.now() - lastRequestAt);
  if (diff > 0) await new Promise((r) => setTimeout(r, diff));
  lastRequestAt = Date.now();
}

async function anilistFetch<T>(query: string, variables: Record<string, unknown>, retries = 3): Promise<T> {
  let lastErr: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, 2000 * attempt));
    await rateLimit();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);

    try {
      const res = await fetch(ANILIST_URL, {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ query, variables }),
      });
      clearTimeout(timeout);

      if (res.status === 429 || res.status === 503 || res.status === 504) {
        lastErr = new Error(`AniList ${res.status}`);
        continue;
      }

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.errors?.[0]?.message || `AniList ${res.status}`);
      }

      return await res.json();
    } catch (err: any) {
      clearTimeout(timeout);
      lastErr = err;
      if (err?.name === "AbortError") continue;
      throw err;
    }
  }

  throw lastErr ?? new Error("AniList: max retries exceeded");
}

function stripHtml(html: string | null): string | null {
  if (!html) return null;
  return html.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#039;/g, "'").replace(/&quot;/g, '"').trim() || null;
}

function mapMedia(m: AniMedia) {
  const rankEntry = m.rankings?.find((r) => r.type === "RANK" && r.context === "ANIME");

  return {
    mal_id: m.id,
    idMal: m.idMal,
    title: m.title.english || m.title.romaji || "",
    title_english: m.title.english,
    images: {
      jpg: {
        image_url: m.coverImage?.medium || m.coverImage?.large || "",
        large_image_url: m.coverImage?.large || m.coverImage?.medium || "",
      },
    },
    synopsis: stripHtml(m.description),
    score: m.averageScore != null ? m.averageScore / 10 : null,
    scored_by: null,
    rank: rankEntry?.rank ?? null,
    popularity: m.popularity,
    members: m.popularity,
    favorites: m.favourites,
    episodes: m.episodes,
    status: m.status,
    type: m.format,
    year: m.seasonYear,
    season: m.season?.toLowerCase() ?? null,
    duration: m.duration ? `${m.duration} min per ep` : null,
    rating: null,
    source: m.source,
    aired: { string: m.seasonYear ? `${m.season} ${m.seasonYear}` : null },
    genres: m.genres?.map((name, i) => ({ mal_id: i, name })) || [],
    themes: [],
    studios: m.studios?.nodes?.map((s) => ({ mal_id: s.id, name: s.name })) || [],
    trailer: m.trailer
      ? {
          youtube_id: m.trailer.site === "youtube" ? m.trailer.id : null,
          embed_url: m.trailer.site === "youtube" ? `https://www.youtube.com/embed/${m.trailer.id}` : null,
          url: m.trailer.site === "youtube" ? `https://www.youtube.com/watch?v=${m.trailer.id}` : null,
        }
      : { youtube_id: null, embed_url: null, url: null },
    background: m.bannerImage,
    nextAiringEpisode: m.nextAiringEpisode?.episode ?? null,
  };
}

function getCurrentSeason() {
  const month = new Date().getMonth();
  const year = new Date().getFullYear();
  if (month === 11 || month <= 1) return { season: "WINTER" as const, seasonYear: year };
  if (month <= 4) return { season: "SPRING" as const, seasonYear: year };
  if (month <= 7) return { season: "SUMMER" as const, seasonYear: year };
  return { season: "FALL" as const, seasonYear: year };
}

interface ListOptions {
  page?: number;
  sort?: string[];
  format?: string;
  status?: string;
  season?: string;
  seasonYear?: number;
  search?: string;
}

async function fetchMediaList(opts: ListOptions) {
  const variables: Record<string, unknown> = {
    page: opts.page ?? 1,
    perPage: 25,
    sort: opts.sort ?? ["POPULARITY_DESC"],
    type: "ANIME",
  };
  if (opts.format) variables.format = opts.format;
  if (opts.status) variables.status = opts.status;
  if (opts.season) variables.season = opts.season;
  if (opts.seasonYear) variables.seasonYear = opts.seasonYear;
  if (opts.search) variables.search = opts.search;

  const res = await anilistFetch<AniPageResponse>(MEDIA_PAGE_QUERY, variables);
  const page = res.data.Page;

  return {
    data: page.media.map(mapMedia),
    pagination: {
      last_visible_page: page.pageInfo.hasNextPage ? page.pageInfo.currentPage + 1 : page.pageInfo.currentPage,
      has_next_page: page.pageInfo.hasNextPage,
      current_page: page.pageInfo.currentPage,
      items: { count: page.media.length, total: page.media.length, per_page: 25 },
    },
  };
}

export const getTopAiring = (page = 1) =>
  fetchMediaList({ page, sort: ["TRENDING_DESC", "POPULARITY_DESC"], status: "RELEASING" });

export const getTopRated = (page = 1) =>
  fetchMediaList({ page, sort: ["SCORE_DESC"] });

export const getMostPopular = (page = 1) =>
  fetchMediaList({ page, sort: ["POPULARITY_DESC"] });

export const getUpcoming = (page = 1) =>
  fetchMediaList({ page, sort: ["POPULARITY_DESC"], status: "NOT_YET_RELEASED" });

export const getSeasonNow = (page = 1) => {
  const { season, seasonYear } = getCurrentSeason();
  return fetchMediaList({ page, sort: ["POPULARITY_DESC"], season, seasonYear });
};

export const getTopFavorites = (page = 1) =>
  fetchMediaList({ page, sort: ["FAVOURITES_DESC"] });

export const getTopMovies = (page = 1) =>
  fetchMediaList({ page, sort: ["SCORE_DESC"], format: "MOVIE" });

export const getAnimeFull = async (id: number) => {
  const res = await anilistFetch<AniDetailResponse>(MEDIA_DETAIL_QUERY, { id });
  return mapMedia(res.data.Media);
};

export const searchAnime = (q: string, page = 1) =>
  fetchMediaList({ page, sort: ["POPULARITY_DESC"], search: q });

export const searchAnimeFiltered = (q: string, page = 1, format?: string, status?: string) =>
  fetchMediaList({ page, sort: ["POPULARITY_DESC"], search: q, format, status });
