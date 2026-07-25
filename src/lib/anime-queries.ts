import { queryOptions } from "@tanstack/react-query";
import { getTopAiring, getTopRated, getMostPopular, getUpcoming, getSeasonNow, getTopFavorites, getTopMovies } from "@/lib/jikan";

const common = {
  retry: false,
  staleTime: 30 * 60_000,
  gcTime: 60 * 60_000,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
};

export const airingQO = (page = 1) => queryOptions({ queryKey: ["airing", page], queryFn: () => getTopAiring(page), ...common });
export const topQO = (page = 1) => queryOptions({ queryKey: ["top", page], queryFn: () => getTopRated(page), ...common });
export const popularQO = (page = 1) => queryOptions({ queryKey: ["popular", page], queryFn: () => getMostPopular(page), ...common });
export const upcomingQO = (page = 1) => queryOptions({ queryKey: ["upcoming", page], queryFn: () => getUpcoming(page), ...common });
export const seasonQO = (page = 1) => queryOptions({ queryKey: ["season", page], queryFn: () => getSeasonNow(page), ...common });
export const favoritesQO = (page = 1) => queryOptions({ queryKey: ["favorites", page], queryFn: () => getTopFavorites(page), ...common });
export const moviesQO = (page = 1) => queryOptions({ queryKey: ["movies", page], queryFn: () => getTopMovies(page), ...common });
