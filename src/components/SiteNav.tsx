import { Link } from "@tanstack/react-router";

export function SiteNav() {
  return (
    <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 md:px-10 py-5">
      <Link to="/" className="text-2xl font-black tracking-widest text-foreground">
        <span className="text-primary">◆</span> OTAKU<span className="text-accent">.</span>
      </Link>
      <nav className="hidden md:flex items-center gap-1 rounded-full border border-border bg-background/40 px-2 py-1 backdrop-blur">
        {["All", "Trending", "Popular", "Upcoming"].map((l, i) => (
          <span
            key={l}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider ${
              i === 0 ? "bg-foreground text-background" : "text-foreground/70"
            }`}
          >
            {l}
          </span>
        ))}
      </nav>
      <div className="text-xs text-muted-foreground">Powered by Jikan</div>
    </header>
  );
}
