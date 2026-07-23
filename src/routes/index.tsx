import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { getTopAiring, getTopRated, getMostPopular, getUpcoming } from "@/lib/jikan";
import { Hero } from "@/components/Hero";
import { AnimeRail } from "@/components/AnimeRail";
import { SiteNav } from "@/components/SiteNav";

const withRetry = { retry: 3, retryDelay: (i: number) => 800 * Math.pow(2, i), staleTime: 5 * 60_000 };
const airingQO = queryOptions({ queryKey: ["airing"], queryFn: getTopAiring, ...withRetry });
const topQO = queryOptions({ queryKey: ["top"], queryFn: getTopRated, ...withRetry });
const popularQO = queryOptions({ queryKey: ["popular"], queryFn: getMostPopular, ...withRetry });
const upcomingQO = queryOptions({ queryKey: ["upcoming"], queryFn: getUpcoming, ...withRetry });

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
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <HeroSection />
      <div className="relative z-10 -mt-20">
        <Rail title="Trending Now" qo={airingQO} />
        <Rail title="Most Popular" qo={popularQO} />
        <Rail title="Top Rated" qo={topQO} />
        <Rail title="Upcoming" qo={upcomingQO} />
      </div>
      <footer className="mt-20 border-t border-border px-6 md:px-10 py-8 text-xs text-muted-foreground">
        Powered by Jikan · Data from MyAnimeList. Unofficial fan project.
      </footer>
    </div>
  );
}

function HeroSection() {
  const { data, isLoading, error } = useQuery(airingQO);
  if (isLoading) return <div className="h-[75vh] bg-muted animate-pulse" />;
  if (error || !data) return <div className="h-[75vh] flex items-center justify-center text-muted-foreground">MyAnimeList is temporarily unreachable. Retrying…</div>;
  return <Hero items={data} />;
}

function Rail({ title, qo }: { title: string; qo: typeof airingQO }) {
  const { data, isLoading, error } = useQuery(qo);
  if (isLoading) return <RailSkeleton title={title} />;
  if (error || !data) {
    return (
      <section className="mt-10 px-6 md:px-10">
        <h2 className="text-xl md:text-2xl font-semibold uppercase tracking-widest mb-2">{title}</h2>
        <div className="text-sm text-muted-foreground">Couldn't load this rail — MyAnimeList upstream is unavailable right now.</div>
      </section>
    );
  }
  return <AnimeRail title={title} items={data} />;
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
