import { createFileRoute } from "@tanstack/react-router";
import { fallbackById, fallbackLists } from "@/lib/anime-fallbacks";

const BASE = "https://api.jikan.moe/v4";
const MIN_REQUEST_INTERVAL_MS = 1_250;
const CACHE_TTL_MS = 30 * 60_000;
const RESOURCE_PATHS = {
  airing: "/top/anime?filter=airing&sfw=true&limit=8",
  top: "/top/anime?limit=20&sfw=true",
  popular: "/top/anime?filter=bypopularity&limit=20&sfw=true",
  upcoming: "/seasons/upcoming?limit=20&sfw=true",
  season: "/seasons/now?limit=20&sfw=true",
  favorites: "/top/anime?filter=favorite&limit=20&sfw=true",
  movies: "/top/anime?type=movie&limit=20&sfw=true",
} as const;

type Resource = keyof typeof RESOURCE_PATHS;

type CacheEntry = { expiresAt: number; payload: unknown };

const cache = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<unknown>>();
let requestQueue: Promise<unknown> = Promise.resolve();
let nextRequestAt = 0;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function json(payload: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(payload), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=120, stale-while-revalidate=1800",
      ...init?.headers,
    },
  });
}

function enqueue(task: () => Promise<Response>) {
  const run = requestQueue.then(async () => {
    const waitMs = Math.max(0, nextRequestAt - Date.now());
    if (waitMs > 0) await sleep(waitMs);
    nextRequestAt = Date.now() + MIN_REQUEST_INTERVAL_MS;
    return task();
  });

  requestQueue = run.catch(() => undefined);
  return run;
}

async function fetchJikan(path: string) {
  const cached = cache.get(path);
  if (cached && cached.expiresAt > Date.now()) return cached.payload;

  const pending = inflight.get(path);
  if (pending) return pending;

  const request = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8_000);

    try {
      const res = await enqueue(() =>
        fetch(`${BASE}${path}`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        }),
      );

      if (!res.ok) throw new Error(`Jikan ${res.status}`);

      const payload = await res.json();
      cache.set(path, { payload, expiresAt: Date.now() + CACHE_TTL_MS });
      return payload;
    } finally {
      clearTimeout(timeout);
    }
  })();

  inflight.set(path, request);

  try {
    return await request;
  } finally {
    inflight.delete(path);
  }
}

async function getList(resource: Resource) {
  try {
    return await fetchJikan(RESOURCE_PATHS[resource]);
  } catch {
    const fb = (fallbackLists as Record<string, typeof fallbackLists.airing>)[resource] ?? fallbackLists.top;
    return { data: fb, fallback: true };
  }
}

async function getAnime(id: number) {
  try {
    return await fetchJikan(`/anime/${id}/full`);
  } catch {
    const fallback = fallbackById.get(id);
    if (fallback) return { data: fallback, fallback: true };
    return { error: "Jikan is temporarily unavailable for this anime." };
  }
}

async function searchAnime(q: string) {
  const path = `/anime?q=${encodeURIComponent(q)}&sfw=true&limit=24&order_by=popularity`;
  try {
    return await fetchJikan(path);
  } catch {
    const needle = q.toLowerCase();
    const pool = [...fallbackLists.top, ...fallbackLists.popular, ...fallbackLists.season, ...fallbackLists.movies];
    const seen = new Set<number>();
    const data = pool.filter((a) => {
      if (seen.has(a.mal_id)) return false;
      seen.add(a.mal_id);
      const hay = `${a.title} ${a.title_english ?? ""}`.toLowerCase();
      return hay.includes(needle);
    });
    return { data, fallback: true };
  }
}

export const Route = createFileRoute("/api/public/jikan")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const resource = url.searchParams.get("resource");

        if (resource === "anime") {
          const id = Number(url.searchParams.get("id"));
          if (!Number.isFinite(id)) return json({ error: "Missing anime id." }, { status: 400 });

          const payload = await getAnime(id);
          return json(payload, "error" in payload ? { status: 503 } : undefined);
        }

        if (resource === "search") {
          const q = (url.searchParams.get("q") ?? "").trim();
          if (!q) return json({ data: [] });
          return json(await searchAnime(q));
        }

        if (resource && resource in RESOURCE_PATHS) {
          return json(await getList(resource as Resource));
        }

        return json({ error: "Unknown Jikan resource." }, { status: 400 });
      },
    },
  },
});
