import { queryOptions } from "@tanstack/react-query";
import { getTopAiring, getTopRated, getMostPopular, getUpcoming } from "@/lib/jikan";

const common = {
  retry: 3,
  retryDelay: (i: number) => 800 * Math.pow(2, i),
  staleTime: 5 * 60_000,
};

export const airingQO = queryOptions({ queryKey: ["airing"], queryFn: getTopAiring, ...common });
export const topQO = queryOptions({ queryKey: ["top"], queryFn: getTopRated, ...common });
export const popularQO = queryOptions({ queryKey: ["popular"], queryFn: getMostPopular, ...common });
export const upcomingQO = queryOptions({ queryKey: ["upcoming"], queryFn: getUpcoming, ...common });
