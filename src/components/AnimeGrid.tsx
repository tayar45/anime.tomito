import { Link } from "@tanstack/react-router";
import type { Anime } from "@/lib/jikan";

export function AnimeGrid({ items }: { items: Anime[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-5">
      {items.map((a) => (
        <Link
          key={a.mal_id}
          to="/anime/$id"
          params={{ id: String(a.mal_id) }}
          className="group"
        >
          <div className="relative aspect-[2/3] overflow-hidden rounded-md ring-1 ring-border bg-muted transition-all duration-300 group-hover:ring-primary group-hover:scale-[1.03] group-hover:shadow-[0_0_30px_-5px_var(--primary)]">
            <img
              src={a.images.jpg.large_image_url}
              alt={a.title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
            {a.score ? (
              <div className="absolute top-2 right-2 rounded bg-black/70 px-2 py-0.5 text-xs font-bold text-accent backdrop-blur">
                ★ {a.score.toFixed(1)}
              </div>
            ) : null}
          </div>
          <div className="mt-2 line-clamp-2 text-sm text-foreground/90 group-hover:text-primary">
            {a.title_english || a.title}
          </div>
          <div className="text-xs text-muted-foreground">
            {a.type} {a.year ? `• ${a.year}` : ""}
          </div>
        </Link>
      ))}
    </div>
  );
}
