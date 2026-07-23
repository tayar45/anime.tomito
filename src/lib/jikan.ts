const BASE = "https://api.jikan.moe/v4";
const MIN_REQUEST_INTERVAL_MS = 1_250;
const CACHE_TTL_MS = 30 * 60_000;

type CachedResponse = { expiresAt: number; value: unknown };

const responseCache = new Map<string, CachedResponse>();
const inflightRequests = new Map<string, Promise<unknown>>();

let requestQueue: Promise<unknown> = Promise.resolve();
let nextRequestAt = 0;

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

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

class JikanRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly path: string,
    message: string,
  ) {
    super(`Jikan ${status}: ${path}${message ? ` — ${message}` : ""}`);
    this.name = "JikanRequestError";
  }
}

function enqueueJikanRequest(task: () => Promise<Response>) {
  const run = requestQueue.then(async () => {
    const waitMs = Math.max(0, nextRequestAt - Date.now());
    if (waitMs > 0) await sleep(waitMs);
    nextRequestAt = Date.now() + MIN_REQUEST_INTERVAL_MS;
    return task();
  });

  requestQueue = run.catch(() => undefined);
  return run;
}

async function readJson(res: Response) {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

async function jikan<T>(path: string): Promise<T> {
  const cached = responseCache.get(path);
  if (cached && cached.expiresAt > Date.now()) return cached.value as T;

  const pending = inflightRequests.get(path) as Promise<T> | undefined;
  if (pending) return pending;

  const request = (async () => {
    try {
      const res = await enqueueJikanRequest(() =>
        fetch(`${BASE}${path}`, { headers: { Accept: "application/json" } }),
      );
      const body = await readJson(res);

      if (!res.ok) {
        if (cached) return cached.value as T;

        const message =
          body && typeof body === "object" && "message" in body && typeof body.message === "string"
            ? body.message
            : res.statusText;
        throw new JikanRequestError(res.status, path, message);
      }

      responseCache.set(path, { value: body, expiresAt: Date.now() + CACHE_TTL_MS });
      return body as T;
    } catch (error) {
      if (cached) return cached.value as T;
      throw error;
    }
  })();

  inflightRequests.set(path, request);

  try {
    return await request;
  } finally {
    inflightRequests.delete(path);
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
