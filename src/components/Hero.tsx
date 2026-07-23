import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import type { Anime } from "@/lib/jikan";

export function Hero({ items }: { items: Anime[] }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length === 0) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [paused, items.length]);

  if (!items.length) return null;
  const a = items[idx];

  return (
    <div
      className="relative h-[75vh] min-h-[520px] w-full overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {items.map((it, i) => (
        <img
          key={it.mal_id}
          src={it.images.jpg.large_image_url}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            i === idx ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}
      <div className="absolute inset-0 hero-gradient" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/40 to-transparent" />

      <div className="relative z-10 flex h-full items-end pb-20 px-6 md:px-10">
        <div className="max-w-2xl">
          <div className="mb-3 flex flex-wrap gap-2">
            {a.genres?.slice(0, 3).map((g) => (
              <span
                key={g.mal_id}
                className="rounded-full border border-border bg-background/40 px-3 py-1 text-xs uppercase tracking-wider text-foreground/80 backdrop-blur"
              >
                {g.name}
              </span>
            ))}
          </div>
          <h1 className="text-4xl md:text-6xl font-bold leading-tight text-foreground drop-shadow-[0_2px_20px_rgba(0,0,0,0.9)]">
            {a.title_english || a.title}
          </h1>
          <div className="mt-3 flex items-center gap-4 text-sm text-foreground/80">
            {a.score ? <span className="text-accent font-bold">★ {a.score.toFixed(2)}</span> : null}
            {a.year ? <span>{a.year}</span> : null}
            {a.episodes ? <span>{a.episodes} eps</span> : null}
            {a.status ? <span>{a.status}</span> : null}
          </div>
          <p className="mt-4 line-clamp-3 max-w-xl text-foreground/80">{a.synopsis}</p>
          <div className="mt-6 flex gap-3">
            <Link
              to="/anime/$id"
              params={{ id: String(a.mal_id) }}
              className="rounded bg-primary px-6 py-3 text-sm font-bold uppercase tracking-wider text-primary-foreground transition hover:brightness-110"
            >
              View details
            </Link>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 right-6 z-10 flex gap-2">
        {items.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-1 rounded-full transition-all ${
              i === idx ? "w-8 bg-primary" : "w-4 bg-white/30"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
