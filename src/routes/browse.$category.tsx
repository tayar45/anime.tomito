import { createFileRoute, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { SiteNav } from "@/components/SiteNav";
import { BottomNav } from "@/components/BottomNav";
import { AnimeGrid } from "@/components/AnimeGrid";
import { PaginationNav } from "@/components/PaginationNav";
import { useI18n } from "@/lib/i18n";
import { airingQO, topQO, popularQO, upcomingQO, seasonQO, favoritesQO, moviesQO } from "@/lib/anime-queries";

const CATEGORIES = {
  trending: { qo: airingQO, titleKey: "rail.trending", navKey: "nav.trending" },
  season: { qo: seasonQO, titleKey: "rail.season", navKey: "nav.season" },
  popular: { qo: popularQO, titleKey: "rail.popular", navKey: "nav.popular" },
  top: { qo: topQO, titleKey: "rail.top", navKey: "nav.top" },
  favorites: { qo: favoritesQO, titleKey: "rail.favorites", navKey: "nav.favorites" },
  movies: { qo: moviesQO, titleKey: "rail.movies", navKey: "nav.movies" },
  upcoming: { qo: upcomingQO, titleKey: "rail.upcoming", navKey: "nav.upcoming" },
} as const;

type Cat = keyof typeof CATEGORIES;

const browseSearchSchema = z.object({ page: z.coerce.number().int().min(1).optional().default(1) });

export const Route = createFileRoute("/browse/$category")({
  validateSearch: (s) => browseSearchSchema.parse(s),
  beforeLoad: ({ params }) => {
    if (!(params.category in CATEGORIES)) throw notFound();
  },
  head: ({ params }) => {
    const cat = (params.category as Cat) in CATEGORIES ? (params.category as Cat) : "trending";
    const label = cat.charAt(0).toUpperCase() + cat.slice(1);
    return {
      meta: [
        { title: `${label} Anime — Otaku` },
        { name: "description", content: `Browse ${label} anime powered by MyAnimeList / Jikan.` },
        { property: "og:title", content: `${label} Anime — Otaku` },
        { property: "og:description", content: `Browse ${label} anime.` },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: BrowsePage,
});

function BrowsePage() {
  const { category } = Route.useParams();
  const { page } = Route.useSearch();
  const { t } = useI18n();
  const cfg = CATEGORIES[category as Cat];
  const { data, isLoading, error, refetch, isFetching } = useQuery(cfg.qo(page));

  const totalPages = data?.pagination?.last_visible_page ?? 1;

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 md:pb-8">
      <SiteNav />
      <main className="px-4 md:px-10 pt-6">
        <h1 className="text-3xl md:text-5xl font-bold uppercase tracking-widest mb-6">
          {t(cfg.titleKey)}
        </h1>

        {isLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] rounded-md bg-muted animate-pulse" />
            ))}
          </div>
        )}

        {error && !isLoading && (
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center rounded-md border border-destructive/30 bg-destructive/5 p-4">
            <div className="flex-1 text-sm text-muted-foreground">{(error as Error).message}</div>
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="rounded border border-primary/50 bg-primary/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary hover:bg-primary/20 disabled:opacity-50"
            >
              {isFetching ? t("common.retrying") : t("common.retry")}
            </button>
          </div>
        )}

        {data && <AnimeGrid items={data.data} />}

        {data && (
          <PaginationNav
            page={page}
            totalPages={totalPages}
          />
        )}
      </main>
      <BottomNav />
    </div>
  );
}
