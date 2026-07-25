import { queryOptions } from "@tanstack/react-query";
import { getTopAiring, getTopRated, getMostPopular, getUpcoming, getSeasonNow, getTopFavorites, getTopMovies } from "@/lib/jikan";

const common = {
  retry: false,
  staleTime: 30 * 60_000,
  gcTime: 60 * 60_000,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
};

export const airingQO = queryOptions({ queryKey: ["airing"], queryFn: getTopAiring, ...common });
export const topQO = queryOptions({ queryKey: ["top"], queryFn: getTopRated, ...common });
export const popularQO = queryOptions({ queryKey: ["popular"], queryFn: getMostPopular, ...common });
export const upcomingQO = queryOptions({ queryKey: ["upcoming"], queryFn: getUpcoming, ...common });
export const seasonQO = queryOptions({ queryKey: ["season"], queryFn: getSeasonNow, ...common });
export const favoritesQO = queryOptions({ queryKey: ["favorites"], queryFn: getTopFavorites, ...common });
export const moviesQO = queryOptions({ queryKey: ["movies"], queryFn: getTopMovies, ...common });
