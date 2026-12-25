import { useMemo } from "react";
import rawTranslations from "./translations.json";

export type SupportedLanguage = "en" | "ml" | "ta" | "kn" | "hi" | "te";

export type PlanetKey =
  | "sun"
  | "moon"
  | "mars"
  | "mercury"
  | "jupiter"
  | "venus"
  | "saturn"
  | "rahu"
  | "ketu"
  | "lagna";

export type DashaLord =
  | "Sun"
  | "Moon"
  | "Mars"
  | "Mercury"
  | "Jupiter"
  | "Venus"
  | "Saturn"
  | "Rahu"
  | "Ketu";

export interface LanguageOption {
  code: SupportedLanguage;
  nativeLabel: string;
  englishLabel: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: "en", nativeLabel: "English", englishLabel: "English" },
  { code: "ml", nativeLabel: "മലയാളം", englishLabel: "Malayalam" },
  { code: "ta", nativeLabel: "தமிழ்", englishLabel: "Tamil" },
  { code: "kn", nativeLabel: "ಕನ್ನಡ", englishLabel: "Kannada" },
  { code: "hi", nativeLabel: "हिन्दी", englishLabel: "Hindi" },
  { code: "te", nativeLabel: "తెలుగు", englishLabel: "Telugu" },
];

export type UILabels = typeof rawTranslations.en.ui;
export type UIKey = keyof UILabels;

export interface ReadingSection {
  title: string;
  body: string;
}

export interface HoroscopeReading {
  personality: ReadingSection;
  career: ReadingSection;
  wealth: ReadingSection;
  relationships: ReadingSection;
  health: ReadingSection;
  education: ReadingSection;
  dashaGuidance: ReadingSection;
  remedies: ReadingSection;
}

type TranslationBundle = typeof rawTranslations.en;
const translations = rawTranslations as Record<SupportedLanguage, TranslationBundle>;

function normalizeLanguage(lang?: string): SupportedLanguage {
  if (lang && lang in translations) {
    return lang as SupportedLanguage;
  }
  return "en";
}

function clampIndex(idx1Based: number, max: number): number {
  if (!Number.isFinite(idx1Based) || idx1Based < 1) return 1;
  if (idx1Based > max) return max;
  return Math.floor(idx1Based);
}

export function useI18n(lang: SupportedLanguage | string = "en") {
  const activeLang = normalizeLanguage(lang);

  return useMemo(() => {
    const bundle = translations[activeLang] ?? translations.en;
    const fallback = translations.en;

    const t = (key: UIKey): string => bundle.ui[key] ?? fallback.ui[key] ?? key;

    const getRashi = (rashi: number): string => {
      const idx = clampIndex(rashi, 12) - 1;
      return bundle.rashis[idx] ?? fallback.rashis[idx];
    };

    const getNakshatra = (nakshatra: number): string => {
      const idx = clampIndex(nakshatra, 27) - 1;
      return bundle.nakshatras[idx] ?? fallback.nakshatras[idx];
    };

    const getPlanet = (planetId: string): string => {
      const key = planetId.toLowerCase() as PlanetKey;
      return bundle.planets[key] ?? fallback.planets[key] ?? planetId;
    };

    const getHouse = (house: number): string => {
      const idx = clampIndex(house, 12) - 1;
      return bundle.houses[idx] ?? fallback.houses[idx];
    };

    const buildReading = (params: {
      lagnaRashi: number;
      moonRashi: number;
      dashaLord: string;
      antardashaLord?: string;
    }): HoroscopeReading => {
      const lagnaKey = String(clampIndex(params.lagnaRashi, 12)) as keyof typeof bundle.readingTemplates.lagna;
      const moonKey = String(clampIndex(params.moonRashi, 12)) as keyof typeof bundle.readingTemplates.moonSign;
      const dashaKey = (
        params.dashaLord in bundle.readingTemplates.dasha ? params.dashaLord : "Sun"
      ) as DashaLord;

      const lagnaT = bundle.readingTemplates.lagna[lagnaKey] ?? fallback.readingTemplates.lagna[lagnaKey];
      const moonT = bundle.readingTemplates.moonSign[moonKey] ?? fallback.readingTemplates.moonSign[moonKey];
      const dashaText = bundle.readingTemplates.dasha[dashaKey] ?? fallback.readingTemplates.dasha[dashaKey];
      const titles = bundle.readingTemplates.sectionTitles ?? fallback.readingTemplates.sectionTitles;

      const antarSuffix = params.antardashaLord
        ? ` (${t("currentAntardasha")}: ${getPlanet(params.antardashaLord)})`
        : "";

      return {
        personality: {
          title: titles.personality,
          body: `${lagnaT.personality} ${moonT.temperament}`,
        },
        career: {
          title: titles.career,
          body: lagnaT.career,
        },
        wealth: {
          title: titles.wealth,
          body: lagnaT.wealth,
        },
        relationships: {
          title: titles.relationships,
          body: moonT.relationships,
        },
        health: {
          title: titles.health,
          body: lagnaT.health,
        },
        education: {
          title: titles.education,
          body: lagnaT.education,
        },
        dashaGuidance: {
          title: titles.dashaGuidance,
          body: `${dashaText}${antarSuffix}`,
        },
        remedies: {
          title: titles.remedies,
          body: lagnaT.remedies,
        },
      };
    };

    const getEnum = (cat: keyof typeof fallback.enums, val: string): string => {
      const map = (bundle.enums?.[cat] ?? fallback.enums[cat]) as Record<string, string>;
      const fbMap = fallback.enums[cat] as Record<string, string>;
      return map[val] ?? fbMap[val] ?? val;
    };

    const getSex = (sex: string): string => {
      const s = sex.toLowerCase();
      if (s === "male") return t("male");
      if (s === "female") return t("female");
      return t("other");
    };

    const getTithi = (tithi1To30: number): string => {
      const list = bundle.panchangTerms?.tithis ?? fallback.panchangTerms.tithis;
      if (tithi1To30 === 15) return list[14] ?? fallback.panchangTerms.tithis[14];
      if (tithi1To30 === 30) return list[15] ?? fallback.panchangTerms.tithis[15];
      const idx = ((tithi1To30 - 1) % 15);
      return list[idx] ?? fallback.panchangTerms.tithis[idx];
    };

    const getYoga27 = (yoga1To27: number): string => {
      const idx = clampIndex(yoga1To27, 27) - 1;
      return bundle.panchangTerms?.yogas27?.[idx] ?? fallback.panchangTerms.yogas27[idx];
    };

    const getKarana = (karana1To11: number): string => {
      const idx = clampIndex(karana1To11, 11) - 1;
      return bundle.panchangTerms?.karanas11?.[idx] ?? fallback.panchangTerms.karanas11[idx];
    };

    const getDevata = (nakIdx1To27: number): string => {
      const idx = clampIndex(nakIdx1To27, 27) - 1;
      return bundle.devatas27?.[idx] ?? fallback.devatas27[idx];
    };

    const getGothram = (gothram: string): string => {
      const map = (bundle.panchangTerms?.gothrams ?? fallback.panchangTerms.gothrams) as Record<string, string>;
      return map[gothram] ?? gothram;
    };

    const getWeekdayFull = (weekdayIdx0To6: number): string => {
      const idx = Math.max(0, Math.min(6, weekdayIdx0To6));
      return bundle.calendar?.weekdaysFull?.[idx] ?? fallback.calendar.weekdaysFull[idx];
    };

    const getMalayalamMonth = (monthIdx1To12: number): string => {
      const idx = clampIndex(monthIdx1To12, 12) - 1;
      return bundle.calendar?.malayalamMonths?.[idx] ?? fallback.calendar.malayalamMonths[idx];
    };

    const getShodasavarga = (key: keyof typeof fallback.shodasavarga): [string, string] => {
      const pair = bundle.shodasavarga?.[key] ?? fallback.shodasavarga[key];
      return [pair[0], pair[1]];
    };

    const getBhavaTheme = (house1To12: number): string => {
      const idx = clampIndex(house1To12, 12) - 1;
      return bundle.bhavaThemes?.[idx] ?? fallback.bhavaThemes[idx];
    };

    const getMahadashaEffect = (lord: string): { summary: string; remedy: string } => {
      const map = (bundle.mahadashaEffects ?? fallback.mahadashaEffects) as Record<string, string[]>;
      const fb = fallback.mahadashaEffects as Record<string, string[]>;
      const pair = map[lord] ?? fb[lord] ?? ["", ""];
      return { summary: pair[0] ?? "", remedy: pair[1] ?? "" };
    };

    const getYogaDosha = (item: { id?: string; name: string; category: string; present: boolean; statusKey?: string; description: string; remedy?: string }) => {
      const yd = bundle.yogasDoshas ?? fallback.yogasDoshas;
      const fbYd = fallback.yogasDoshas;
      const key = item.id as keyof typeof fbYd;
      const entry = (key && key in yd ? yd[key] : null) as [string, string, string] | null;
      const fbEntry = (key && key in fbYd ? fbYd[key] : null) as [string, string, string] | null;

      let statusLabel = item.present ? yd.statusPresent : yd.statusNotPresent;
      if (item.id === "raj_yoga" && !item.present) statusLabel = yd.statusPotential;
      else if (item.id === "dhana_yoga" && !item.present) statusLabel = yd.statusBalanced;
      else if (item.id === "sade_sati") {
        if (item.statusKey === "phase1") statusLabel = yd.statusActivePhase1;
        else if (item.statusKey === "phase2") statusLabel = yd.statusActivePhase2;
        else if (item.statusKey === "phase3") statusLabel = yd.statusActivePhase3;
        else statusLabel = yd.statusNotActive;
      } else if (item.id === "kuja_dosha" && item.statusKey) {
        statusLabel = getEnum("severity", item.statusKey);
      }

      return {
        name: entry?.[0] ?? fbEntry?.[0] ?? item.name,
        category: getEnum("category", item.category),
        status: statusLabel,
        description: entry?.[1] ?? fbEntry?.[1] ?? item.description,
        remedy: entry?.[2] ?? fbEntry?.[2] ?? item.remedy ?? "",
      };
    };

    const getGocharaText = (planet: string, favourable: boolean): string => {
      const g = bundle.gochara ?? fallback.gochara;
      const p = planet.toLowerCase();
      if (p === "jupiter") return favourable ? g.jupiterFav : g.jupiterMixed;
      if (p === "saturn") return favourable ? g.saturnFav : g.saturnMixed;
      if (p === "rahu") return favourable ? g.rahuFav : g.rahuMixed;
      return favourable ? g.ketuFav : g.ketuMixed;
    };

    const getLuckyByLord = (lagnaLord: string): { stone: string; color: string } => {
      const map = (bundle.luckyByLord ?? fallback.luckyByLord) as Record<string, string[]>;
      const fb = fallback.luckyByLord as Record<string, string[]>;
      const pair = map[lagnaLord] ?? fb[lagnaLord] ?? fb.Jupiter;
      return { stone: pair[0] ?? "", color: pair[1] ?? "" };
    };

    const getPoruthamName = (key: string): string => {
      const map = (bundle.porutham?.names ?? fallback.porutham.names) as Record<string, string>;
      return map[key] ?? key;
    };

    const getPoruthamLifeArea = (key: string): string => {
      const map = (bundle.porutham?.lifeAreas ?? fallback.porutham.lifeAreas) as Record<string, string>;
      return map[key] ?? key;
    };

    const getPoruthamStatus = (key: string): string => {
      const map = (bundle.porutham?.statuses ?? fallback.porutham.statuses) as Record<string, string>;
      return map[key] ?? key;
    };

    const getPoruthamValue = (key: string, val: string): string => {
      if (key === "gana") return getEnum("gana", val);
      if (key === "yoni") return getEnum("yoni", val);
      if (key === "rashyadhipa") return getPlanet(val);
      if (key === "rajju") {
        const rMap = (bundle.porutham?.rajju ?? fallback.porutham.rajju) as Record<string, string>;
        return rMap[val] ?? val;
      }
      if (key === "vedha" || key === "vasya") {
        const vMap = (bundle.porutham?.values ?? fallback.porutham.values) as Record<string, string>;
        return vMap[val] ?? val;
      }
      return val;
    };

    return {
      lang: activeLang,
      ui: bundle.ui,
      calendar: bundle.calendar ?? fallback.calendar,
      kujaDetails: bundle.kujaDetails ?? fallback.kujaDetails,
      gocharaLabels: bundle.gochara ?? fallback.gochara,
      t,
      getRashi,
      getNakshatra,
      getPlanet,
      getHouse,
      getEnum,
      getSex,
      getTithi,
      getYoga27,
      getKarana,
      getDevata,
      getGothram,
      getWeekdayFull,
      getMalayalamMonth,
      getShodasavarga,
      getBhavaTheme,
      getMahadashaEffect,
      getYogaDosha,
      getGocharaText,
      getLuckyByLord,
      getPoruthamName,
      getPoruthamLifeArea,
      getPoruthamStatus,
      getPoruthamValue,
      buildReading,
    };
  }, [activeLang]);
}
