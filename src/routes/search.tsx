import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { SiteNav } from "@/components/SiteNav";
import { BottomNav } from "@/components/BottomNav";
import { AnimeGrid } from "@/components/AnimeGrid";
import { searchAnime } from "@/lib/jikan";
import { useI18n } from "@/lib/i18n";

const searchSchema = z.object({ q: z.string().optional() });

export const Route = createFileRoute("/search")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({
    meta: [
      { title: "Search Anime — Otaku" },
      { name: "description", content: "Search anime titles powered by MyAnimeList / Jikan." },
      { property: "og:title", content: "Search Anime — Otaku" },
      { property: "og:description", content: "Search anime titles." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();
  const { t } = useI18n();
  const query = (q ?? "").trim();

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["search", query],
    queryFn: () => searchAnime(query),
    enabled: query.length > 0,
    retry: false,
    staleTime: 10 * 60_000,
  });

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 md:pb-8">
      <SiteNav />
      <main className="px-4 md:px-10 pt-6">
        <h1 className="text-3xl md:text-5xl font-bold uppercase tracking-widest mb-2">
          {t("search.title")}
        </h1>
        {query && (
          <div className="mb-6 text-muted-foreground">
            <span className="text-foreground font-semibold">"{query}"</span>
          </div>
        )}

        {!query && <div className="text-muted-foreground">{t("search.empty")}</div>}

        {query && isLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] rounded-md bg-muted animate-pulse" />
            ))}
          </div>
        )}

        {query && error && !isLoading && (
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

        {query && data && data.length === 0 && !isLoading && (
          <div className="text-muted-foreground">{t("search.noResults")}</div>
        )}

        {query && data && data.length > 0 && <AnimeGrid items={data} />}
      </main>
      <BottomNav />
    </div>
  );
}
