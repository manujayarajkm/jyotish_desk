import type { ChartData, NorthIndianCell, PlanetPosition, SouthIndianCell } from "../types/astro";

const RASHI_SHORT_EN = [
  "Ar", "Ta", "Ge", "Ca", "Le", "Vi",
  "Li", "Sc", "Sg", "Cp", "Aq", "Pi",
];

const PLANET_ABBR_EN: Record<string, string> = {
  sun: "Su",
  moon: "Mo",
  mars: "Ma",
  mercury: "Me",
  jupiter: "Ju",
  venus: "Ve",
  saturn: "Sa",
  rahu: "Ra",
  ketu: "Ke",
  lagna: "Lg",
};

const KERALA_GLYPHS: Record<string, Record<string, string>> = {
  ml: {
    lagna: "ല",
    sun: "ര",
    moon: "ച",
    mars: "കു",
    mercury: "ബു",
    jupiter: "ഗു",
    venus: "ശു",
    saturn: "ശി",
    rahu: "സ",
    ketu: "മ",
  },
  ta: {
    lagna: "ல",
    sun: "சூ",
    moon: "ச",
    mars: "செ",
    mercury: "பு",
    jupiter: "கு",
    venus: "சு",
    saturn: "சனி",
    rahu: "ரா",
    ketu: "கே",
  },
  kn: {
    lagna: "ಲ",
    sun: "ರ",
    moon: "ಚ",
    mars: "ಕು",
    mercury: "ಬು",
    jupiter: "ಗು",
    venus: "ಶು",
    saturn: "ಶ",
    rahu: "ರಾ",
    ketu: "ಕೇ",
  },
  hi: {
    lagna: "ल",
    sun: "सू",
    moon: "चं",
    mars: "मं",
    mercury: "बु",
    jupiter: "गु",
    venus: "शु",
    saturn: "श",
    rahu: "रा",
    ketu: "के",
  },
  te: {
    lagna: "ల",
    sun: "ర",
    moon: "చ",
    mars: "కు",
    mercury: "బు",
    jupiter: "గు",
    venus: "శు",
    saturn: "శ",
    rahu: "రా",
    ketu: "కే",
  },
};

export function formatKeralaPlanetGlyph(
  rawLabel: string,
  lang: string,
  getPlanet: (id: string) => string
): string {
  const isRetro = rawLabel.includes("(R)");
  const base = rawLabel.replace(" (R)", "").trim().toLowerCase();
  const id = base === "ascendant" ? "lagna" : base;
  const langMap = KERALA_GLYPHS[lang];
  const glyph = langMap?.[id] ?? (lang === "en" ? PLANET_ABBR_EN[id] : undefined) ?? formatPlanetAbbr(rawLabel, lang, getPlanet).replace("*", "");
  return isRetro ? `${glyph}*` : glyph;
}

function firstGraphemes(text: string, count: number): string {
  const clean = text.split(" ")[0].trim();
  const IntlAny = Intl as unknown as {
    Segmenter?: new (loc: string, opts: { granularity: "grapheme" }) => {
      segment: (input: string) => Iterable<{ segment: string }>;
    };
  };
  if (IntlAny.Segmenter) {
    const seg = new IntlAny.Segmenter("und", { granularity: "grapheme" });
    const graphemes = Array.from(seg.segment(clean), (s) => s.segment);
    return graphemes.slice(0, count).join("");
  }
  return Array.from(clean).slice(0, count).join("");
}

export function formatPlanetAbbr(
  rawLabel: string,
  lang: string,
  getPlanet: (id: string) => string
): string {
  const isRetro = rawLabel.includes("(R)");
  const base = rawLabel.replace(" (R)", "").trim().toLowerCase();
  const id = base === "ascendant" ? "lagna" : base;

  let abbr: string;
  if (lang === "en") {
    abbr = PLANET_ABBR_EN[id] ?? firstGraphemes(rawLabel, 2);
  } else {
    const localized = getPlanet(id);
    abbr = firstGraphemes(localized, 2);
  }
  return isRetro ? `${abbr}*` : abbr;
}

export function getShortRashi(rashi1To12: number, lang: string, getRashi: (n: number) => string): string {
  const idx = Math.max(1, Math.min(12, rashi1To12)) - 1;
  if (lang === "en") {
    return RASHI_SHORT_EN[idx];
  }
  return firstGraphemes(getRashi(rashi1To12), 2);
}

/**
 * Computes Parashara Navamsa (D9) South & North Indian chart data from sidereal longitudes.
 */
export function buildNavamsaChartData(
  ascendant: PlanetPosition,
  planets: PlanetPosition[],
  getRashiName?: (n: number) => string
): ChartData {
  const navamsaSpan = 30.0 / 9.0; // 3°20'
  const toNavamsaRashi = (lon: number) => (Math.floor(lon / navamsaSpan) % 12) + 1;

  const lagnaD9 = toNavamsaRashi(ascendant.longitude);

  const southIndian: SouthIndianCell[] = Array.from({ length: 12 }, (_, i) => {
    const r = i + 1;
    return {
      rashi: r,
      rashiName: getRashiName ? getRashiName(r) : RASHI_SHORT_EN[i],
      isLagna: r === lagnaD9,
      planets: [],
    };
  });

  const northIndian: NorthIndianCell[] = Array.from({ length: 12 }, (_, i) => {
    const h = i + 1;
    const r = ((lagnaD9 - 1 + i) % 12) + 1;
    return {
      house: h,
      rashi: r,
      rashiName: getRashiName ? getRashiName(r) : RASHI_SHORT_EN[r - 1],
      isLagna: h === 1,
      planets: [],
    };
  });

  for (const p of planets) {
    const rD9 = toNavamsaRashi(p.longitude);
    const hD9 = ((rD9 - lagnaD9 + 12) % 12) + 1;
    const label = p.isRetrograde && p.id !== "rahu" && p.id !== "ketu" ? `${p.name} (R)` : p.name;
    southIndian[rD9 - 1].planets.push(label);
    northIndian[hD9 - 1].planets.push(label);
  }

  return { southIndian, northIndian };
}
