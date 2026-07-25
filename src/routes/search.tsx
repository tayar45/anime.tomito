import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { SiteNav } from "@/components/SiteNav";
import { BottomNav } from "@/components/BottomNav";
import { AnimeGrid } from "@/components/AnimeGrid";
import { PaginationNav } from "@/components/PaginationNav";
import { searchAnimeFiltered } from "@/lib/jikan";
import { useI18n } from "@/lib/i18n";
import { useState, type FormEvent } from "react";

const FORMATS = ["", "TV", "MOVIE", "OVA", "ONA", "SPECIAL"] as const;
const STATUSES = ["", "RELEASING", "FINISHED", "NOT_YET_RELEASED"] as const;

const searchSchema = z.object({
  q: z.string().optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  type: z.enum(FORMATS).optional().default(""),
  status: z.enum(STATUSES).optional().default(""),
});

export const Route = createFileRoute("/search")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({
    meta: [
      { title: "Search Anime — Otaku" },
      { name: "description", content: "Search anime titles." },
      { property: "og:title", content: "Search Anime — Otaku" },
      { property: "og:description", content: "Search anime titles." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const { q, page, type, status } = Route.useSearch();
  const navigate = useNavigate();
  const { t } = useI18n();
  const query = (q ?? "").trim();

  const [showFilters, setShowFilters] = useState(false);
  const [inputVal, setInputVal] = useState(q ?? "");

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["search-filtered", query, page, type, status],
    queryFn: () => searchAnimeFiltered(query, page, type || undefined, status || undefined),
    enabled: query.length > 0,
    retry: false,
    staleTime: 10 * 60_000,
  });

  const totalPages = data?.pagination?.last_visible_page ?? 1;

  const doSearch = (overrides: Record<string, string>) => {
    const search: Record<string, string> = { type: "", status: "" };
    if (q) search.q = q;
    Object.assign(search, overrides);
    navigate({ to: "/search", search: search as any });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    doSearch({ q: inputVal, page: "1" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 md:pb-8">
      <SiteNav />
      <main className="px-4 md:px-10 pt-6 max-w-7xl mx-auto">
        <h1 className="text-3xl md:text-5xl font-bold uppercase tracking-widest mb-6">
          {t("search.title")}
        </h1>

        <form onSubmit={onSubmit} className="space-y-3">
          <div className="flex gap-2">
            <input
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Search anime…"
              className="flex-1 h-12 rounded-xl border border-border bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition"
            />
            <button
              type="submit"
              className="h-12 px-6 rounded-xl bg-primary text-primary-foreground text-sm font-bold uppercase tracking-wider hover:brightness-110 transition shrink-0"
            >
              Search
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground hover:text-foreground transition"
          >
            <svg className={`w-3 h-3 transition ${showFilters ? "rotate-90" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
            Filters
          </button>

          {showFilters && (
            <div className="flex flex-wrap gap-3 p-4 rounded-xl border border-border bg-card">
              <div className="flex flex-col gap-1.5 min-w-[160px] flex-1">
                <label className="text-[10px] uppercase tracking-widest text-muted-foreground">Type</label>
                <select
                  value={type}
                  onChange={(e) => doSearch({ type: e.target.value, page: "1" })}
                  className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary transition"
                >
                  <option value="">All Types</option>
                  <option value="TV">TV</option>
                  <option value="MOVIE">Movie</option>
                  <option value="OVA">OVA</option>
                  <option value="ONA">ONA</option>
                  <option value="SPECIAL">Special</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5 min-w-[160px] flex-1">
                <label className="text-[10px] uppercase tracking-widest text-muted-foreground">Status</label>
                <select
                  value={status}
                  onChange={(e) => doSearch({ status: e.target.value, page: "1" })}
                  className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none focus:border-primary transition"
                >
                  <option value="">All Statuses</option>
                  <option value="RELEASING">Airing</option>
                  <option value="FINISHED">Finished</option>
                  <option value="NOT_YET_RELEASED">Not Yet Aired</option>
                </select>
              </div>
            </div>
          )}
        </form>

        {query && (
          <div className="mt-4 mb-6 text-sm text-muted-foreground">
            Results for <span className="text-foreground font-semibold">"{query}"</span>
            {type ? <span> · Type: <span className="text-foreground">{type}</span></span> : null}
            {status ? <span> · Status: <span className="text-foreground">{status === "RELEASING" ? "Airing" : status === "FINISHED" ? "Finished" : "Not Yet Aired"}</span></span> : null}
          </div>
        )}

        {!query && <div className="mt-6 text-muted-foreground">{t("search.empty")}</div>}

        {query && isLoading && (
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] rounded-md bg-muted animate-pulse" />
            ))}
          </div>
        )}

        {query && error && !isLoading && (
          <div className="mt-6 flex flex-col sm:flex-row gap-3 items-start sm:items-center rounded-md border border-destructive/30 bg-destructive/5 p-4">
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

        {query && data && data.data.length === 0 && !isLoading && (
          <div className="mt-6 text-muted-foreground">{t("search.noResults")}</div>
        )}

        {query && data && data.data.length > 0 && <AnimeGrid items={data.data} />}

        {query && data && data.data.length > 0 && (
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
