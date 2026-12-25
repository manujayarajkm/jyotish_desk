import React, { useMemo, useState } from "react";
import { type SupportedLanguage, useI18n } from "../i18n/useI18n";
import type { AshtakavargaTable, ChartData, HoroscopeResult } from "../types/astro";
import { NorthIndianChart } from "./NorthIndianChart";
import { SouthIndianChart } from "./SouthIndianChart";

interface HoroscopeViewProps {
  result: HoroscopeResult;
  language: SupportedLanguage;
  onPrint?: () => void;
}

const PLANET_META: Record<string, { symbol: string; color: string }> = {
  lagna: { symbol: "Asc", color: "text-[#8b1a1a]" },
  sun: { symbol: "☉", color: "text-[#b45309]" },
  moon: { symbol: "☽", color: "text-[#1d4ed8]" },
  mars: { symbol: "♂", color: "text-[#b91c1c]" },
  mercury: { symbol: "☿", color: "text-[#15803d]" },
  jupiter: { symbol: "♃", color: "text-[#a16207]" },
  venus: { symbol: "♀", color: "text-[#9d174d]" },
  saturn: { symbol: "♄", color: "text-[#334155]" },
  rahu: { symbol: "☊", color: "text-[#4338ca]" },
  ketu: { symbol: "☋", color: "text-[#6d28d9]" },
};

const RASHI_ICONS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
const RASHI_LORDS = [
  "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury",
  "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter",
];

const PrintCornerFiligree: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg
    viewBox="0 0 64 64"
    className={`pointer-events-none h-11 w-11 text-[#7c1d1d]/75 ${className}`}
    fill="none"
    aria-hidden="true"
  >
    <path d="M4 60V12C4 7.58 7.58 4 12 4H60" stroke="currentColor" strokeWidth="1.8" />
    <path d="M10 48V16C10 12.69 12.69 10 16 10H48" stroke="#b8860b" strokeOpacity="0.7" strokeWidth="1.1" />
    <circle cx="10" cy="10" r="2.5" fill="#b8860b" />
    <path d="M18 4L22 8L18 12" stroke="#7c1d1d" strokeOpacity="0.65" strokeWidth="1" />
    <path d="M4 18L8 22L12 18" stroke="#7c1d1d" strokeOpacity="0.65" strokeWidth="1" />
  </svg>
);

const PrintPageOverlay: React.FC = () => (
  <div className="print-only pointer-events-none fixed inset-0 z-50" aria-hidden="true">
    {/* Ornate double maroon & gold border inside @page margin */}
    <div className="absolute inset-0 rounded-lg border-2 border-[#7c1d1d]/65" />
    <div className="absolute inset-[1.5mm] rounded border border-[#b8860b]/55" />
    <PrintCornerFiligree className="absolute left-[0.5mm] top-[0.5mm]" />
    <PrintCornerFiligree className="absolute right-[0.5mm] top-[0.5mm] rotate-90" />
    <PrintCornerFiligree className="absolute bottom-[0.5mm] right-[0.5mm] rotate-180" />
    <PrintCornerFiligree className="absolute bottom-[0.5mm] left-[0.5mm] -rotate-90" />
    {/* Subtle Mandala Watermark centered on every page */}
    <svg
      viewBox="0 0 400 400"
      className="absolute left-1/2 top-1/2 h-[130mm] w-[130mm] -translate-x-1/2 -translate-y-1/2 text-[#8c3b2b] opacity-[0.04]"
      fill="none"
    >
      <circle cx="200" cy="200" r="185" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
      <circle cx="200" cy="200" r="150" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="200" cy="200" r="105" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="200" cy="200" r="52" stroke="currentColor" strokeWidth="1" />
      <polygon points="200,25 352,288 48,288" stroke="currentColor" strokeWidth="0.9" />
      <polygon points="200,375 48,112 352,112" stroke="currentColor" strokeWidth="0.9" />
    </svg>
  </div>
);

const ParchmentCard: React.FC<{ title?: string; subtitle?: string; children: React.ReactNode; className?: string }> = ({
  title,
  subtitle,
  children,
  className = "",
}) => (
  <section
    className={`relative rounded-2xl border-2 border-[#7c1d1d]/75 bg-gradient-to-br from-[#fcf6e8] via-[#f6ebd0] to-[#eedbb4] p-5 sm:p-6 text-[#2a1810] shadow-[0_14px_36px_-12px_rgba(0,0,0,0.6)] print:shadow-none print:bg-[#fdf6e3] print:p-3.5 ${className}`}
  >
    <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-[#b8860b]/45" />
    <div className="relative z-10">
      {title && (
        <div className="section-title mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#8c3b2b]/25 pb-2.5 print:mb-2.5 print:pb-1.5">
          <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-[#6b1414]">
            ✦ {title}
          </h3>
          {subtitle && <span className="text-[11px] font-medium text-[#6e5233]">{subtitle}</span>}
        </div>
      )}
      {children}
    </div>
  </section>
);

export const HoroscopeView: React.FC<HoroscopeViewProps> = ({ result, language, onPrint }) => {
  const {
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
    kujaDetails,
    gocharaLabels,
    buildReading,
  } = useI18n(language);
  const [chartStyle, setChartStyle] = useState<"south" | "north">("south");

  // Accordions collapsed by default
  const [openMaha, setOpenMaha] = useState<Record<string, boolean>>({});
  const [openAntar, setOpenAntar] = useState<Record<string, boolean>>({});

  // Tabbed views for Shodasavarga & Ashtakavarga
  const [vargaFilter, setVargaFilter] = useState<"all" | "key" | "higher">("all");
  const [avTab, setAvTab] = useState<"bav" | "sav" | "trikona" | "ekadhipatya">("bav");

  const reading = useMemo(
    () =>
      buildReading({
        lagnaRashi: result.ascendant.rashi,
        moonRashi: result.moonSign,
        dashaLord: result.dasha.currentMahadasha,
        antardashaLord: result.dasha.currentAntardasha,
      }),
    [buildReading, result.ascendant.rashi, result.moonSign, result.dasha.currentMahadasha, result.dasha.currentAntardasha]
  );

  const renderChart = (chart: ChartData, title: string, subtitle?: string, compact = false) =>
    chartStyle === "south" ? (
      <SouthIndianChart
        cells={chart.southIndian}
        title={title}
        subtitle={subtitle}
        language={language}
        variant="parchment"
        compact={compact}
      />
    ) : (
      <NorthIndianChart cells={chart.northIndian} title={title} subtitle={subtitle} language={language} />
    );

  const shodasavargaList = useMemo(
    () =>
      (
        [
          { key: "d1", group: "key", chart: result.vargas.d1Rashi },
          { key: "d2", group: "key", chart: result.vargas.d2Hora },
          { key: "d3", group: "key", chart: result.vargas.d3Drekkana },
          { key: "d4", group: "key", chart: result.vargas.d4Chaturthamsa },
          { key: "d7", group: "key", chart: result.vargas.d7Saptamsa },
          { key: "d9", group: "key", chart: result.vargas.d9Navamsa },
          { key: "d10", group: "key", chart: result.vargas.d10Dasamsa },
          { key: "d12", group: "key", chart: result.vargas.d12Dwadasamsa },
          { key: "d16", group: "higher", chart: result.vargas.d16Shodasamsa },
          { key: "d20", group: "higher", chart: result.vargas.d20Vimsamsa },
          { key: "d24", group: "higher", chart: result.vargas.d24Chaturvimsamsa },
          { key: "d27", group: "higher", chart: result.vargas.d27Bhamsa },
          { key: "d30", group: "higher", chart: result.vargas.d30Trimsamsa },
          { key: "d40", group: "higher", chart: result.vargas.d40Khavedamsa },
          { key: "d45", group: "higher", chart: result.vargas.d45Akshavedamsa },
          { key: "d60", group: "higher", chart: result.vargas.d60Shashtiamsa },
        ] as const
      ).map((item) => {
        const [title, purpose] = getShodasavarga(item.key);
        return { ...item, title, purpose };
      }),
    [result.vargas, getShodasavarga]
  );

  const avTables: AshtakavargaTable[] = useMemo(() => {
    if (avTab === "bav") return result.ashtakavarga.bav;
    if (avTab === "sav") return [result.ashtakavarga.sav];
    if (avTab === "trikona") return [...result.ashtakavarga.trikonaBav, result.ashtakavarga.trikonaSav];
    return [...result.ashtakavarga.ekadhipatyaBav, result.ashtakavarga.ekadhipatyaSav];
  }, [avTab, result.ashtakavarga]);

  const binduBadgeClass = (val: number, isSAV: boolean) => {
    const high = isSAV ? 30 : 5;
    const mid = isSAV ? 25 : 4;
    if (val >= high) return "bg-[#15803d]/15 text-[#14532d] font-bold";
    if (val >= mid) return "bg-[#b8860b]/20 text-[#713f12] font-semibold";
    return "bg-[#b91c1c]/12 text-[#7f1d1d]";
  };

  const toggleMaha = (key: string) => setOpenMaha((prev) => ({ ...prev, [key]: !prev[key] }));
  const toggleAntar = (key: string) => setOpenAntar((prev) => ({ ...prev, [key]: !prev[key] }));

  const localizedBalance = `${getPlanet(result.dasha.balance.lord)}: ${result.dasha.balance.years} ${t("years")}, ${result.dasha.balance.months} ${t("monthLabel")}, ${result.dasha.balance.days}`;
  const localizedKollavarsham = `${result.keralaPanchanga.malayalamYear} ${getMalayalamMonth(result.keralaPanchanga.malayalamMonthIdx)} ${result.keralaPanchanga.malayalamDay}`;
  const localizedWeekday = getWeekdayFull(result.keralaPanchanga.weekdayIdx);
  const lucky = getLuckyByLord(result.avakhada.lagnaLord);

  const handleDownloadPdf = () => {
    if (onPrint) {
      onPrint();
      return;
    }
    const safeName =
      result.input.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, "_")
        .replace(/^_+|_+$/g, "") || "jyotish";
    const prevTitle = document.title;
    document.title = `${safeName}_horoscope`;
    const restore = () => {
      document.title = prevTitle;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
    window.setTimeout(restore, 2000);
  };

  return (
    <article id="horoscope-printable" data-lang={language} className="space-y-6 print:space-y-3">
      <PrintPageOverlay />

      {/* Print-only Parchment Cover Banner */}
      <div className="print-only print-break-avoid rounded-xl border-2 border-[#7c1d1d]/75 bg-[#f8eed5] p-3.5 text-[#2a1810]">
        <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#7c1d1d]">
          ✦ {t("appTitle")} • {t("appSubtitle")}
        </div>
        <h2 className="mt-1 font-display text-xl font-bold text-[#6b1414]">{result.input.name}</h2>
        <p className="mt-0.5 text-xs text-[#4a321f]">
          {getSex(result.input.sex)} • <span className="whitespace-nowrap [word-break:keep-all]">{result.input.date}</span> •{" "}
          <span className="whitespace-nowrap [word-break:keep-all]">{result.input.time}</span> ({result.location.utcOffset}) •{" "}
          {result.location.place} • {t("ayanamsa")}: {result.ayanamsa.toFixed(4)}°
        </p>
      </div>

      {/* Top Spiritual App Header Controls (Screen only) */}
      <div className="no-print flex flex-col gap-3 rounded-2xl border border-gold-antique/35 bg-indigo-deep/85 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-antique">
            ✦ {t("appTitle")} • {t("appSubtitle")}
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-gold-bright">{result.input.name}</h2>
          <p className="mt-0.5 text-xs text-ivory-muted">
            {getSex(result.input.sex)} • {result.input.date} • {result.input.time} ({result.location.utcOffset}) •{" "}
            {result.location.place}
          </p>
        </div>
        <div className="no-print flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-gold-antique/30 bg-indigo-void/70 p-0.5">
            <button
              type="button"
              onClick={() => setChartStyle("south")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                chartStyle === "south" ? "bg-gold-antique text-indigo-void font-semibold" : "text-ivory-muted"
              }`}
            >
              {t("keralaSouthChart")}
            </button>
            <button
              type="button"
              onClick={() => setChartStyle("north")}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                chartStyle === "north" ? "bg-gold-antique text-indigo-void font-semibold" : "text-ivory-muted"
              }`}
            >
              {t("northChartBtn")}
            </button>
          </div>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="rounded-xl border border-gold-antique/60 bg-gold-antique/15 px-4 py-2 text-xs font-semibold text-gold-bright hover:bg-gold-antique/25 cursor-pointer"
          >
            ⎙ {t("downloadPdf")}
          </button>
        </div>
      </div>

      {/* SECTION 1: Birth Details + Panchangam + Basic Avakhada (Kerala Jathakam) */}
      <ParchmentCard title={`${t("birthDetails")} • ${t("panchanga")} • ${t("avakhadaChakra")}`} className="print-break-avoid">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 print:grid-cols-[repeat(3,minmax(0,1fr))] print:gap-2.5">
          {/* Birth Details Table */}
          <div className="rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/70 p-3.5 print:px-2.5 print:py-2">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#7c1d1d]">{t("birthDetails")}</h4>
            <dl className="divide-y divide-[#8c3b2b]/15 text-xs print:text-[10px]">
              {[
                [t("name"), result.input.name],
                [t("birthDate"), `${result.input.date} (${localizedWeekday})`],
                [t("birthTime"), `${result.input.time} (${result.location.utcOffset})`],
                [t("birthPlace"), result.location.place],
                [`${t("latitude")} / ${t("longitude")}`, `${result.location.latitude.toFixed(4)}° / ${result.location.longitude.toFixed(4)}°`],
                [t("ayanamsa"), `${result.ayanamsa.toFixed(4)}° (${t("lahiriLabel")})`],
                [t("kollavarsham"), localizedKollavarsham],
                [`${t("sunrise")} / ${t("sunset")}`, `${result.keralaPanchanga.sunrise} / ${result.keralaPanchanga.sunset}`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2 px-0.5 py-1.5">
                  <dt className="text-[#6e5233]">{k}</dt>
                  <dd className="text-right font-semibold text-[#2a1810] whitespace-nowrap [word-break:keep-all]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Panchangam Table */}
          <div className="rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/70 p-3.5 print:px-3 print:py-2.5">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#7c1d1d]">{t("panchanga")}</h4>
            <dl className="divide-y divide-[#8c3b2b]/15 text-xs print:text-[10.5px]">
              {[
                [t("lagna"), `${getRashi(result.ascendant.rashi)} (${result.ascendant.dms})`],
                [t("moonSign"), getRashi(result.moonSign)],
                [t("sunSign"), getRashi(result.sunSign)],
                [t("nakshatra"), `${getNakshatra(result.panchanga.nakshatra)} (${t("pada")} ${result.panchanga.pada})`],
                [t("nakshatraTime"), `${result.keralaPanchanga.nakshatraStart.slice(11)} – ${result.keralaPanchanga.nakshatraEnd.slice(11)}`],
                [t("tithi"), `${getEnum("paksha", result.panchanga.paksha)} ${getTithi(result.panchanga.tithi)}`],
                [t("yoga"), getYoga27(result.panchanga.yoga)],
                [t("karana"), getKarana(result.panchanga.karana)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2 px-0.5 py-1.5">
                  <dt className="text-[#6e5233]">{k}</dt>
                  <dd className="text-right font-semibold text-[#2a1810] [word-break:keep-all]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Basic Avakhada & Kerala Jathakam Table */}
          <div className="rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/70 p-3.5 print:px-3 print:py-2.5">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#7c1d1d]">{t("avakhadaChakra")}</h4>
            <dl className="divide-y divide-[#8c3b2b]/15 text-xs print:text-[10.5px]">
              {[
                [t("gana"), getEnum("gana", result.keralaPanchanga.gana)],
                [t("yoni"), getEnum("yoni", result.keralaPanchanga.yoni)],
                [t("pakshi"), getEnum("pakshi", result.keralaPanchanga.pakshi)],
                [t("devata"), getDevata(result.keralaPanchanga.nakshatraIdx || result.panchanga.nakshatra)],
                [t("mrigam"), getEnum("yoni", result.keralaPanchanga.mrigam)],
                [t("gothram"), getGothram(result.keralaPanchanga.gothram)],
                [t("bhutham"), getEnum("bhutham", result.keralaPanchanga.bhutham)],
                [t("nadi"), `${getEnum("nadi", result.avakhada.nadi)} • ${getEnum("varna", result.avakhada.varna)}`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2 px-0.5 py-1.5">
                  <dt className="text-[#6e5233]">{k}</dt>
                  <dd className="text-right font-semibold text-[#2a1810] [word-break:keep-all]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </ParchmentCard>

      {/* SECTION 2: Graha Nila (Rashi D1 & Navamsa D9) — Page 2 */}
      <ParchmentCard title={t("grahaNila")} subtitle={t("southIndianChart")} className="print-page-break-before print-break-avoid">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 print:grid-cols-2 print:gap-3">
          <div className="print-break-avoid flex flex-col items-center rounded-xl border border-[#8c3b2b]/20 bg-[#fffaf0]/50 p-4 print:p-2">
            {renderChart(result.vargas.d1Rashi, t("rashiD1Title"), getRashi(result.ascendant.rashi), true)}
          </div>
          <div className="print-break-avoid flex flex-col items-center rounded-xl border border-[#8c3b2b]/20 bg-[#fffaf0]/50 p-4 print:p-2">
            {renderChart(result.vargas.d9Navamsa, t("navamsaD9Title"), undefined, true)}
          </div>
        </div>
      </ParchmentCard>

      {/* SECTION 3: Grahasthithi Table */}
      <ParchmentCard title={t("grahasthithi")} className="print-break-avoid">
        <div className="overflow-x-auto rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/75">
          <table className="print-grahasthithi-table w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#8c3b2b]/25 bg-[#e9d5aa]/60 text-[10px] uppercase tracking-wider text-[#6b1414]">
                <th className="w-[16%] px-3 py-2.5 print:px-1.5 print:py-1.5">{t("planet")}</th>
                <th className="w-[11%] px-3 py-2.5 print:px-1.5 print:py-1.5">{t("longitude")}</th>
                <th className="w-[14%] px-3 py-2.5 print:px-1.5 print:py-1.5">{t("degreeInSign")}</th>
                <th className="w-[14%] px-3 py-2.5 print:px-1.5 print:py-1.5">{t("rashi")}</th>
                <th className="w-[14%] px-3 py-2.5 print:px-1.5 print:py-1.5">{t("rashiLord")}</th>
                <th className="w-[17%] px-3 py-2.5 print:px-1.5 print:py-1.5">{t("nakshatra")}</th>
                <th className="w-[14%] px-3 py-2.5 print:px-1.5 print:py-1.5">{t("nakshatraLord")}</th>
                <th className="px-3 py-2.5 print:hidden">{t("house")}</th>
                <th className="px-3 py-2.5 print:hidden">{t("dignity")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#8c3b2b]/15">
              {[result.ascendant, ...result.planets].map((p) => {
                const meta = PLANET_META[p.id] ?? { symbol: "•", color: "text-[#2a1810]" };
                const rLord = RASHI_LORDS[(p.rashi - 1) % 12];
                return (
                  <tr key={p.id} className="hover:bg-[#f3e5c2]/60">
                    <td className="px-3 py-2 font-semibold print:px-1.5 print:py-1">
                      <span className={`mr-1.5 font-bold ${meta.color}`}>{meta.symbol}</span>
                      {getPlanet(p.id)}
                      {p.isRetrograde && p.id !== "rahu" && p.id !== "ketu" && (
                        <span className="ml-1 rounded bg-[#b91c1c]/15 px-1 py-0.5 text-[9px] font-bold text-[#991b1b]">R</span>
                      )}
                      {p.isCombust && (
                        <span className="ml-1 rounded bg-[#b45309]/15 px-1 py-0.5 text-[9px] font-semibold text-[#92400e]">
                          {t("combust")}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px] whitespace-nowrap print:px-1.5 print:py-1 print:text-[9.5px]">{p.longitude.toFixed(2)}°</td>
                    <td className="px-3 py-2 font-mono text-[11px] whitespace-nowrap print:px-1.5 print:py-1 print:text-[9.5px]">{p.dms}</td>
                    <td className="px-3 py-2 print:px-1.5 print:py-1">
                      <span className="mr-1 text-[#7c1d1d]">{RASHI_ICONS[(p.rashi - 1) % 12]}</span>
                      {getRashi(p.rashi)}
                    </td>
                    <td className="px-3 py-2 print:px-1.5 print:py-1">{getPlanet(rLord)}</td>
                    <td className="px-3 py-2 whitespace-nowrap print:px-1.5 print:py-1">
                      {getNakshatra(p.nakshatra)} ({p.pada})
                    </td>
                    <td className="px-3 py-2 print:px-1.5 print:py-1">{getPlanet(p.nakshatraLord)}</td>
                    <td className="px-3 py-2 print:hidden">{getHouse(p.house)}</td>
                    <td className="px-3 py-2 font-medium text-[#6b1414] print:hidden">{getEnum("dignity", p.dignity)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </ParchmentCard>

      {/* SECTION 4: Kuja / Chovva Dosha Banner */}
      <section className="print-break-avoid rounded-2xl border-2 border-[#b8860b] bg-gradient-to-r from-[#fef3c7] via-[#fde68a]/85 to-[#fef3c7] p-5 text-[#451a03] shadow-lg print:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-[#78350f]">
            ⚠ {t("kujaDoshaTitle")}
          </h3>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              result.kujaDosha.present
                ? "bg-[#991b1b] text-[#fef2f2]"
                : "bg-[#15803d]/20 text-[#14532d]"
            }`}
          >
            {t("severity")}: {getEnum("severity", result.kujaDosha.severity)}
          </span>
        </div>
        <p className="mt-2 text-sm font-medium">
          {result.kujaDosha.severity === "Nil"
            ? kujaDetails.noDoshaSummary
            : result.kujaDosha.severity === "Cancelled"
            ? kujaDetails.cancelledSummary
            : `${getEnum("severity", result.kujaDosha.severity)} — ${kujaDetails.presentSummary}`}
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-lg border border-[#b45309]/30 bg-white/60 px-2.5 py-1">
            {t("fromLagna")}: {getHouse(result.kujaDosha.lagnaHouse)} ({result.kujaDosha.fromLagna ? t("yesLabel") : t("noLabel")})
          </span>
          <span className="rounded-lg border border-[#b45309]/30 bg-white/60 px-2.5 py-1">
            {t("fromMoon")}: {getHouse(result.kujaDosha.moonHouse)} ({result.kujaDosha.fromMoon ? t("yesLabel") : t("noLabel")})
          </span>
          <span className="rounded-lg border border-[#b45309]/30 bg-white/60 px-2.5 py-1">
            {t("fromVenus")}: {getHouse(result.kujaDosha.venusHouse)} ({result.kujaDosha.fromVenus ? t("yesLabel") : t("noLabel")})
          </span>
        </div>
        {result.kujaDosha.cancellationKeys && result.kujaDosha.cancellationKeys.length > 0 && (
          <ul className="mt-2 list-disc pl-5 text-xs text-[#78350f]">
            {result.kujaDosha.cancellationKeys.map((ck) => (
              <li key={ck}>{(kujaDetails.cancellations as Record<string, string>)[ck] ?? ck}</li>
            ))}
          </ul>
        )}
        {kujaDetails.remedies && kujaDetails.remedies.length > 0 && (
          <div className="mt-3 border-t border-[#b45309]/25 pt-2 text-xs text-[#78350f]">
            <strong>{t("remediesTitle")}:</strong> {kujaDetails.remedies.join(" • ")}
          </div>
        )}
      </section>

      {/* SECTION 5: Vimshottari Dasha (120 Years, Collapsed Accordions by Default, Auto-Expanded in Print) */}
      <ParchmentCard
        title={t("vimshottariDasha")}
        subtitle={`${t("birthBalance")}: ${localizedBalance}`}
        className="print-page-break-before print-allow-break"
      >
        {/* Active Period Banner */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/80 px-4 py-2.5 text-xs">
          <span>
            <strong>{t("currentMahadasha")}:</strong> {getPlanet(result.dasha.currentMahadasha)} →{" "}
            <strong>{getPlanet(result.dasha.currentAntardasha)}</strong> →{" "}
            <strong>{getPlanet(result.dasha.currentPratyantardasha)}</strong>
          </span>
          <span className="font-mono text-[#6b1414]">{localizedBalance}</span>
        </div>

        {/* Mahadasha Summary Table + Collapsible Antardasha & Pratyantardasha Accordions */}
        <div className="space-y-2.5 print:space-y-3">
          {result.dasha.mahadashas.map((m, mIdx) => {
            const mKey = `${m.lord}-${m.start}`;
            const isMOpen = !!openMaha[mKey];
            return (
              <div
                key={mKey}
                className={`print-break-avoid ${mIdx > 0 ? "print-page-break-before" : ""} rounded-xl border ${
                  m.isCurrent ? "border-[#7c1d1d] bg-[#fef3c7]/55" : "border-[#8c3b2b]/25 bg-[#fffaf0]/70"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleMaha(mKey)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs cursor-pointer print:px-3 print:py-1.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="no-print font-mono text-[11px] text-[#7c1d1d]">{isMOpen ? "▾" : "▸"}</span>
                    <span className="font-bold text-[#2a1810]">
                      {getPlanet(m.lord)} ({m.years} {t("years")})
                    </span>
                    {m.isCurrent && (
                      <span className="rounded-full bg-[#7c1d1d] px-2 py-0.5 text-[10px] font-semibold text-[#fcf6e8]">
                        {t("activeNow")}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[11px] text-[#6e5233] whitespace-nowrap">
                    {m.start} → {m.end}
                  </span>
                </button>

                <div className={`${isMOpen ? "block" : "hidden print-expand"} border-t border-[#8c3b2b]/20 px-4 py-3 space-y-3 print:px-2.5 print:py-1.5 print:space-y-1.5`}>
                    {/* Mahadasha Effects Narrative */}
                    {(() => {
                      const eff = getMahadashaEffect(m.lord);
                      return (
                        <div className="print-break-avoid rounded-lg border border-[#b8860b]/35 bg-[#fcf6e8] p-3 text-xs print:p-2 print:text-[10px]">
                          <div className="font-bold text-[#6b1414]">{t("mahadashaEffects")}: {getPlanet(m.lord)}</div>
                          <p className="mt-1 text-[#2a1810] print:mt-0.5">{eff.summary}</p>
                          <div className="mt-1.5 text-[11px] text-[#6e5233] print:mt-0.5 print:text-[9.5px]">
                            <strong>{t("remedyLabel")}:</strong> {eff.remedy}
                          </div>
                        </div>
                      );
                    })()}

                    {/* Antardasha / Bhukti Accordions (also collapsed by default, auto-expanded in print) */}
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#6b1414] print:text-[9.5px]">
                      {t("antardashaBreakdown")} ({m.antardashas.length})
                    </div>
                    <div className="space-y-1.5 print:space-y-1">
                      {m.antardashas.map((a) => {
                        const aKey = `${mKey}-${a.lord}-${a.start}`;
                        const isAOpen = !!openAntar[aKey];
                        return (
                          <div
                            key={aKey}
                            className={`print-break-avoid rounded-lg border ${
                              a.isCurrent ? "border-[#b8860b] bg-[#fde68a]/40" : "border-[#8c3b2b]/20 bg-white/70"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => toggleAntar(aKey)}
                              className="flex w-full items-center justify-between px-3 py-2 text-left text-[11px] cursor-pointer print:px-2 print:py-1 print:text-[9.5px]"
                            >
                              <span className="font-semibold text-[#2a1810]">
                                <span className="no-print mr-1.5 font-mono text-[#7c1d1d]">{isAOpen ? "▾" : "▸"}</span>
                                {getPlanet(m.lord)} / {getPlanet(a.lord)}
                                {a.beforeBirth && <span className="ml-1.5 text-[10px] text-[#8a6840]">({t("preBirthLabel")})</span>}
                              </span>
                              <span className="font-mono text-[10px] text-[#6e5233] whitespace-nowrap print:text-[9px]">
                                {a.start} → {a.end}
                              </span>
                            </button>
                            {a.pratyantardashas && (
                              <div className={`${isAOpen ? "block" : "hidden print-expand"} border-t border-[#8c3b2b]/15 px-3 py-2 print:px-1.5 print:py-1`}>
                                <div className="no-print mb-1.5 text-[10px] font-semibold uppercase text-[#6e5233]">
                                  {t("pratyantardashaAccordion")}
                                </div>
                                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-9 print:grid-cols-9 print:gap-1">
                                  {a.pratyantardashas.map((pd) => (
                                    <div
                                      key={`${aKey}-${pd.lord}-${pd.start}`}
                                      className={`rounded border px-1.5 py-1 text-center text-[10px] print:px-[3px] print:py-[2px] print:text-[8.5px] print:leading-tight ${
                                        pd.isCurrent
                                          ? "border-[#7c1d1d] bg-[#7c1d1d] text-white font-bold"
                                          : "border-[#8c3b2b]/20 bg-[#fcf6e8] text-[#2a1810]"
                                      }`}
                                    >
                                      <div className="truncate font-semibold">{getPlanet(pd.lord)}</div>
                                      <div className="font-mono text-[8.5px] opacity-80 print:text-[7.5px]">{pd.start}</div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
              </div>
            );
          })}
        </div>
      </ParchmentCard>

      {/* SECTION 6: Shodasavarga Charts (16 Divisional Charts, all 16 visible in 4x4 print grid) */}
      <ParchmentCard title={t("shodasavargaTitle")} className="print-page-break-before print-allow-break">
        <div className="no-print mb-4 flex flex-wrap gap-2">
          {[
            { id: "all", label: t("all16Charts") },
            { id: "key", label: t("primaryCharts") },
            { id: "higher", label: t("higherVargaCharts") },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setVargaFilter(tab.id as "all" | "key" | "higher")}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                vargaFilter === tab.id
                  ? "border-[#7c1d1d] bg-[#7c1d1d] text-[#fcf6e8]"
                  : "border-[#8c3b2b]/30 bg-[#fffaf0] text-[#6b1414]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-4 print:gap-2">
          {shodasavargaList.map((v) => {
            const isShown = vargaFilter === "all" || v.group === vargaFilter;
            return (
              <div
                key={v.key}
                className={`print-break-avoid flex-col items-center rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/65 p-3 print:p-1.5 ${
                  isShown ? "flex" : "hidden print-expand-flex"
                }`}
              >
                {renderChart(v.chart, v.title, undefined, true)}
                <p className="mt-2 text-center text-[11px] font-medium text-[#6e5233] print:mt-1 print:text-[8.5px] print:leading-tight">{v.purpose}</p>
              </div>
            );
          })}
        </div>
      </ParchmentCard>

      {/* SECTION 7: Ashtakavarga Charts (24 Tables, all 24 visible in print) */}
      <ParchmentCard
        title={t("ashtakavargaTitle")}
        subtitle={`${t("totalBindus")}: ${result.ashtakavarga.sav.total} • ${result.ashtakavarga.totalViews} ${t("viewsLabel")}`}
        className="print-page-break-before print-allow-break"
      >
        <div className="no-print mb-4 flex flex-wrap gap-2">
          {[
            { id: "bav", label: t("bavTab") },
            { id: "sav", label: t("savTab") },
            { id: "trikona", label: t("trikonaTab") },
            { id: "ekadhipatya", label: t("ekadhipatyaTab") },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAvTab(tab.id as "bav" | "sav" | "trikona" | "ekadhipatya")}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                avTab === tab.id
                  ? "border-[#7c1d1d] bg-[#7c1d1d] text-[#fcf6e8]"
                  : "border-[#8c3b2b]/30 bg-[#fffaf0] text-[#6b1414]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Screen view (active tab) */}
        <div className="print:hidden overflow-x-auto rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/80">
          <table className="w-full border-collapse text-center text-xs">
            <thead>
              <tr className="border-b border-[#8c3b2b]/25 bg-[#e9d5aa]/60 text-[10px] uppercase text-[#6b1414]">
                <th className="px-3 py-2 text-left">{t("planet")}</th>
                {Array.from({ length: 12 }, (_, i) => (
                  <th key={i} className="px-2 py-2">
                    {i + 1}
                  </th>
                ))}
                <th className="px-3 py-2">{t("totalBindus")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#8c3b2b]/15">
              {avTables.map((tbl) => {
                const isSAV = tbl.planet === "Sarvashtakavarga";
                return (
                  <tr key={`${tbl.kind}-${tbl.planet}`}>
                    <td className="px-3 py-2 text-left font-bold text-[#2a1810]">
                      {isSAV ? t("sarvashtakavargaLabel") : getPlanet(tbl.planet)}
                    </td>
                    {tbl.bindus.map((b, idx) => (
                      <td key={idx} className={`px-2 py-2 font-mono ${binduBadgeClass(b, isSAV)}`}>
                        {b}
                      </td>
                    ))}
                    <td className="px-3 py-2 font-mono font-bold text-[#6b1414]">{tbl.total}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Print view (all 24 Ashtakavarga tables grouped cleanly) */}
        <div className="print-only space-y-4">
          {[
            { label: `${t("bavTab")} & ${t("savTab")}`, tables: [...result.ashtakavarga.bav, result.ashtakavarga.sav] },
            { label: t("trikonaTab"), tables: [...result.ashtakavarga.trikonaBav, result.ashtakavarga.trikonaSav] },
            { label: t("ekadhipatyaTab"), tables: [...result.ashtakavarga.ekadhipatyaBav, result.ashtakavarga.ekadhipatyaSav] },
          ].map((grp) => (
            <div key={grp.label} className="print-break-avoid rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/80 p-3 print:p-2">
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[#6b1414] print:mb-1 print:text-[10px]">{grp.label}</div>
              <table className="print-ashtakavarga-table w-full table-fixed border-collapse text-center text-[11px] print:text-[9px]">
                <thead>
                  <tr className="border-b border-[#8c3b2b]/25 bg-[#e9d5aa]/60 text-[9.5px] uppercase text-[#6b1414]">
                    <th className="w-[16%] px-2 py-1.5 text-left">{t("planet")}</th>
                    {Array.from({ length: 12 }, (_, i) => (
                      <th key={i} className="w-[6%] px-1 py-1.5">
                        {i + 1}
                      </th>
                    ))}
                    <th className="w-[12%] px-1.5 py-1.5 whitespace-nowrap">{t("totalShort")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#8c3b2b]/15">
                  {grp.tables.map((tbl) => {
                    const isSAV = tbl.planet === "Sarvashtakavarga";
                    return (
                      <tr key={`print-${grp.label}-${tbl.kind}-${tbl.planet}`}>
                        <td className="px-2 py-1.5 text-left font-bold text-[#2a1810]">
                          {isSAV ? t("sarvashtakavargaLabel") : getPlanet(tbl.planet)}
                        </td>
                        {tbl.bindus.map((b, idx) => (
                          <td key={idx} className={`px-1.5 py-1.5 font-mono ${binduBadgeClass(b, isSAV)}`}>
                            {b}
                          </td>
                        ))}
                        <td className="px-2 py-1.5 font-mono font-bold text-[#6b1414]">{tbl.total}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </ParchmentCard>

      {/* SECTION 8: Bhava Chart & 12-House Predictions */}
      <ParchmentCard title={t("bhavaChartTitle")} className="print-page-break-before print-allow-break">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 print:grid-cols-1 print:gap-3">
          <div className="print-break-avoid flex flex-col items-center justify-center rounded-xl border border-[#8c3b2b]/20 bg-[#fffaf0]/60 p-4 print:p-2">
            {renderChart(result.vargas.bhavaChalit, t("bhavaChalitTitle"), t("sripatiSystem"), true)}
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-2 print:grid-cols-2 print:gap-2">
            {result.vargas.bhavaCusps.map((bc) => (
              <div key={bc.house} className="print-break-avoid rounded-xl border border-[#8c3b2b]/20 bg-[#fffaf0]/75 p-3 text-xs print:p-2">
                <div className="flex items-center justify-between font-bold text-[#6b1414]">
                  <span>{getHouse(bc.house)}</span>
                  <span className="font-mono text-[10px] text-[#6e5233]">
                    {getRashi(bc.rashi)} • {bc.cuspLon.toFixed(1)}°
                  </span>
                </div>
                <div className="mt-1 text-[11px] font-semibold text-[#2a1810]">
                  {bc.planets.length > 0
                    ? bc.planets
                        .map((pl) => {
                          const isRetro = pl.includes("(R)");
                          const base = pl.replace(" (R)", "").trim();
                          return isRetro ? `${getPlanet(base)} (R)` : getPlanet(base);
                        })
                        .join(", ")
                    : "—"}
                </div>
                <p className="mt-1 text-[11px] text-[#6e5233]">{getBhavaTheme(bc.house)}</p>
              </div>
            ))}
          </div>
        </div>
      </ParchmentCard>

      {/* SECTION 9: Life Predictions, Yogas, Doshas, Gochara & Traditional Remedies */}
      <ParchmentCard title={t("lifePredictionsTitle")} className="print-page-break-before print-allow-break">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 print:grid-cols-2">
          {[
            { title: t("marriagePrediction"), body: reading.relationships.body },
            { title: reading.education.title, body: reading.education.body },
            { title: reading.career.title, body: reading.career.body },
            { title: reading.wealth.title, body: reading.wealth.body },
            {
              title: t("propertiesPrediction"),
              body: `${reading.wealth.body} (${getShodasavarga("d4")[0]} • ${getHouse(4)}: ${getPlanet(
                result.houseLords[3]?.lord ?? "Moon"
              )})`,
            },
            { title: reading.remedies.title, body: reading.remedies.body },
          ].map((card) => (
            <div key={card.title} className="print-break-avoid rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/75 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#6b1414]">{card.title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#2a1810]">{card.body}</p>
            </div>
          ))}
        </div>

        {/* Favourable Periods & Gochara */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/75 p-4">
            <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#6b1414]">
              {t("favourablePeriods")}
            </h4>
            <div className="space-y-2">
              {result.gochara.favourablePeriods.map((fp, idx) => {
                const fpTitle =
                  fp.kind === "dasha"
                    ? `${gocharaLabels.activeDashaTitle}: ${getPlanet(fp.planet ?? result.dasha.currentMahadasha)}`
                    : fp.kind === "gochara"
                    ? `${gocharaLabels.favGocharaTitle}: ${getPlanet(fp.planet ?? "Jupiter")} (${getHouse(fp.house ?? 1)})`
                    : gocharaLabels.auspiciousAlignmentTitle;
                const fpTime =
                  fp.kind === "dasha"
                    ? `${getPlanet(result.dasha.currentMahadasha)} → ${getPlanet(result.dasha.currentAntardasha)}`
                    : fp.kind === "nitya"
                    ? localizedWeekday
                    : fp.timeframe;
                const fpDesc =
                  fp.kind === "dasha"
                    ? `${getPlanet(result.dasha.currentMahadasha)}–${getPlanet(result.dasha.currentAntardasha)}–${getPlanet(result.dasha.currentPratyantardasha)} • ${lucky.stone} • ${lucky.color}`
                    : fp.kind === "gochara"
                    ? getGocharaText(fp.planet ?? "Jupiter", true)
                    : `${t("luckyDay")}: ${localizedWeekday} • ${t("luckyNumber")}: ${result.avakhada.luckyNumber} • ${t("luckyStone")}: ${lucky.stone}`;
                return (
                  <div key={`${fp.kind}-${idx}`} className="print-break-avoid rounded-lg border border-[#b8860b]/30 bg-[#fcf6e8] p-2.5 text-xs">
                    <div className="flex items-center justify-between font-bold text-[#2a1810]">
                      <span>{fpTitle}</span>
                      <span className="font-mono text-[10px] text-[#7c1d1d]">{fpTime}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#6e5233]">{fpDesc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/75 p-4">
            <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#6b1414]">
              {t("gocharaTitle")} ({result.gochara.referenceDate})
            </h4>
            <div className="space-y-2">
              {result.gochara.transits.map((tr) => (
                <div key={tr.planet} className="print-break-avoid rounded-lg border border-[#8c3b2b]/20 bg-[#fcf6e8] p-2.5 text-xs">
                  <div className="flex items-center justify-between font-bold">
                    <span>
                      {getPlanet(tr.planet)} → {getRashi(tr.transitRashi)} ({getHouse(tr.houseFromMoon)})
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] ${
                        tr.favourable ? "bg-[#15803d]/15 text-[#14532d]" : "bg-[#b45309]/15 text-[#78350f]"
                      }`}
                    >
                      {getEnum("gocharaStatus", tr.favourable ? "favourable" : "mixed")}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#6e5233]">{getGocharaText(tr.planet, tr.favourable)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Yogas & Doshas Summary */}
        <div className="mt-5">
          <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#6b1414]">
            {t("yogasAndDoshas")}
          </h4>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {result.yogasAndDoshas.map((yd) => {
              const locYd = getYogaDosha(yd);
              return (
                <div
                  key={yd.id || yd.name}
                  className={`print-break-avoid rounded-xl border p-3.5 text-xs ${
                    yd.present
                      ? "border-[#b8860b] bg-[#fef3c7]/55"
                      : "border-[#8c3b2b]/20 bg-[#fffaf0]/65"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-bold text-[#6b1414]">
                    <span>{locYd.name}</span>
                    <span className="rounded-full border border-[#8c3b2b]/30 px-2 py-0.5 text-[10px]">
                      {locYd.category}
                    </span>
                  </div>
                  <div className="mt-1 font-semibold text-[#2a1810]">{locYd.status}</div>
                  <p className="mt-1 text-[11px] text-[#6e5233]">{locYd.description}</p>
                  {locYd.remedy && (
                    <p className="mt-1 text-[10px] text-[#7c1d1d]">
                      <strong>{t("remedyLabel")}:</strong> {locYd.remedy}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </ParchmentCard>
    </article>
  );
};
