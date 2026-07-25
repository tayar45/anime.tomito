import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Flame, Star, Film, Search } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function BottomNav() {
  const { t } = useI18n();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const search = useRouterState({ select: (s) => s.location.search });

  const items = [
    { to: "/", label: t("nav.home"), icon: Home, match: (p: string) => p === "/" },
    { to: "/browse/$category", params: { category: "trending" }, label: t("nav.trending"), icon: Flame, match: (p: string) => p === "/browse/trending" },
    { to: "/browse/$category", params: { category: "top" }, label: t("nav.top"), icon: Star, match: (p: string) => p === "/browse/top" },
    { to: "/browse/$category", params: { category: "movies" }, label: t("nav.movies"), icon: Film, match: (p: string) => p === "/browse/movies" },
    { to: "/search", label: t("nav.search"), icon: Search, match: (p: string) => p === "/search" },
  ] as const;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/90 backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Bottom navigation"
    >
      <ul className="grid grid-cols-5">
        {items.map((it) => {
          const active = it.match(pathname);
          const Icon = it.icon;
          return (
            <li key={it.label}>
              <Link
                to={it.to}
                params={"params" in it ? it.params : undefined}
                search={it.to === "/search" ? (search as any) : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold uppercase tracking-wider transition ${
                  active ? "text-primary" : "text-foreground/60 hover:text-foreground"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate max-w-full px-1">{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
