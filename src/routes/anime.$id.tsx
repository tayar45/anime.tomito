import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getAnimeFull } from "@/lib/jikan";
import { SiteNav } from "@/components/SiteNav";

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
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(animeQO(Number(params.id))),
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title_english || loaderData?.title || "Anime"} — Otaku` },
      {
        name: "description",
        content: loaderData?.synopsis?.slice(0, 155) || "Anime details on Otaku.",
      },
      {
        property: "og:title",
        content: loaderData?.title_english || loaderData?.title || "Anime",
      },
      {
        property: "og:description",
        content: loaderData?.synopsis?.slice(0, 155) || "",
      },
      { property: "og:type", content: "video.tv_show" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(loaderData?.images?.jpg?.large_image_url
        ? [
            { property: "og:image", content: loaderData.images.jpg.large_image_url },
            { name: "twitter:image", content: loaderData.images.jpg.large_image_url },
          ]
        : []),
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
  const { data: a } = useSuspenseQuery(animeQO(Number(id)));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />

      <div className="relative h-[60vh] min-h-[420px] w-full overflow-hidden">
        <img
          src={a.images.jpg.large_image_url}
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
            <Link to="/" className="text-xs uppercase tracking-widest text-muted-foreground hover:text-primary">
              ← Back
            </Link>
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
