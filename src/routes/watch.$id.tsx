import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { getAnimeFull } from "@/lib/jikan";
import { fetchAnimeWit, type AnimeWitDownload } from "@/lib/animewit";
import { useState } from "react";
import { SiteNav } from "@/components/SiteNav";

const MEGAPLAY = "https://megaplay.buzz/stream/ani";

const watchSearchSchema = z.object({
  ep: z.coerce.number().int().min(1).optional().default(1),
  lang: z.enum(["sub", "dub"]).optional().default("sub"),
});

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

const witQO = (malId: number | null | undefined, ep: number) =>
  queryOptions({
    queryKey: ["animewit", malId, ep],
    queryFn: () => fetchAnimeWit(malId!, ep),
    enabled: !!malId,
    retry: false,
    staleTime: 5 * 60_000,
    gcTime: 10 * 60_000,
  });

interface MergedServer {
  id: string;
  name: string;
  iframeUrl: string;
  flag: string;
}

export const Route = createFileRoute("/watch/$id")({
  validateSearch: (s) => watchSearchSchema.parse(s),
  head: () => ({
    meta: [
      { title: "Watch Anime — Otaku" },
      { name: "description", content: "Stream anime episodes for free on Otaku." },
      { property: "og:type", content: "video.tv_show" },
    ],
  }),
  component: WatchPage,
});

function WatchPage() {
  const { id } = Route.useParams();
  const { ep, lang } = Route.useSearch();
  const { data: a } = useQuery(animeQO(Number(id)));

  const malId = a?.idMal;
  const { data: witData } = useQuery(witQO(malId, ep));

  const [activeServerId, setActiveServerId] = useState<string>("megaplay");
  const [showDownload, setShowDownload] = useState(false);

  const knownEps = a?.nextAiringEpisode
    ? a.nextAiringEpisode - 1
    : a?.episodes ?? 0;
  const totalEpisodes = knownEps || (a?.type === "TV" ? ep : 0);

  const megaUrl = `${MEGAPLAY}/${id}/${ep}/${lang}`;

  const priority = ["streamwish - FHD", "videa"];
  const sortedWitServers = [...(witData?.watchServers || [])].sort((a, b) => {
    const ai = priority.indexOf(a.name);
    const bi = priority.indexOf(b.name);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return 0;
  });

  const mergedServers: MergedServer[] = [
    { id: "megaplay", name: "MegaPlay", iframeUrl: megaUrl, flag: "us" },
    ...sortedWitServers.map((s) => ({
      id: `wit-${s.id}`,
      name: s.name,
      iframeUrl: s.iframeUrl,
      flag: "ar" as const,
    })),
  ];

  const activeServer = mergedServers.find((s) => s.id === activeServerId) || mergedServers[0];

  const downloadLinks: AnimeWitDownload[] = witData?.downloadLinks || [];

  if (!a) {
    return (
      <div className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="max-w-md text-muted-foreground">Loading anime…</div>
      </div>
    </div>
    );
  }

  const episodeGrid = (
    <aside className="bg-card lg:w-80 lg:shrink-0 lg:border-l lg:border-border lg:h-full lg:flex lg:flex-col lg:min-h-0">
      <div className="p-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-1 h-4 bg-primary rounded-full" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-foreground">Episodes</h2>
          {totalEpisodes > 0 && (
            <span className="text-xs text-muted-foreground ml-auto">{totalEpisodes} eps</span>
          )}
        </div>
      </div>
      {totalEpisodes > 0 ? (
        <div className="overflow-y-auto p-3 lg:flex-1 lg:min-h-0">
          <div className="grid grid-cols-6 sm:grid-cols-8 lg:grid-cols-5 gap-1.5">
            {Array.from({ length: totalEpisodes }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                to="/watch/$id"
                params={{ id }}
                search={{ ep: n, lang }}
                className={`flex h-9 items-center justify-center rounded text-xs font-semibold transition ${
                  n === ep
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-primary/20 hover:text-primary"
                }`}
              >
                {n}
              </Link>
            ))}
          </div>
        </div>
      ) : (
          <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground p-4 lg:min-h-0">
          No episodes available.
        </div>
      )}
      <div className="hidden lg:block shrink-0 p-3 border-t border-border">
        <Link
          to="/anime/$id"
          params={{ id }}
          className="flex items-center gap-3 group"
        >
          <img
            src={a.images.jpg.large_image_url}
            alt={a.title}
            className="w-12 h-16 rounded object-cover ring-1 ring-border"
          />
          <div className="min-w-0">
            <div className="text-sm font-bold truncate group-hover:text-primary transition">
              {a.title_english || a.title}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5 space-y-0.5">
              {a.type && <div>{a.type}</div>}
              {a.episodes && <div>{a.episodes} episodes</div>}
              {a.score && <div>★ {a.score.toFixed(1)}</div>}
            </div>
          </div>
        </Link>
      </div>
    </aside>
  );

  return (
    <div className="h-screen lg:min-h-0 bg-background text-foreground flex flex-col lg:overflow-hidden">
      <SiteNav />
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <div className="relative bg-black aspect-video lg:flex-1 lg:min-h-0 lg:aspect-auto">
            <iframe
              key={`${activeServerId}-${ep}-${lang}`}
              src={activeServer.iframeUrl}
              title={`${a.title_english || a.title} - Episode ${ep}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          </div>

          <div className="shrink-0 border-t border-border bg-card p-3 space-y-2.5">
            {mergedServers.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Servers</span>
                {mergedServers.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setActiveServerId(s.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-semibold transition ${
                      s.id === activeServerId
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                        : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
                    }`}
                  >
                    <img src={`/${s.flag}.png`} alt={s.flag} className="w-5 h-4 rounded-sm object-cover" />
                    <span>{s.name}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm font-semibold text-foreground truncate max-w-[200px]">
                {a.title_english || a.title}
              </span>
              <span className="text-muted-foreground">·</span>
              <span className="text-sm text-muted-foreground">Ep {ep}</span>
              <div className="flex items-center gap-2 ml-auto">
                {downloadLinks.length > 0 && (
                  <button
                    onClick={() => setShowDownload(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold bg-muted text-muted-foreground hover:text-foreground transition"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    Download
                  </button>
                )}
                {activeServerId === "megaplay" && (
                  <Link
                    to="/watch/$id"
                    params={{ id }}
                    search={{ ep, lang: "sub" }}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition ${
                      lang === "sub"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Sub
                  </Link>
                )}
                {activeServerId === "megaplay" && (
                  <Link
                    to="/watch/$id"
                    params={{ id }}
                    search={{ ep, lang: "dub" }}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition ${
                      lang === "dub"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Dub
                  </Link>
                )}
              </div>
            </div>
          </div>

          <div className="lg:hidden">{episodeGrid}</div>
        </div>

        <div className="hidden lg:block">{episodeGrid}</div>
      </div>

      {showDownload && downloadLinks.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          onClick={() => setShowDownload(false)}
        >
          <div
            className="w-full max-w-lg bg-card border border-border rounded-xl shadow-2xl max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h3 className="text-sm font-bold uppercase tracking-wider">Download - Ep {ep}</h3>
              <button
                onClick={() => setShowDownload(false)}
                className="w-7 h-7 flex items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-foreground text-sm"
              >
                ✕
              </button>
            </div>
            <div className="overflow-y-auto p-5 space-y-2">
              {downloadLinks.map((dl, i) => (
                <a
                  key={i}
                  href={dl.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-4 py-3 rounded-lg bg-muted hover:bg-primary/20 transition border border-border hover:border-primary/50"
                >
                  <svg className="w-4 h-4 shrink-0 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                  <span className="flex-1 text-sm font-semibold capitalize">{dl.provider}</span>
                  <span className="text-[10px] uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded font-bold">{dl.quality}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
