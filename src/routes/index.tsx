import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Hero } from "@/components/Hero";
import { AnimeRail } from "@/components/AnimeRail";
import { SiteNav } from "@/components/SiteNav";
import { BottomNav } from "@/components/BottomNav";
import { useI18n } from "@/lib/i18n";
import { airingQO, topQO, popularQO, upcomingQO, seasonQO, favoritesQO, moviesQO } from "@/lib/anime-queries";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Otaku — Discover Anime, Powered by MyAnimeList" },
      { name: "description", content: "Browse trending, top-rated, and most popular anime with data from Jikan / MyAnimeList." },
      { property: "og:title", content: "Otaku — Discover Anime" },
      { property: "og:description", content: "Trending, popular and upcoming anime." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
  errorComponent: ({ error }) => (
    <div className="p-10 text-destructive">Failed to load: {error.message}</div>
  ),
});

function Home() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-background text-foreground pb-20 md:pb-0">
      <SiteNav transparent />
      <HeroSection />
      <div className="relative z-10 mt-6 lg:-mt-20">
        <Rail titleKey="rail.trending" qo={airingQO()} />
        <Rail titleKey="rail.season" qo={seasonQO()} />
        <Rail titleKey="rail.popular" qo={popularQO()} />
        <Rail titleKey="rail.top" qo={topQO()} />
        <Rail titleKey="rail.favorites" qo={favoritesQO()} />
        <Rail titleKey="rail.movies" qo={moviesQO()} />
        <Rail titleKey="rail.upcoming" qo={upcomingQO()} />
      </div>
      <footer className="mt-20 border-t border-border px-6 md:px-10 py-8 text-xs text-muted-foreground">
        {t("footer.credit")}
      </footer>
      <BottomNav />
    </div>
  );
}

function friendlyError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  const m = msg.match(/Jikan\s+(\d{3})/i);
  if (m) {
    const code = m[1];
    if (code === "429") return "MyAnimeList is rate-limiting requests (429). Give it a moment.";
    if (code === "504" || code === "503" || code === "502") return `MyAnimeList upstream is unavailable (${code}).`;
    if (code === "404") return "This list wasn't found on MyAnimeList (404).";
    return `MyAnimeList returned an error (${code}).`;
  }
  if (/failed to fetch|network/i.test(msg)) return "Network error — check your connection.";
  return msg || "Unknown error.";
}

function RetryButton({ onClick, loading }: { onClick: () => void; loading?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="inline-flex items-center gap-2 rounded border border-primary/50 bg-primary/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary transition hover:bg-primary/20 disabled:opacity-50"
    >
      {loading ? "Retrying…" : "↻ Try again"}
    </button>
  );
}

function HeroSection() {
  const { data, isLoading, error, refetch, isFetching } = useQuery(airingQO());
  if (isLoading) return <div className="h-[75vh] bg-muted animate-pulse" />;
  if (error || !data)
    return (
      <div className="h-[75vh] flex flex-col items-center justify-center gap-4 text-center px-6">
        <div className="text-muted-foreground max-w-md">{friendlyError(error)}</div>
        <RetryButton onClick={() => refetch()} loading={isFetching} />
      </div>
    );
  return <Hero items={data.data} />;
}

function Rail({ titleKey, qo }: { titleKey: string; qo: ReturnType<typeof airingQO> }) {
  const { t } = useI18n();
  const title = t(titleKey);
  const { data, isLoading, error, refetch, isFetching } = useQuery(qo);
  if (isLoading) return <RailSkeleton title={title} />;
  if (error || !data) {
    return (
      <section className="mt-10 px-6 md:px-10">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-xl md:text-2xl font-semibold uppercase tracking-widest">{title}</h2>
          <div className="h-px flex-1 mx-6 bg-border" />
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-4">
          <div className="flex-1 text-sm text-muted-foreground">{friendlyError(error)}</div>
          <RetryButton onClick={() => refetch()} loading={isFetching} />
        </div>
      </section>
    );
  }
  return <AnimeRail title={title} items={data.data} />;
}

function RailSkeleton({ title }: { title?: string }) {
  return (
    <div className="mt-10 px-6 md:px-10">
      <div className="mb-4 text-xl md:text-2xl font-semibold uppercase tracking-widest text-muted-foreground/60">{title || ""}</div>
      <div className="flex gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="w-40 md:w-48 aspect-[2/3] bg-muted rounded animate-pulse" />
        ))}
      </div>
    </div>
  );
}
