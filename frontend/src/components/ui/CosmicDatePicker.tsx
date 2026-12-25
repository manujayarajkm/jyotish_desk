import React, { useEffect, useMemo, useRef, useState } from "react";
import { type SupportedLanguage, useI18n } from "../../i18n/useI18n";

interface CosmicDatePickerProps {
  id?: string;
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  ariaLabel?: string;
  language?: SupportedLanguage;
}

const MIN_YEAR = 1900;
const MAX_YEAR = 2050;

function parseYMD(ymd: string): { year: number; month: number; day: number } {
  const parts = ymd.split("-").map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    return {
      year: Math.min(MAX_YEAR, Math.max(MIN_YEAR, parts[0])),
      month: Math.min(12, Math.max(1, parts[1])),
      day: Math.min(31, Math.max(1, parts[2])),
    };
  }
  return { year: 1995, month: 5, day: 15 };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export const CosmicDatePicker: React.FC<CosmicDatePickerProps> = ({
  id,
  value,
  onChange,
  ariaLabel,
  language = "en",
}) => {
  const { t, calendar } = useI18n(language);
  const resolvedAriaLabel = ariaLabel ?? t("birthDate");
  const months = calendar.months;
  const weekdays = calendar.weekdaysShort;
  const parsed = useMemo(() => parseYMD(value), [value]);
  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(parsed.year);
  const [viewMonth, setViewMonth] = useState(parsed.month);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setViewYear(parsed.year);
    setViewMonth(parsed.month);
  }, [parsed.year, parsed.month]);

  useEffect(() => {
    if (!isOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const years = useMemo(() => {
    const arr: number[] = [];
    for (let y = MAX_YEAR; y >= MIN_YEAR; y--) arr.push(y);
    return arr;
  }, []);

  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
  const firstDayOffset = new Date(viewYear, viewMonth - 1, 1).getDay();

  const handleSelectDay = (day: number) => {
    onChange(`${viewYear}-${pad2(viewMonth)}-${pad2(day)}`);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative" dir="ltr">
      <button
        id={id}
        type="button"
        aria-label={resolvedAriaLabel}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-xl border border-glass-border-subtle bg-indigo-void/70 px-4 py-2.5 text-left text-sm text-parchment transition hover:border-gold-antique/50 focus:border-gold-antique focus:outline-none focus:ring-1 focus:ring-gold-antique/60 cursor-pointer"
      >
        <span className="font-mono tracking-wide">
          {pad2(parsed.day)} {months[parsed.month - 1]} {parsed.year}
        </span>
        <svg viewBox="0 0 20 20" className="h-4 w-4 text-gold-antique" fill="none" stroke="currentColor" strokeWidth="1.6">
          <rect x="3" y="4" width="14" height="13" rx="2" />
          <path d="M3 8h14M7 2v3M13 2v3" />
        </svg>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label={resolvedAriaLabel}
          className="absolute left-0 z-40 mt-2 w-72 rounded-2xl border border-gold-antique/40 bg-indigo-deep/95 p-3.5 shadow-[0_20px_50px_rgba(3,5,15,0.92)] backdrop-blur-xl animate-fade-up"
        >
          {/* Month & Year Selectors */}
          <div className="mb-3 flex items-center gap-2">
            <select
              aria-label={t("monthLabel")}
              value={viewMonth}
              onChange={(e) => setViewMonth(Number(e.target.value))}
              className="flex-1 rounded-lg border border-gold-antique/30 bg-indigo-void/90 px-2.5 py-1.5 text-xs font-medium text-parchment focus:border-gold-antique focus:outline-none cursor-pointer"
            >
              {months.map((m, idx) => (
                <option key={m} value={idx + 1} className="bg-indigo-void text-parchment">
                  {m}
                </option>
              ))}
            </select>

            <select
              aria-label={t("yearLabel")}
              value={viewYear}
              onChange={(e) => setViewYear(Number(e.target.value))}
              className="w-24 rounded-lg border border-gold-antique/30 bg-indigo-void/90 px-2.5 py-1.5 font-mono text-xs font-medium text-gold-bright focus:border-gold-antique focus:outline-none cursor-pointer"
            >
              {years.map((y) => (
                <option key={y} value={y} className="bg-indigo-void text-parchment">
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* Weekday Headers */}
          <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-semibold uppercase tracking-wider text-gold-antique/80">
            {weekdays.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {Array.from({ length: firstDayOffset }, (_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const isSelected =
                day === parsed.day && viewMonth === parsed.month && viewYear === parsed.year;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleSelectDay(day)}
                  className={`flex h-8 w-8 items-center justify-center rounded-full font-mono text-xs transition cursor-pointer ${
                    isSelected
                      ? "bg-gold-antique font-bold text-indigo-void shadow-[0_0_12px_rgba(212,175,55,0.55)]"
                      : "text-parchment/90 hover:bg-gold-antique/20 hover:text-gold-bright"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
