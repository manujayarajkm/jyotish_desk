import React, { useEffect, useMemo, useRef, useState } from "react";
import { type SupportedLanguage, useI18n } from "../../i18n/useI18n";

interface CosmicTimePickerProps {
  id?: string;
  value: string; // HH:MM (24h)
  onChange: (value: string) => void;
  ariaLabel?: string;
  language?: SupportedLanguage;
}

function parse24h(hhmm: string): { hour12: number; minute: number; period: "AM" | "PM" } {
  const [hStr, mStr] = hhmm.split(":");
  const h24 = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h24) || Number.isNaN(m)) {
    return { hour12: 6, minute: 30, period: "AM" };
  }
  const period: "AM" | "PM" = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return {
    hour12: h12,
    minute: Math.min(59, Math.max(0, m)),
    period,
  };
}

function to24h(hour12: number, minute: number, period: "AM" | "PM"): string {
  let h24 = hour12 % 12;
  if (period === "PM") h24 += 12;
  return `${String(h24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export const CosmicTimePicker: React.FC<CosmicTimePickerProps> = ({
  id,
  value,
  onChange,
  ariaLabel,
  language = "en",
}) => {
  const { t } = useI18n(language);
  const resolvedAriaLabel = ariaLabel ?? t("birthTime");
  const parsed = useMemo(() => parse24h(value), [value]);
  const [isOpen, setIsOpen] = useState(false);
  const [draftHour12, setDraftHour12] = useState(parsed.hour12);
  const [draftMinute, setDraftMinute] = useState(parsed.minute);
  const [draftPeriod, setDraftPeriod] = useState<"AM" | "PM">(parsed.period);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setDraftHour12(parsed.hour12);
      setDraftMinute(parsed.minute);
      setDraftPeriod(parsed.period);
    }
  }, [isOpen, parsed.hour12, parsed.minute, parsed.period]);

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

  const handleConfirm = () => {
    onChange(to24h(draftHour12, draftMinute, draftPeriod));
    setIsOpen(false);
  };

  const hours = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const minutes = Array.from({ length: 60 }, (_, i) => i);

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
          {String(parsed.hour12).padStart(2, "0")}:{String(parsed.minute).padStart(2, "0")}{" "}
          <span className="text-gold-bright">{parsed.period === "AM" ? t("amLabel") : t("pmLabel")}</span>
        </span>
        <svg viewBox="0 0 20 20" className="h-4 w-4 text-gold-antique" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="10" cy="10" r="7" />
          <path d="M10 6v4l3 2" />
        </svg>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label={resolvedAriaLabel}
          className="absolute left-0 z-40 mt-2 w-64 rounded-2xl border border-gold-antique/40 bg-indigo-deep/95 p-3.5 shadow-[0_20px_50px_rgba(3,5,15,0.92)] backdrop-blur-xl animate-fade-up"
        >
          {/* AM / PM Pill Toggle */}
          <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-xl border border-gold-antique/25 bg-indigo-void/80 p-1">
            {(["AM", "PM"] as const).map((p) => {
              const active = draftPeriod === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setDraftPeriod(p)}
                  className={`rounded-lg py-1 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-gold-antique text-indigo-void shadow-[0_0_10px_rgba(212,175,55,0.4)]"
                      : "text-ivory-muted hover:text-parchment"
                  }`}
                >
                  {p === "AM" ? t("amLabel") : t("pmLabel")}
                </button>
              );
            })}
          </div>

          {/* Scrollable Hour & Minute Columns */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="mb-1 text-center text-[10px] font-semibold uppercase tracking-wider text-gold-antique/80">
                {t("hourLabel")}
              </div>
              <div className="max-h-44 space-y-0.5 overflow-y-auto pr-1">
                {hours.map((h) => {
                  const active = draftHour12 === h;
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setDraftHour12(h)}
                      className={`w-full rounded-lg py-1 font-mono text-xs transition cursor-pointer ${
                        active
                          ? "bg-gold-antique font-bold text-indigo-void"
                          : "text-parchment/90 hover:bg-gold-antique/20 hover:text-gold-bright"
                      }`}
                    >
                      {String(h).padStart(2, "0")}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-1 text-center text-[10px] font-semibold uppercase tracking-wider text-gold-antique/80">
                {t("minuteLabel")}
              </div>
              <div className="max-h-44 space-y-0.5 overflow-y-auto pr-1">
                {minutes.map((m) => {
                  const active = draftMinute === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDraftMinute(m)}
                      className={`w-full rounded-lg py-1 font-mono text-xs transition cursor-pointer ${
                        active
                          ? "bg-gold-antique font-bold text-indigo-void"
                          : "text-parchment/90 hover:bg-gold-antique/20 hover:text-gold-bright"
                      }`}
                    >
                      {String(m).padStart(2, "0")}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action Footer: Cancel & OK */}
          <div className="mt-3 flex items-center justify-end gap-2 border-t border-glass-border-subtle pt-2.5">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-lg border border-glass-border-subtle px-3 py-1.5 text-xs font-medium text-ivory-muted transition hover:border-gold-antique/40 hover:text-parchment cursor-pointer"
            >
              {t("cancel")}
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="rounded-lg bg-gradient-to-r from-[#c89f2d] via-[#d4af37] to-[#e8c766] px-4 py-1.5 text-xs font-semibold text-indigo-void shadow-[0_2px_12px_rgba(212,175,55,0.35)] transition hover:brightness-110 cursor-pointer"
            >
              {t("ok")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
