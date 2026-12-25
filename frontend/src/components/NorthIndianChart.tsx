import React from "react";
import { type SupportedLanguage, useI18n } from "../i18n/useI18n";
import type { NorthIndianCell } from "../types/astro";
import { formatPlanetAbbr } from "../utils/chartHelpers";

interface NorthIndianChartProps {
  cells: NorthIndianCell[];
  title: string;
  subtitle?: string;
  language: SupportedLanguage;
}

// Center coordinates for Houses 1..12 in a 360x360 North Indian diamond Kundli
const HOUSE_CENTERS: Record<number, { cx: number; cy: number; rashiX: number; rashiY: number }> = {
  1: { cx: 180, cy: 96, rashiX: 180, rashiY: 152 },
  2: { cx: 95, cy: 48, rashiX: 95, rashiY: 26 },
  3: { cx: 46, cy: 95, rashiX: 25, rashiY: 95 },
  4: { cx: 96, cy: 180, rashiX: 152, rashiY: 180 },
  5: { cx: 46, cy: 265, rashiX: 25, rashiY: 265 },
  6: { cx: 95, cy: 312, rashiX: 95, rashiY: 338 },
  7: { cx: 180, cy: 264, rashiX: 180, rashiY: 212 },
  8: { cx: 265, cy: 312, rashiX: 265, rashiY: 338 },
  9: { cx: 314, cy: 265, rashiX: 335, rashiY: 265 },
  10: { cx: 264, cy: 180, rashiX: 208, rashiY: 180 },
  11: { cx: 314, cy: 95, rashiX: 335, rashiY: 95 },
  12: { cx: 265, cy: 48, rashiX: 265, rashiY: 26 },
};

export const NorthIndianChart: React.FC<NorthIndianChartProps> = ({
  cells,
  title,
  subtitle,
  language,
}) => {
  const { getPlanet } = useI18n(language);
  const size = 360;
  const pad = 10;
  const max = size - pad;
  const mid = size / 2;
  const lagnaLabel = formatPlanetAbbr("Lagna", language, getPlanet);

  return (
    <div className="flex flex-col items-center">
      <div className="mb-2 text-center">
        <div className="text-xs font-semibold tracking-wider text-gold-bright">{title}</div>
        {subtitle && <div className="text-[11px] text-ivory-muted">{subtitle}</div>}
      </div>

      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="w-full max-w-[340px] select-none drop-shadow-[0_6px_20px_rgba(3,5,15,0.65)]"
        role="img"
        aria-label={title}
      >
        <defs>
          <linearGradient id="ni-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#121738" />
            <stop offset="100%" stopColor="#0b0e1f" />
          </linearGradient>
        </defs>

        {/* Outer square */}
        <rect
          x={pad}
          y={pad}
          width={max - pad}
          height={max - pad}
          rx={8}
          fill="url(#ni-bg)"
          stroke="#d4af37"
          strokeWidth={1.6}
        />

        {/* Diagonals */}
        <line x1={pad} y1={pad} x2={max} y2={max} stroke="#d4af37" strokeOpacity={0.55} strokeWidth={1} />
        <line x1={max} y1={pad} x2={pad} y2={max} stroke="#d4af37" strokeOpacity={0.55} strokeWidth={1} />

        {/* Inner Diamond */}
        <polygon
          points={`${mid},${pad} ${max},${mid} ${mid},${max} ${pad},${mid}`}
          fill="rgba(212,175,55,0.03)"
          stroke="#d4af37"
          strokeOpacity={0.75}
          strokeWidth={1.1}
        />

        {/* Center Bindu */}
        <circle cx={mid} cy={mid} r={3} fill="#d4af37" fillOpacity={0.6} />

        {/* 12 House Regions */}
        {cells.map((cell) => {
          const pos = HOUSE_CENTERS[cell.house];
          if (!pos) return null;

          const items = cell.isLagna
            ? [lagnaLabel, ...cell.planets.map((p) => formatPlanetAbbr(p, language, getPlanet))]
            : cell.planets.map((p) => formatPlanetAbbr(p, language, getPlanet));

          return (
            <g key={cell.house}>
              {/* Rashi number */}
              <text
                x={pos.rashiX}
                y={pos.rashiY}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#d4af37"
                fillOpacity={0.72}
                fontSize="9.5"
                fontWeight="600"
              >
                {cell.rashi}
              </text>

              {/* Planets in house */}
              {items.slice(0, 4).map((abbr, idx) => {
                const offsetY = (idx - (Math.min(items.length, 4) - 1) / 2) * 13;
                const isLg = cell.isLagna && idx === 0;
                return (
                  <text
                    key={`${cell.house}-${abbr}-${idx}`}
                    x={pos.cx}
                    y={pos.cy + offsetY}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={isLg ? "#e8c766" : "#f4efe6"}
                    fontSize="10.5"
                    fontWeight={isLg ? "700" : "600"}
                  >
                    {abbr}
                  </text>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
