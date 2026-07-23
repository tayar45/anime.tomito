import type { Anime } from "@/lib/jikan";

type ListName = "airing" | "top" | "popular" | "upcoming";

const poster = (title: string, accent: string) => {
  const safeTitle = title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1350" viewBox="0 0 900 1350">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#09090b"/>
        <stop offset="0.52" stop-color="#18181b"/>
        <stop offset="1" stop-color="${accent}"/>
      </linearGradient>
      <radialGradient id="flare" cx="28%" cy="22%" r="70%">
        <stop offset="0" stop-color="${accent}" stop-opacity="0.68"/>
        <stop offset="1" stop-color="#09090b" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="900" height="1350" fill="url(#bg)"/>
    <rect width="900" height="1350" fill="url(#flare)"/>
    <path d="M0 1040 C160 920 310 1030 465 930 C620 830 730 840 900 720 L900 1350 L0 1350 Z" fill="#000" opacity="0.42"/>
    <circle cx="690" cy="255" r="156" fill="none" stroke="#fff" stroke-opacity="0.14" stroke-width="18"/>
    <text x="70" y="1040" fill="#fafafa" font-family="Arial, Helvetica, sans-serif" font-size="72" font-weight="800" letter-spacing="0">
      ${safeTitle.split(" ").slice(0, 3).map((word, index) => `<tspan x="70" dy="${index === 0 ? 0 : 82}">${word}</tspan>`).join("")}
    </text>
    <text x="70" y="1230" fill="#fafafa" fill-opacity="0.66" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" letter-spacing="5">OFFLINE CACHE</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

const anime = (
  mal_id: number,
  title: string,
  score: number,
  year: number,
  episodes: number | null,
  status: string,
  genres: string[],
  accent: string,
): Anime => ({
  mal_id,
  title,
  title_english: title,
  images: {
    jpg: {
      image_url: poster(title, accent),
      large_image_url: poster(title, accent),
    },
  },
  synopsis:
    "Jikan is temporarily unavailable, so Otaku is showing a cached anime pick. Use Try again to refresh this list when MyAnimeList responds.",
  score,
  scored_by: Math.round(score * 120_000),
  rank: Math.max(1, Math.round((10 - score) * 80)),
  popularity: Math.max(1, Math.round((10 - score) * 120)),
  members: Math.round(score * 240_000),
  favorites: Math.round(score * 12_000),
  episodes,
  status,
  type: "TV",
  year,
  season: "spring",
  duration: "24 min per ep",
  rating: "PG-13",
  source: "Manga",
  aired: { string: `${year}` },
  genres: genres.map((name, index) => ({ mal_id: mal_id * 10 + index, name })),
  studios: [{ mal_id: mal_id + 1000, name: "Cached Studio" }],
  trailer: { youtube_id: null, embed_url: null, url: null },
  background: "Offline cache entry used while the upstream anime service is rate-limited or unavailable.",
});

const pool = [
  anime(52991, "Frieren", 9.3, 2023, 28, "Finished Airing", ["Adventure", "Drama", "Fantasy"], "#2563eb"),
  anime(58567, "Solo Leveling", 8.4, 2024, 12, "Finished Airing", ["Action", "Adventure", "Fantasy"], "#7c3aed"),
  anime(51009, "Jujutsu Kaisen", 8.6, 2023, 23, "Finished Airing", ["Action", "Supernatural"], "#dc2626"),
  anime(21, "One Piece", 8.7, 1999, null, "Currently Airing", ["Action", "Adventure", "Fantasy"], "#0284c7"),
  anime(5114, "Fullmetal Alchemist", 9.1, 2009, 64, "Finished Airing", ["Action", "Adventure", "Drama"], "#b45309"),
  anime(9253, "Steins Gate", 9.1, 2011, 24, "Finished Airing", ["Drama", "Sci-Fi", "Suspense"], "#0f766e"),
  anime(1535, "Death Note", 8.6, 2006, 37, "Finished Airing", ["Supernatural", "Suspense"], "#52525b"),
  anime(16498, "Attack on Titan", 8.5, 2013, 25, "Finished Airing", ["Action", "Drama", "Suspense"], "#991b1b"),
  anime(50265, "Spy x Family", 8.5, 2022, 12, "Finished Airing", ["Action", "Comedy"], "#16a34a"),
  anime(44511, "Chainsaw Man", 8.4, 2022, 12, "Finished Airing", ["Action", "Supernatural"], "#ea580c"),
  anime(30276, "One Punch Man", 8.5, 2015, 12, "Finished Airing", ["Action", "Comedy"], "#ca8a04"),
  anime(38000, "Demon Slayer", 8.4, 2019, 26, "Finished Airing", ["Action", "Fantasy"], "#0891b2"),
];

export const fallbackLists: Record<ListName, Anime[]> = {
  airing: [pool[0], pool[1], pool[2], pool[3], pool[8], pool[9], pool[10], pool[11]],
  popular: [pool[3], pool[6], pool[7], pool[11], pool[2], pool[8], pool[9], pool[10], pool[1], pool[4]],
  top: [pool[0], pool[4], pool[5], pool[3], pool[2], pool[6], pool[7], pool[10], pool[8], pool[11]],
  upcoming: [pool[1], pool[2], pool[0], pool[11], pool[8], pool[9], pool[10], pool[3]],
};

export const fallbackById = new Map(pool.map((item) => [item.mal_id, item]));
