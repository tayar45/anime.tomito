import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { getAnimeFull } from "@/lib/jikan";
import { SiteNav } from "@/components/SiteNav";
import { BottomNav } from "@/components/BottomNav";

const animeQO = (id: number) =>
  queryOptions({
    queryKey: ["anime", id],
    queryFn: () => getAnimeFull(id),
    retry: false,
    staleTime: 30 * 60_000,
    gcTime: 60 * 60_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

export const Route = createFileRoute("/anime/$id")({
  head: () => ({
    meta: [
      { title: "Anime Details — Otaku" },
      {
        name: "description",
        content: "View anime synopsis, stats, genres, studio details, and trailers in Otaku.",
      },
      {
        property: "og:title",
        content: "Anime Details — Otaku",
      },
      {
        property: "og:description",
        content: "Anime synopsis, stats, genres, and trailer details.",
      },
      { property: "og:type", content: "video.tv_show" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Detail,
  errorComponent: ({ error }) => (
    <div className="p-10 text-destructive">Failed to load: {error.message}</div>
  ),
  notFoundComponent: () => <div className="p-10">Anime not found.</div>,
});

function Detail() {
  const { id } = Route.useParams();
  const { data: a, isLoading, error, refetch, isFetching } = useQuery(animeQO(Number(id)));

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <SiteNav />
        <div className="h-[60vh] min-h-[420px] bg-muted animate-pulse" />
      </div>
    );
  }

  if (error || !a) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <SiteNav />
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="max-w-md text-muted-foreground">
            AniList is temporarily unavailable for this anime. Try again in a moment.
          </div>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded border border-primary/50 bg-primary/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary transition hover:bg-primary/20 disabled:opacity-50"
          >
            {isFetching ? "Retrying…" : "↻ Try again"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />

      <div className="relative h-[60vh] min-h-[420px] w-full overflow-hidden">
        <img
          src={a.background || a.images.jpg.large_image_url}
          alt=""
          className="h-full w-full object-cover object-top blur-sm scale-105 opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
      </div>

      <div className="relative z-10 -mt-64 px-6 md:px-10 pb-20">
        <div className="mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8">
          <div>
            <img
              src={a.images.jpg.large_image_url}
              alt={a.title}
              className="w-full rounded-lg ring-1 ring-border shadow-2xl"
            />
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              {a.score ? <Stat label="Score" value={`★ ${a.score.toFixed(2)}`} /> : null}
              {a.rank ? <Stat label="Rank" value={`#${a.rank}`} /> : null}
              {a.popularity ? <Stat label="Popularity" value={`#${a.popularity}`} /> : null}
              {a.members ? <Stat label="Members" value={a.members.toLocaleString()} /> : null}
            </div>
          </div>

          <div>
            <h1 className="mt-2 text-4xl md:text-5xl font-bold leading-tight">
              {a.title_english || a.title}
            </h1>
            {a.title_english && a.title !== a.title_english ? (
              <div className="mt-1 text-muted-foreground">{a.title}</div>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-2">
              {a.genres?.map((g) => (
                <span key={g.mal_id} className="rounded-full border border-border bg-card px-3 py-1 text-xs uppercase tracking-wider">
                  {g.name}
                </span>
              ))}
            </div>

            {a.type === "TV" ? (
              <div className="mt-5 flex gap-3">
                <Link
                  to="/watch/$id"
                  params={{ id: String(a.mal_id) }}
                  search={{ ep: 1, lang: "sub" }}
                  className="inline-flex items-center gap-2 rounded bg-primary px-6 py-3 text-sm font-bold uppercase tracking-wider text-primary-foreground transition hover:brightness-110"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                  Watch Episodes
                </Link>
              </div>
            ) : null}

            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <Meta label="Type" value={a.type} />
              <Meta label="Episodes" value={a.episodes} />
              <Meta label="Status" value={a.status} />
              <Meta label="Aired" value={a.aired?.string} />
              <Meta label="Season" value={a.season && a.year ? `${a.season} ${a.year}` : a.year} />
              <Meta label="Studio" value={a.studios?.map((s) => s.name).join(", ")} />
              <Meta label="Source" value={a.source} />
              <Meta label="Rating" value={a.rating} />
            </div>

            <div className="mt-8">
              <h2 className="text-sm uppercase tracking-widest text-muted-foreground">Synopsis</h2>
              <p className="mt-2 leading-relaxed text-foreground/90 whitespace-pre-line">
                {a.synopsis || "No synopsis available."}
              </p>
            </div>

            {a.trailer?.embed_url ? (
              <div className="mt-8">
                <h2 className="text-sm uppercase tracking-widest text-muted-foreground mb-3">Trailer</h2>
                <div className="aspect-video overflow-hidden rounded-lg ring-1 ring-border">
                  <iframe
                    src={a.trailer.embed_url}
                    title="Trailer"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              </div>
            ) : null}

            {a.background ? (
              <div className="mt-8">
                <h2 className="text-sm uppercase tracking-widest text-muted-foreground">Background</h2>
                <p className="mt-2 leading-relaxed text-foreground/80">{a.background}</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded border border-border bg-card px-3 py-2">
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="text-sm font-bold text-accent">{value}</div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value?: string | number | null }) {
  if (!value) return null;
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  );
}
