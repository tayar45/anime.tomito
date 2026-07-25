const API_BASE = "https://animewit.vercel.app/api";

export interface AnimeWitServer {
  id: string;
  name: string;
  iframeUrl: string;
}

export interface AnimeWitDownload {
  url: string;
  provider: string;
  quality: string;
  index: number;
}

export interface AnimeWitEpisode {
  anime: {
    mal_id: number;
    title: string;
    title_english: string;
    image: string | null;
    type: string;
    episodes: number | null;
    status: string;
  };
  episode: {
    number: number;
    title: string;
  };
  watchServers: AnimeWitServer[];
  downloadLinks?: AnimeWitDownload[];
  navigation: {
    animePageUrl: string;
    prevEpisode: string | null;
    nextEpisode: string | null;
  };
}

export async function fetchAnimeWit(malId: number, ep: number): Promise<AnimeWitEpisode> {
  const res = await fetch(`${API_BASE}/anime/${malId}/episode/${ep}`, {
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`AnimeWit ${res.status}`);
  return res.json();
}
