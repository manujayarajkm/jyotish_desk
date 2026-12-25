import React, { useId } from "react";
import { type SupportedLanguage, useI18n } from "../i18n/useI18n";
import type { SouthIndianCell } from "../types/astro";
import { formatKeralaPlanetGlyph, getShortRashi } from "../utils/chartHelpers";

interface SouthIndianChartProps {
  cells: SouthIndianCell[];
  title: string;
  subtitle?: string;
  language: SupportedLanguage;
  variant?: "parchment" | "dark";
  compact?: boolean;
}

// 4x4 grid coordinates (col, row) for Rashi 1..12 in South Indian clockwise layout
const RASHI_GRID_POS: Record<number, { col: number; row: number }> = {
  12: { col: 0, row: 0 },
  1: { col: 1, row: 0 },
  2: { col: 2, row: 0 },
  3: { col: 3, row: 0 },
  4: { col: 3, row: 1 },
  5: { col: 3, row: 2 },
  6: { col: 3, row: 3 },
  7: { col: 2, row: 3 },
  8: { col: 1, row: 3 },
  9: { col: 0, row: 3 },
  10: { col: 0, row: 2 },
  11: { col: 0, row: 1 },
};

export const SouthIndianChart: React.FC<SouthIndianChartProps> = ({
  cells,
  title,
  subtitle,
  language,
  variant = "parchment",
  compact = false,
}) => {
  const { getPlanet, getRashi } = useI18n(language);
  const uid = useId().replace(/:/g, "");
  const size = 360;
  const pad = 10;
  const cellSize = (size - pad * 2) / 4;
  const isParchment = variant === "parchment";

  const borderOuter = isParchment ? "#7c1d1d" : "#d4af37";
  const borderInner = isParchment ? "#b8860b" : "#d4af37";
  const cellStroke = isParchment ? "#8c3b2b" : "#d4af37";
  const titleFill = isParchment ? "#6b1414" : "#e8c766";
  const subFill = isParchment ? "#6e5233" : "#b8b3c8";
  const signNumFill = isParchment ? "#8a6840" : "#7c82a3";
  const lagnaFill = isParchment ? "#8b1a1a" : "#e8c766";
  const planetFill = isParchment ? "#2a1810" : "#f4efe6";
  const lagnaCellBg = isParchment ? "rgba(184, 134, 11, 0.14)" : "rgba(212, 175, 55, 0.08)";

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className={`w-full select-none ${compact ? "max-w-[260px]" : "max-w-[340px]"} drop-shadow-[0_6px_18px_rgba(20,12,4,0.28)]`}
        role="img"
        aria-label={title}
      >
        <defs>
          <linearGradient id={`si-bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
            {isParchment ? (
              <>
                <stop offset="0%" stopColor="#fbf4e2" />
                <stop offset="50%" stopColor="#f5e9cb" />
                <stop offset="100%" stopColor="#ebd8b0" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#121738" />
                <stop offset="100%" stopColor="#0b0e1f" />
              </>
            )}
          </linearGradient>
          <radialGradient id={`si-vignette-${uid}`} cx="50%" cy="50%" r="65%">
            <stop offset="70%" stopColor="transparent" />
            <stop offset="100%" stopColor={isParchment ? "rgba(139, 90, 43, 0.12)" : "rgba(0,0,0,0.25)"} />
          </radialGradient>
        </defs>

        {/* Outer parchment / dark frame with maroon-gold double border */}
        <rect
          x={pad}
          y={pad}
          width={size - pad * 2}
          height={size - pad * 2}
          rx={6}
          fill={`url(#si-bg-${uid})`}
          stroke={borderOuter}
          strokeWidth={2.2}
        />
        <rect
          x={pad}
          y={pad}
          width={size - pad * 2}
          height={size - pad * 2}
          rx={6}
          fill={`url(#si-vignette-${uid})`}
        />
        <rect
          x={pad + 3.5}
          y={pad + 3.5}
          width={size - (pad + 3.5) * 2}
          height={size - (pad + 3.5) * 2}
          rx={4}
          fill="none"
          stroke={borderInner}
          strokeOpacity={isParchment ? 0.78 : 0.35}
          strokeWidth={1.1}
        />

        {/* Center 2x2 Temple / Mandala Watermark Box */}
        <rect
          x={pad + cellSize}
          y={pad + cellSize}
          width={cellSize * 2}
          height={cellSize * 2}
          fill={isParchment ? "rgba(255, 250, 238, 0.52)" : "rgba(11, 14, 31, 0.55)"}
          stroke={cellStroke}
          strokeOpacity={0.55}
          strokeWidth={1.1}
        />
        {/* Subtle Lotus / Mandala Center Watermark */}
        <g opacity={isParchment ? 0.12 : 0.14} stroke={borderOuter} fill="none">
          <circle cx={size / 2} cy={size / 2} r={54} strokeWidth={1} strokeDasharray="3 3" />
          <circle cx={size / 2} cy={size / 2} r={38} strokeWidth={0.9} />
          <polygon points={`${size / 2},${size / 2 - 46} ${size / 2 + 40},${size / 2 + 24} ${size / 2 - 40},${size / 2 + 24}`} strokeWidth={0.8} />
          <polygon points={`${size / 2},${size / 2 + 46} ${size / 2 - 40},${size / 2 - 24} ${size / 2 + 40},${size / 2 - 24}`} strokeWidth={0.8} />
        </g>

        <text
          x={size / 2}
          y={size / 2 - (subtitle ? 7 : 0)}
          textAnchor="middle"
          dominantBaseline="central"
          fill={titleFill}
          fontSize="13.5"
          fontWeight="700"
          letterSpacing="0.05em"
        >
          {title}
        </text>
        {subtitle && (
          <text
            x={size / 2}
            y={size / 2 + 13}
            textAnchor="middle"
            dominantBaseline="central"
            fill={subFill}
            fontSize="9.5"
            fontWeight="500"
          >
            {subtitle}
          </text>
        )}

        {/* 12 Rashi Cells */}
        {cells.map((cell) => {
          const pos = RASHI_GRID_POS[cell.rashi];
          if (!pos) return null;
          const x = pad + pos.col * cellSize;
          const y = pad + pos.row * cellSize;
          const shortSign = getShortRashi(cell.rashi, language, getRashi);
          const lagnaLabel = formatKeralaPlanetGlyph("Lagna", language, getPlanet);

          return (
            <g key={cell.rashi}>
              <rect
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                fill={cell.isLagna ? lagnaCellBg : "transparent"}
                stroke={cellStroke}
                strokeOpacity={0.52}
                strokeWidth={0.95}
              />

              {/* Lagna double diagonal corner motif */}
              {cell.isLagna && (
                <>
                  <line x1={x} y1={y + 18} x2={x + 18} y2={y} stroke={lagnaFill} strokeWidth={1.4} />
                  <line x1={x} y1={y + 24} x2={x + 24} y2={y} stroke={borderInner} strokeOpacity={0.75} strokeWidth={0.9} />
                </>
              )}

              {/* Sign number (1-12) + short sign */}
              <text
                x={x + cellSize - 5}
                y={y + 12}
                textAnchor="end"
                fill={signNumFill}
                fontSize="8.5"
                fontWeight="600"
              >
                {cell.rashi}·{shortSign}
              </text>

              {/* Lagna marker */}
              {cell.isLagna && (
                <text
                  x={x + 7}
                  y={y + 22}
                  fill={lagnaFill}
                  fontSize="11"
                  fontWeight="800"
                >
                  {lagnaLabel}
                </text>
              )}

              {/* Localized short planet glyphs */}
              <g>
                {cell.planets.slice(0, 6).map((p, idx) => {
                  const colOffset = idx % 2 === 0 ? 11 : cellSize / 2 + 3;
                  const rowOffset = (cell.isLagna ? 38 : 27) + Math.floor(idx / 2) * 16;
                  return (
                    <text
                      key={`${cell.rashi}-${p}-${idx}`}
                      x={x + colOffset}
                      y={y + rowOffset}
                      fill={planetFill}
                      fontSize="11.5"
                      fontWeight="700"
                    >
                      {formatKeralaPlanetGlyph(p, language, getPlanet)}
                    </text>
                  );
                })}
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
