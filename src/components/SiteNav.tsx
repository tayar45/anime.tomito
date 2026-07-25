import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { SearchBar } from "./SearchBar";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { useI18n } from "@/lib/i18n";
import logo from "./logo.png";



type NavItem = { to: string; params?: Record<string, string>; labelKey: string; match: string };

const items: NavItem[] = [
  { to: "/", labelKey: "nav.home", match: "/" },
  { to: "/browse/$category", params: { category: "trending" }, labelKey: "nav.trending", match: "/browse/trending" },
  { to: "/browse/$category", params: { category: "season" }, labelKey: "nav.season", match: "/browse/season" },
  { to: "/browse/$category", params: { category: "popular" }, labelKey: "nav.popular", match: "/browse/popular" },
  { to: "/browse/$category", params: { category: "top" }, labelKey: "nav.top", match: "/browse/top" },
  { to: "/browse/$category", params: { category: "favorites" }, labelKey: "nav.favorites", match: "/browse/favorites" },
  { to: "/browse/$category", params: { category: "movies" }, labelKey: "nav.movies", match: "/browse/movies" },
  { to: "/browse/$category", params: { category: "upcoming" }, labelKey: "nav.upcoming", match: "/browse/upcoming" },
];

export function SiteNav({ transparent = false }: { transparent?: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <header
      className={
        transparent
          ? "absolute top-0 left-0 right-0 z-20 px-4 md:px-10 py-4"
          : "sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur px-4 md:px-10 py-3"
      }
    >
      <div className="flex items-center relative">
        <Link to="/" className="text-xl md:text-2xl font-black tracking-widest text-foreground shrink-0">
          <img src={logo} alt="anime.tomito" width="150px" />
        </Link>

        <nav className="hidden lg:flex absolute left-1/2 -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-background/40 px-2 py-1 backdrop-blur">
          {items.map((it) => {
            const active = pathname === it.match;
            return (
              <Link
                key={it.labelKey}
                to={it.to}
                params={it.params as any}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                  active ? "bg-foreground text-background" : "text-foreground/70 hover:text-foreground"
                }`}
              >
                {t(it.labelKey)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 ml-auto">
          <SearchBar className="hidden md:flex w-56" />
          <LanguageSwitcher />

          <button
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden rounded-full border border-border bg-background/40 p-2 backdrop-blur"
            aria-label="Menu"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden mt-3 rounded-md border border-border bg-background/95 backdrop-blur p-3 space-y-2">
          <SearchBar className="md:hidden w-full" />
          <div className="grid grid-cols-2 gap-1">
            {items.map((it) => {
              const active = pathname === it.match;
              return (
                <Link
                  key={it.labelKey}
                  to={it.to}
                  params={it.params as any}
                  onClick={() => setOpen(false)}
                  className={`rounded px-3 py-2 text-xs font-semibold uppercase tracking-wider ${
                    active ? "bg-foreground text-background" : "text-foreground/80 hover:bg-muted"
                  }`}
                >
                  {t(it.labelKey)}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
