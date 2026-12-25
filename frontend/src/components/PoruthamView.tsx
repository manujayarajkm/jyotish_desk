import React, { useState } from "react";
import { type SupportedLanguage, useI18n } from "../i18n/useI18n";
import type { ChartData, PoruthamResult } from "../types/astro";
import { NorthIndianChart } from "./NorthIndianChart";
import { SouthIndianChart } from "./SouthIndianChart";

interface PoruthamViewProps {
  result: PoruthamResult;
  language: SupportedLanguage;
}

const ParchmentSection: React.FC<{ title: string; subtitle?: string; children: React.ReactNode; className?: string }> = ({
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
      <div className="section-title mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#8c3b2b]/25 pb-2">
        <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-[#6b1414]">✦ {title}</h3>
        {subtitle && <span className="text-[11px] font-medium text-[#6e5233]">{subtitle}</span>}
      </div>
      {children}
    </div>
  </section>
);

export const PoruthamView: React.FC<PoruthamViewProps> = ({ result, language }) => {
  const {
    t,
    getRashi,
    getNakshatra,
    getPlanet,
    getHouse,
    getEnum,
    getPoruthamName,
    getPoruthamLifeArea,
    getPoruthamStatus,
    getPoruthamValue,
    kujaDetails,
  } = useI18n(language);
  const [chartStyle, setChartStyle] = useState<"south" | "north">("south");

  const handleDownloadPdf = () => {
    const sanitize = (s: string) =>
      s.trim().toLowerCase().replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "") || "jyotish";
    const prevTitle = document.title;
    document.title = `${sanitize(result.bride.name)}_${sanitize(result.groom.name)}_porutham`;
    const restore = () => {
      document.title = prevTitle;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
    window.setTimeout(restore, 2000);
  };

  const renderChart = (chart: ChartData, title: string, subtitle?: string) =>
    chartStyle === "south" ? (
      <SouthIndianChart
        cells={chart.southIndian}
        title={title}
        subtitle={subtitle}
        language={language}
        variant="parchment"
        compact
      />
    ) : (
      <NorthIndianChart cells={chart.northIndian} title={title} subtitle={subtitle} language={language} />
    );

  const statusBadge = (statusKey: string) => {
    if (statusKey === "uttamam" || statusKey === "satisfactory" || statusKey === "compatible" || statusKey === "balanced" || statusKey === "favourable" || statusKey === "recommended") {
      return { icon: "✓", cls: "bg-[#15803d]/15 text-[#14532d] border-[#15803d]/30" };
    }
    if (statusKey === "madhyamam" || statusKey === "cancellable" || statusKey === "average") {
      return { icon: "–", cls: "bg-[#b45309]/15 text-[#78350f] border-[#b45309]/30" };
    }
    return { icon: "✕", cls: "bg-[#b91c1c]/15 text-[#7f1d1d] border-[#b91c1c]/30" };
  };

  const formatLocalizedPoruthamCell = (key: string, val: string) => {
    if (key === "dina" || key === "mahendra" || key === "stree_deergha") {
      return getNakshatra(key === "dina" || key === "mahendra" || key === "stree_deergha" ? (val === result.bride.name ? 1 : 1) : 1);
    }
    return getPoruthamValue(key, val);
  };

  const renderPoruthamSideValue = (key: string, val: string, isBride: boolean) => {
    if (key === "dina" || key === "mahendra" || key === "stree_deergha") {
      return getNakshatra(isBride ? result.bride.nakshatra : result.groom.nakshatra);
    }
    if (key === "rashi") {
      return getRashi(isBride ? result.bride.rashi : result.groom.rashi);
    }
    return formatLocalizedPoruthamCell(key, val);
  };

  return (
    <article id="horoscope-printable" data-lang={language} className="space-y-6 print:space-y-3">
      {/* Screen Header Controls */}
      <div className="no-print flex flex-col gap-3 rounded-2xl border border-gold-antique/35 bg-indigo-deep/85 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-antique">
            ✦ {t("appTitle")} • {t("poruthamTitle")}
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-gold-bright">
            {result.bride.name} &amp; {result.groom.name}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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

      {/* Print-only Header */}
      <div className="print-only print-break-avoid rounded-xl border-2 border-[#7c1d1d]/75 bg-[#f8eed5] p-3.5 text-[#2a1810]">
        <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#7c1d1d]">
          ✦ {t("appTitle")} • {t("poruthamTitle")}
        </div>
        <h2 className="mt-1 font-display text-xl font-bold text-[#6b1414]">
          {result.bride.name} &amp; {result.groom.name}
        </h2>
      </div>

      {/* 1. Bride vs Groom Birth Details Table */}
      <ParchmentSection title={t("poruthamTitle")} subtitle={t("dashakootKerala")} className="print-break-avoid">
        <div className="overflow-x-auto rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/80">
          <table className="w-full table-fixed border-collapse text-left text-xs print:text-[10.5px]">
            <thead>
              <tr className="border-b border-[#8c3b2b]/25 bg-[#e9d5aa]/60 text-[10px] uppercase text-[#6b1414]">
                <th className="w-[26%] px-3 py-2">{t("systemLabel")}</th>
                <th className="w-[37%] px-3 py-2">{t("brideLabel")}</th>
                <th className="w-[37%] px-3 py-2">{t("groomLabel")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#8c3b2b]/15">
              {[
                [t("name"), result.bride.name, result.groom.name],
                [t("birthDate"), result.bride.date, result.groom.date],
                [t("birthTime"), result.bride.time, result.groom.time],
                [t("birthPlace"), result.bride.place, result.groom.place],
                [t("rashi"), getRashi(result.bride.rashi), getRashi(result.groom.rashi)],
                [t("rashiLord"), getPlanet(result.bride.rashiLord), getPlanet(result.groom.rashiLord)],
                [
                  t("nakshatra"),
                  `${getNakshatra(result.bride.nakshatra)} (${t("pada")} ${result.bride.pada})`,
                  `${getNakshatra(result.groom.nakshatra)} (${t("pada")} ${result.groom.pada})`,
                ],
                [t("systemLabel"), t("dashakootKerala"), t("dashakootKerala")],
              ].map(([label, bVal, gVal]) => (
                <tr key={label}>
                  <td className="px-3 py-1.5 font-semibold text-[#6e5233]">{label}</td>
                  <td className="px-3 py-1.5 font-semibold text-[#2a1810]">{bVal}</td>
                  <td className="px-3 py-1.5 font-semibold text-[#2a1810]">{gVal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ParchmentSection>

      {/* 2. Side-by-Side Graha Nila Charts */}
      <ParchmentSection title={t("grahaNila")} className="print-break-avoid">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 print:grid-cols-2 print:gap-3">
          <div className="flex flex-col items-center rounded-xl border border-[#8c3b2b]/20 bg-[#fffaf0]/60 p-3">
            {renderChart(result.bride.d1Chart, `${t("brideLabel")} (${result.bride.name})`, getRashi(result.bride.rashi))}
          </div>
          <div className="flex flex-col items-center rounded-xl border border-[#8c3b2b]/20 bg-[#fffaf0]/60 p-3">
            {renderChart(result.groom.d1Chart, `${t("groomLabel")} (${result.groom.name})`, getRashi(result.groom.rashi))}
          </div>
        </div>
      </ParchmentSection>

      {/* 3. 10 Porutham Score Table */}
      <ParchmentSection
        title={t("poruthamScoreTitle")}
        subtitle={`${t("totalScoreLabel")}: ${result.totalScore} / ${result.maxScore}`}
        className="print-page-break-before print-break-avoid"
      >
        <div className="overflow-x-auto rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/80">
          <table className="w-full table-fixed border-collapse text-left text-xs print:text-[10px]">
            <thead>
              <tr className="border-b border-[#8c3b2b]/25 bg-[#e9d5aa]/60 text-[10px] uppercase text-[#6b1414]">
                <th className="w-[22%] px-2.5 py-2">{t("poruthamNameCol")}</th>
                <th className="w-[17%] px-2.5 py-2">{t("brideLabel")}</th>
                <th className="w-[17%] px-2.5 py-2">{t("groomLabel")}</th>
                <th className="w-[20%] px-2.5 py-2">{t("lifeAreaCol")}</th>
                <th className="w-[8%] px-2 py-2 text-center">{t("pointsCol")}</th>
                <th className="w-[16%] px-2.5 py-2">{t("statusCol")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#8c3b2b]/15">
              {result.poruthams.map((p) => {
                const badge = statusBadge(p.statusKey);
                return (
                  <tr key={p.id}>
                    <td className="px-2.5 py-1.5 font-bold text-[#6b1414]">{getPoruthamName(p.key)}</td>
                    <td className="px-2.5 py-1.5">{renderPoruthamSideValue(p.key, p.brideValue, true)}</td>
                    <td className="px-2.5 py-1.5">{renderPoruthamSideValue(p.key, p.groomValue, false)}</td>
                    <td className="px-2.5 py-1.5 text-[#6e5233]">{getPoruthamLifeArea(p.lifeArea)}</td>
                    <td className="px-2 py-1.5 text-center font-mono font-bold">{p.points}</td>
                    <td className="px-2.5 py-1.5">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                        <span>{badge.icon}</span>
                        <span>{getPoruthamStatus(p.statusKey)}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#b8860b] bg-[#fef3c7]/70 px-4 py-2.5 text-xs font-bold text-[#451a03]">
          <span>
            {t("totalScoreLabel")}: {result.totalScore} / {result.maxScore}
          </span>
          <span>{getPoruthamStatus(result.summary.nakshatraStatusKey)}</span>
        </div>
      </ParchmentSection>

      {/* 4. Kuja (Chovva) Dosha Comparison */}
      <ParchmentSection title={t("kujaComparisonTitle")} className="print-break-avoid">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 print:grid-cols-2">
          {[
            { label: t("brideLabel"), report: result.kuja.bride },
            { label: t("groomLabel"), report: result.kuja.groom },
          ].map(({ label, report }) => (
            <div
              key={label}
              className={`rounded-xl border p-3.5 text-xs ${
                report.present
                  ? "border-[#b91c1c]/40 bg-[#fee2e2]/65 text-[#7f1d1d]"
                  : "border-[#15803d]/35 bg-[#dcfce7]/65 text-[#14532d]"
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span>{label}</span>
                <span>{getEnum("severity", report.severity)}</span>
              </div>
              <p className="mt-1 text-[11px]">
                {report.severity === "Nil"
                  ? kujaDetails.noDoshaSummary
                  : report.severity === "Cancelled"
                  ? kujaDetails.cancelledSummary
                  : kujaDetails.presentSummary}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[10px]">
                <span>{t("fromLagna")}: {getHouse(report.lagnaHouse)}</span>
                <span>• {t("fromMoon")}: {getHouse(report.moonHouse)}</span>
                <span>• {t("fromVenus")}: {getHouse(report.venusHouse)}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-xl border border-[#b8860b] bg-[#fef3c7]/70 px-4 py-2 text-xs font-bold text-[#451a03]">
          {t("kujaComparisonTitle")}: {getPoruthamStatus(result.kuja.verdictKey)}
        </div>
      </ParchmentSection>

      {/* 5. Papasamyam Section */}
      <ParchmentSection title={t("papasamyamTitle")} className="print-page-break-before print-break-avoid">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 print:grid-cols-2">
          {[
            { label: t("brideLabel"), score: result.papasamyam.bride },
            { label: t("groomLabel"), score: result.papasamyam.groom },
          ].map(({ label, score }) => (
            <div key={label} className="overflow-x-auto rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/80 p-3">
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#6b1414]">
                <span>{label}</span>
                <span>{t("papaTotalCol")}: {score.totalScore}</span>
              </div>
              <table className="w-full table-fixed border-collapse text-center text-[11px]">
                <thead>
                  <tr className="border-b border-[#8c3b2b]/25 bg-[#e9d5aa]/60 text-[9.5px] uppercase text-[#6b1414]">
                    <th className="w-[22%] px-1.5 py-1.5 text-left">{t("planet")}</th>
                    <th className="w-[20%] px-1 py-1.5">{t("lagna")}</th>
                    <th className="w-[20%] px-1 py-1.5">{t("moonSign")}</th>
                    <th className="w-[20%] px-1 py-1.5">{getPlanet("venus")}</th>
                    <th className="w-[18%] px-1 py-1.5">{t("totalShort")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#8c3b2b]/15">
                  {score.rows.map((r) => (
                    <tr key={r.planet}>
                      <td className="px-1.5 py-1 text-left font-semibold">{getPlanet(r.planet)}</td>
                      <td className="px-1 py-1 font-mono">{r.lagnaHouse} ({r.lagnaPoint})</td>
                      <td className="px-1 py-1 font-mono">{r.moonHouse} ({r.moonPoint})</td>
                      <td className="px-1 py-1 font-mono">{r.venusHouse} ({r.venusPoint})</td>
                      <td className="px-1 py-1 font-mono font-bold text-[#6b1414]">{r.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-xl border border-[#b8860b] bg-[#fef3c7]/70 px-4 py-2 text-xs font-bold text-[#451a03]">
          {t("papasamyamTitle")}: {getPoruthamStatus(result.papasamyam.verdictKey)}
        </div>
      </ParchmentSection>

      {/* 6. Dasha Sandhi Check */}
      <ParchmentSection title={t("dashaSandhiTitle")} className="print-break-avoid">
        <p className="mb-3 text-xs text-[#6e5233]">{t("dashaSandhiDesc")}</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 print:grid-cols-2 text-xs">
          <div className="rounded-xl border border-[#8c3b2b]/20 bg-[#fffaf0]/75 p-3">
            <div className="font-bold text-[#6b1414]">{t("brideLabel")}</div>
            <div className="mt-1">{t("birthDate")}: {result.bride.date}</div>
            <div>
              {t("birthBalance")}: {getPlanet(result.dashaSandhi.brideBalance.lord)} ({result.dashaSandhi.brideBalance.years} {t("years")}, {result.dashaSandhi.brideBalance.months} {t("monthLabel")})
            </div>
          </div>
          <div className="rounded-xl border border-[#8c3b2b]/20 bg-[#fffaf0]/75 p-3">
            <div className="font-bold text-[#6b1414]">{t("groomLabel")}</div>
            <div className="mt-1">{t("birthDate")}: {result.groom.date}</div>
            <div>
              {t("birthBalance")}: {getPlanet(result.dashaSandhi.groomBalance.lord)} ({result.dashaSandhi.groomBalance.years} {t("years")}, {result.dashaSandhi.groomBalance.months} {t("monthLabel")})
            </div>
          </div>
        </div>
        {result.dashaSandhi.conflicts && result.dashaSandhi.conflicts.length > 0 ? (
          <div className="mt-3 space-y-1.5 text-xs">
            {result.dashaSandhi.conflicts.map((c, idx) => (
              <div key={idx} className="rounded-lg border border-[#b91c1c]/30 bg-[#fee2e2]/60 px-3 py-1.5 font-mono text-[11px] text-[#7f1d1d]">
                {getPlanet(c.brideLord)} ({c.brideDate}) ↔ {getPlanet(c.groomLord)} ({c.groomDate})
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-3 text-xs font-medium text-[#14532d]">{t("noDashaConflicts")}</div>
        )}
        <div className="mt-3 rounded-xl border border-[#b8860b] bg-[#fef3c7]/70 px-4 py-2 text-xs font-bold text-[#451a03]">
          {t("dashaSandhiTitle")}: {getPoruthamStatus(result.dashaSandhi.statusKey)}
        </div>
      </ParchmentSection>

      {/* 7. Final Summary Card */}
      <ParchmentSection title={t("finalSummaryTitle")} className="print-break-avoid">
        <div className="overflow-x-auto rounded-xl border border-[#8c3b2b]/25 bg-[#fffaf0]/80">
          <table className="w-full border-collapse text-left text-xs">
            <tbody className="divide-y divide-[#8c3b2b]/15">
              {[
                [t("nakshatraPoruthamLabel"), `${result.totalScore} / ${result.maxScore} (${getPoruthamStatus(result.summary.nakshatraStatusKey)})`],
                [t("papasamyamTitle"), getPoruthamStatus(result.summary.papasamyamKey)],
                [t("dashaSandhiTitle"), getPoruthamStatus(result.summary.dashaSandhiKey)],
                [t("kujaComparisonTitle"), getPoruthamStatus(result.summary.kujaDoshaKey)],
              ].map(([k, v]) => (
                <tr key={k}>
                  <td className="px-3.5 py-2 font-semibold text-[#6e5233]">{k}</td>
                  <td className="px-3.5 py-2 text-right font-bold text-[#2a1810]">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div
          className={`mt-4 rounded-xl border-2 px-4 py-3 text-center text-sm font-bold ${
            statusBadge(result.summary.recommendationKey).cls
          }`}
        >
          {t("overallRecommendation")}: {getPoruthamStatus(result.summary.recommendationKey)}
        </div>
      </ParchmentSection>
    </article>
  );
};
