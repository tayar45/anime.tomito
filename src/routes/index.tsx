import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Suspense } from "react";
import { getTopAiring, getTopRated, getMostPopular, getUpcoming } from "@/lib/jikan";
import { Hero } from "@/components/Hero";
import { AnimeRail } from "@/components/AnimeRail";
import { SiteNav } from "@/components/SiteNav";

const airingQO = queryOptions({ queryKey: ["airing"], queryFn: getTopAiring, staleTime: 5 * 60_000 });
const topQO = queryOptions({ queryKey: ["top"], queryFn: getTopRated, staleTime: 5 * 60_000 });
const popularQO = queryOptions({ queryKey: ["popular"], queryFn: getMostPopular, staleTime: 5 * 60_000 });
const upcomingQO = queryOptions({ queryKey: ["upcoming"], queryFn: getUpcoming, staleTime: 5 * 60_000 });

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
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(airingQO);
    context.queryClient.ensureQueryData(topQO);
    context.queryClient.ensureQueryData(popularQO);
    context.queryClient.ensureQueryData(upcomingQO);
  },
  component: Home,
  errorComponent: ({ error }) => (
    <div className="p-10 text-destructive">Failed to load: {error.message}</div>
  ),
});

function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <Suspense fallback={<div className="h-[75vh] bg-muted animate-pulse" />}>
        <HeroSection />
      </Suspense>
      <div className="relative z-10 -mt-20">
        <Suspense fallback={<RailSkeleton />}>
          <Rail title="Trending Now" qo={airingQO} />
        </Suspense>
        <Suspense fallback={<RailSkeleton />}>
          <Rail title="Most Popular" qo={popularQO} />
        </Suspense>
        <Suspense fallback={<RailSkeleton />}>
          <Rail title="Top Rated" qo={topQO} />
        </Suspense>
        <Suspense fallback={<RailSkeleton />}>
          <Rail title="Upcoming" qo={upcomingQO} />
        </Suspense>
      </div>
      <footer className="mt-20 border-t border-border px-6 md:px-10 py-8 text-xs text-muted-foreground">
        Powered by Jikan · Data from MyAnimeList. Unofficial fan project.
      </footer>
    </div>
  );
}

function HeroSection() {
  const { data } = useSuspenseQuery(airingQO);
  return <Hero items={data} />;
}

function Rail({ title, qo }: { title: string; qo: typeof airingQO }) {
  const { data } = useSuspenseQuery(qo);
  return <AnimeRail title={title} items={data} />;
}

function RailSkeleton() {
  return (
    <div className="mt-10 px-6 md:px-10">
      <div className="h-6 w-40 bg-muted rounded animate-pulse mb-4" />
      <div className="flex gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="w-40 md:w-48 aspect-[2/3] bg-muted rounded animate-pulse" />
        ))}
      </div>
    </div>
  );
}
