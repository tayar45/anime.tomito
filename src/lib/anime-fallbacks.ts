import type { Anime } from "@/lib/jikan";

type ListName = "airing" | "top" | "popular" | "upcoming" | "season" | "favorites" | "movies";

const anime = (
  mal_id: number,
  title: string,
  imageUrl: string,
  score: number,
  year: number,
  episodes: number | null,
  status: string,
  genres: string[],
): Anime => ({
  mal_id,
  title,
  title_english: title,
  images: {
    jpg: {
      image_url: imageUrl,
      large_image_url: imageUrl,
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

const CDN = "https://cdn.myanimelist.net/images/anime";

const pool = [
  anime(52991, "Frieren: Beyond Journey's End", `${CDN}/1015/138006l.jpg`, 9.3, 2023, 28, "Finished Airing", ["Adventure", "Drama", "Fantasy"]),
  anime(58567, "Solo Leveling Season 2", `${CDN}/1448/147351l.jpg`, 8.4, 2025, 12, "Finished Airing", ["Action", "Adventure", "Fantasy"]),
  anime(51009, "Jujutsu Kaisen S2", `${CDN}/1792/138022l.jpg`, 8.6, 2023, 23, "Finished Airing", ["Action", "Supernatural"]),
  anime(21, "One Piece", `${CDN}/1244/138851l.jpg`, 8.7, 1999, null, "Currently Airing", ["Action", "Adventure", "Fantasy"]),
  anime(5114, "Fullmetal Alchemist: Brotherhood", `${CDN}/1208/94745l.jpg`, 9.1, 2009, 64, "Finished Airing", ["Action", "Adventure", "Drama"]),
  anime(9253, "Steins;Gate", `${CDN}/1935/127974l.jpg`, 9.1, 2011, 24, "Finished Airing", ["Drama", "Sci-Fi", "Suspense"]),
  anime(1535, "Death Note", `${CDN}/1079/138100l.jpg`, 8.6, 2006, 37, "Finished Airing", ["Supernatural", "Suspense"]),
  anime(16498, "Attack on Titan", `${CDN}/10/47347l.jpg`, 8.5, 2013, 25, "Finished Airing", ["Action", "Drama", "Suspense"]),
  anime(50265, "Spy x Family", `${CDN}/1441/122795l.jpg`, 8.5, 2022, 12, "Finished Airing", ["Action", "Comedy"]),
  anime(44511, "Chainsaw Man", `${CDN}/1806/126216l.jpg`, 8.4, 2022, 12, "Finished Airing", ["Action", "Supernatural"]),
  anime(30276, "One Punch Man", `${CDN}/12/76049l.jpg`, 8.5, 2015, 12, "Finished Airing", ["Action", "Comedy"]),
  anime(38000, "Demon Slayer", `${CDN}/1286/99889l.jpg`, 8.4, 2019, 26, "Finished Airing", ["Action", "Fantasy"]),
  anime(54492, "The Apothecary Diaries", `${CDN}/1708/138033l.jpg`, 8.7, 2023, 24, "Finished Airing", ["Drama", "Mystery"]),
];

export const fallbackLists: Record<ListName, Anime[]> = {
  airing: [pool[0], pool[1], pool[2], pool[3], pool[8], pool[9], pool[10], pool[12]],
  popular: [pool[3], pool[6], pool[7], pool[11], pool[2], pool[8], pool[9], pool[10], pool[1], pool[4]],
  top: [pool[0], pool[4], pool[5], pool[3], pool[2], pool[6], pool[7], pool[10], pool[8], pool[12]],
  upcoming: [pool[1], pool[2], pool[0], pool[11], pool[8], pool[9], pool[10], pool[3]],
  season: [pool[0], pool[1], pool[2], pool[8], pool[9], pool[11], pool[12], pool[6]],
  favorites: [pool[4], pool[5], pool[0], pool[3], pool[6], pool[2], pool[7], pool[11]],
  movies: [pool[4], pool[5], pool[7], pool[11], pool[6], pool[10]],
};

export const fallbackById = new Map(pool.map((item) => [item.mal_id, item]));
