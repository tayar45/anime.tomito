import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "ar" | "fr" | "es";

type Dict = Record<string, string>;

const dictionaries: Record<Lang, Dict> = {
  en: {
    "nav.home": "Home",
    "nav.trending": "Trending",
    "nav.season": "This Season",
    "nav.popular": "Popular",
    "nav.top": "Top Rated",
    "nav.favorites": "Favorites",
    "nav.movies": "Movies",
    "nav.upcoming": "Upcoming",
    "nav.search": "Search",
    "search.placeholder": "Search anime…",
    "search.title": "Search",
    "search.empty": "Type a title to search MyAnimeList.",
    "search.noResults": "No results.",
    "common.retry": "Try again",
    "common.retrying": "Retrying…",
    "common.loading": "Loading…",
    "common.viewDetails": "View details",
    "common.language": "Language",
    "footer.credit": "Powered by Jikan · Data from MyAnimeList. Unofficial fan project.",
    "rail.trending": "Trending Now",
    "rail.season": "This Season",
    "rail.popular": "Most Popular",
    "rail.top": "Top Rated",
    "rail.favorites": "Fan Favorites",
    "rail.movies": "Top Movies",
    "rail.upcoming": "Upcoming",
  },
  fr: {
    "nav.home": "Accueil",
    "nav.trending": "Tendances",
    "nav.season": "Cette saison",
    "nav.popular": "Populaire",
    "nav.top": "Mieux notés",
    "nav.favorites": "Favoris",
    "nav.movies": "Films",
    "nav.upcoming": "À venir",
    "nav.search": "Recherche",
    "search.placeholder": "Rechercher un anime…",
    "search.title": "Recherche",
    "search.empty": "Tapez un titre pour rechercher.",
    "search.noResults": "Aucun résultat.",
    "common.retry": "Réessayer",
    "common.retrying": "Nouvelle tentative…",
    "common.loading": "Chargement…",
    "common.viewDetails": "Voir les détails",
    "common.language": "Langue",
    "footer.credit": "Propulsé par Jikan · Données de MyAnimeList. Projet non officiel.",
    "rail.trending": "Tendances actuelles",
    "rail.season": "Cette saison",
    "rail.popular": "Les plus populaires",
    "rail.top": "Mieux notés",
    "rail.favorites": "Favoris des fans",
    "rail.movies": "Top films",
    "rail.upcoming": "À venir",
  },
  es: {
    "nav.home": "Inicio",
    "nav.trending": "Tendencias",
    "nav.season": "Esta temporada",
    "nav.popular": "Popular",
    "nav.top": "Mejor valorados",
    "nav.favorites": "Favoritos",
    "nav.movies": "Películas",
    "nav.upcoming": "Próximos",
    "nav.search": "Buscar",
    "search.placeholder": "Buscar anime…",
    "search.title": "Buscar",
    "search.empty": "Escribe un título para buscar.",
    "search.noResults": "Sin resultados.",
    "common.retry": "Reintentar",
    "common.retrying": "Reintentando…",
    "common.loading": "Cargando…",
    "common.viewDetails": "Ver detalles",
    "common.language": "Idioma",
    "footer.credit": "Con tecnología de Jikan · Datos de MyAnimeList. Proyecto no oficial.",
    "rail.trending": "Tendencias ahora",
    "rail.season": "Esta temporada",
    "rail.popular": "Más populares",
    "rail.top": "Mejor valorados",
    "rail.favorites": "Favoritos de fans",
    "rail.movies": "Mejores películas",
    "rail.upcoming": "Próximos",
  },
  ar: {
    "nav.home": "الرئيسية",
    "nav.trending": "الرائج",
    "nav.season": "هذا الموسم",
    "nav.popular": "الأكثر شعبية",
    "nav.top": "الأعلى تقييماً",
    "nav.favorites": "المفضلة",
    "nav.movies": "الأفلام",
    "nav.upcoming": "قادم",
    "nav.search": "بحث",
    "search.placeholder": "ابحث عن أنمي…",
    "search.title": "البحث",
    "search.empty": "اكتب عنواناً للبحث في MyAnimeList.",
    "search.noResults": "لا نتائج.",
    "common.retry": "أعد المحاولة",
    "common.retrying": "جارٍ إعادة المحاولة…",
    "common.loading": "جارٍ التحميل…",
    "common.viewDetails": "عرض التفاصيل",
    "common.language": "اللغة",
    "footer.credit": "مشغّل بواسطة Jikan · بيانات من MyAnimeList. مشروع غير رسمي.",
    "rail.trending": "الرائج الآن",
    "rail.season": "هذا الموسم",
    "rail.popular": "الأكثر شعبية",
    "rail.top": "الأعلى تقييماً",
    "rail.favorites": "مفضلات المعجبين",
    "rail.movies": "أفضل الأفلام",
    "rail.upcoming": "قادم قريباً",
  },
};

type I18nCtx = { lang: Lang; setLang: (l: Lang) => void; t: (key: string) => string; dir: "ltr" | "rtl" };
const Ctx = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("otaku.lang") as Lang | null;
      if (stored && stored in dictionaries) setLangState(stored);
    } catch {}
  }, []);

  const dir: "ltr" | "rtl" = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.dir = dir;
    }
  }, [lang, dir]);

  const setLang = (l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("otaku.lang", l); } catch {}
  };

  const t = (key: string) => dictionaries[lang][key] ?? dictionaries.en[key] ?? key;

  return <Ctx.Provider value={{ lang, setLang, t, dir }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useI18n must be used inside I18nProvider");
  return c;
}

export const LANGS: { code: Lang; label: string; flag: string }[] = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "ar", label: "العربية", flag: "🇸🇦" },
];
