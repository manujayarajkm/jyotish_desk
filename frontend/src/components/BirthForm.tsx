import React, { useEffect, useId, useRef, useState } from "react";
import { LANGUAGE_OPTIONS, type SupportedLanguage, useI18n } from "../i18n/useI18n";
import { searchCities } from "../services/wailsBridge";
import type { BirthInput, City } from "../types/astro";
import { CosmicDatePicker } from "./ui/CosmicDatePicker";
import { CosmicTimePicker } from "./ui/CosmicTimePicker";

interface BirthFormProps {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onSubmit: (input: BirthInput) => Promise<void> | void;
  isLoading?: boolean;
  initialValues?: Partial<BirthInput>;
}

const PILL_LABELS: Record<SupportedLanguage, string> = {
  en: "EN",
  ml: "മലയാളം",
  ta: "தமிழ்",
  kn: "ಕನ್ನಡ",
  hi: "हिन्दी",
  te: "తెలుగు",
};

export const BirthForm: React.FC<BirthFormProps> = ({
  language,
  onLanguageChange,
  onSubmit,
  isLoading = false,
  initialValues,
}) => {
  const { t } = useI18n(language);
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState(initialValues?.name ?? "");
  const [sex, setSex] = useState<"Male" | "Female" | "Other">(initialValues?.sex ?? "Male");
  const [placeQuery, setPlaceQuery] = useState(initialValues?.place ?? "Thiruvananthapuram");
  const [selectedCity, setSelectedCity] = useState<City | null>({
    name: "Thiruvananthapuram",
    state: "Kerala",
    country: "India",
    lat: 8.5241,
    lon: 76.9366,
    timezone: "Asia/Kolkata",
  });
  const [customMode, setCustomMode] = useState(false);
  const [customLat, setCustomLat] = useState("");
  const [customLon, setCustomLon] = useState("");
  const [fallbackCoords, setFallbackCoords] = useState<{ lat: number; lon: number; timezone: string }>({
    lat: 20.5937,
    lon: 78.9629,
    timezone: "Asia/Kolkata",
  });
  const [date, setDate] = useState(initialValues?.date ?? "1995-05-15");
  const [time, setTime] = useState(initialValues?.time ?? "06:30");

  const [suggestions, setSuggestions] = useState<City[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const results = await searchCities(placeQuery, 8);
        if (!cancelled) {
          setSuggestions(results);
          setActiveIndex(results.length > 0 ? 0 : -1);
        }
      } catch {
        if (!cancelled) {
          setSuggestions([]);
        }
      }
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [placeQuery]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSelectCity = (city: City) => {
    setSelectedCity(city);
    setCustomMode(false);
    setFallbackCoords({ lat: city.lat, lon: city.lon, timezone: city.timezone });
    setPlaceQuery(city.state && city.state !== city.name ? `${city.name}, ${city.state}` : city.name);
    setIsOpen(false);
  };

  const handleSelectCustomPlace = () => {
    setSelectedCity(null);
    setCustomMode(true);
    setIsOpen(false);
  };

  const trimmedPlace = placeQuery.trim();
  const hasExactCityMatch = suggestions.some(
    (c) => c.name.toLowerCase() === trimmedPlace.toLowerCase()
  );
  const showCustomOption = trimmedPlace.length > 0 && !hasExactCityMatch;
  const showCustomCoords = customMode || (!selectedCity && trimmedPlace.length > 0);

  const handleCityKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setIsOpen(true);
      return;
    }
    if (!isOpen) return;

    const totalItems = suggestions.length + (showCustomOption ? 1 : 0);
    if (totalItems === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % totalItems);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + totalItems) % totalItems);
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      if (activeIndex < suggestions.length) {
        handleSelectCity(suggestions[activeIndex]);
      } else if (showCustomOption) {
        handleSelectCustomPlace();
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg(`${t("name")} ${t("requiredField")}`);
      return;
    }
    if (!trimmedPlace) {
      setErrorMsg(`${t("birthPlace")} ${t("requiredField")}`);
      return;
    }

    const parsedLat = customLat.trim() !== "" ? Number(customLat) : NaN;
    const parsedLon = customLon.trim() !== "" ? Number(customLon) : NaN;
    const latValue = Number.isFinite(parsedLat) ? parsedLat : fallbackCoords.lat;
    const lonValue = Number.isFinite(parsedLon) ? parsedLon : fallbackCoords.lon;

    const payload: BirthInput = {
      name: name.trim(),
      sex,
      place: selectedCity ? selectedCity.name : trimmedPlace,
      date,
      time,
      language,
      ...(selectedCity
        ? {
            latitude: selectedCity.lat,
            longitude: selectedCity.lon,
            timezone: selectedCity.timezone,
          }
        : {
            latitude: latValue,
            longitude: lonValue,
            timezone: fallbackCoords.timezone,
          }),
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t("generateFailed"));
    }
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      data-lang={language}
      className="glass-card-elevated animate-fade-up relative rounded-2xl p-6 sm:p-8 text-parchment"
    >
      {/* Language Selector Pill Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-glass-border-subtle pb-4">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-antique">
          {t("language")}
        </span>
        <div role="radiogroup" aria-label={t("language")} className="flex flex-wrap gap-1.5">
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = opt.code === language;
            return (
              <button
                key={opt.code}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onLanguageChange(opt.code)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-gold-antique text-indigo-void shadow-[0_0_16px_rgba(212,175,55,0.4)] font-semibold"
                    : "bg-indigo-deep/70 text-ivory-muted border border-glass-border-subtle hover:border-gold-antique/50 hover:text-parchment"
                }`}
              >
                {PILL_LABELS[opt.code]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Full Name */}
        <div className="sm:col-span-2">
          <label htmlFor="jd-name" className="mb-1.5 block text-xs font-medium tracking-wide text-ivory-muted">
            {t("name")}
          </label>
          <input
            id="jd-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("namePlaceholder")}
            className="w-full rounded-xl border border-glass-border-subtle bg-indigo-void/70 px-4 py-2.5 text-sm text-parchment placeholder:text-slate-astral focus:border-gold-antique focus:outline-none focus:ring-1 focus:ring-gold-antique/60"
          />
        </div>

        {/* Sex Selector */}
        <div>
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-ivory-muted">
            {t("sex")}
          </span>
          <div role="radiogroup" aria-label={t("sex")} className="grid grid-cols-3 gap-2">
            {(
              [
                { value: "Male", label: t("male") },
                { value: "Female", label: t("female") },
                { value: "Other", label: t("other") },
              ] as const
            ).map((opt) => {
              const active = sex === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSex(opt.value)}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium transition cursor-pointer ${
                    active
                      ? "border-gold-antique bg-gold-antique/15 text-gold-bright"
                      : "border-glass-border-subtle bg-indigo-void/60 text-ivory-muted hover:border-gold-antique/40"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Offline Birth Place Autocomplete */}
        <div ref={containerRef} className="relative">
          <label htmlFor="jd-place" className="mb-1.5 block text-xs font-medium tracking-wide text-ivory-muted">
            {t("birthPlace")}
          </label>
          <input
            id="jd-place"
            type="text"
            role="combobox"
            aria-expanded={isOpen}
            aria-controls={listboxId}
            aria-autocomplete="list"
            value={placeQuery}
            onFocus={() => setIsOpen(true)}
            onChange={(e) => {
              setPlaceQuery(e.target.value);
              setSelectedCity(null);
              setCustomMode(false);
              setIsOpen(true);
            }}
            onKeyDown={handleCityKeyDown}
            placeholder={t("placePlaceholder")}
            className="w-full rounded-xl border border-glass-border-subtle bg-indigo-void/70 px-4 py-2.5 text-sm text-parchment placeholder:text-slate-astral focus:border-gold-antique focus:outline-none focus:ring-1 focus:ring-gold-antique/60"
          />

          {isOpen && (suggestions.length > 0 || showCustomOption) && (
            <ul
              id={listboxId}
              role="listbox"
              className="absolute z-30 mt-1.5 max-h-60 w-full overflow-auto rounded-xl border border-gold-antique/35 bg-indigo-deep/95 p-1 shadow-2xl backdrop-blur-xl"
            >
              {suggestions.map((city, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li
                    key={`${city.name}-${city.lat}-${city.lon}`}
                    role="option"
                    aria-selected={isActive}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectCity(city);
                    }}
                    className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs transition ${
                      isActive ? "bg-gold-antique/20 text-gold-bright" : "text-parchment hover:bg-indigo-surface/80"
                    }`}
                  >
                    <div>
                      <div className="font-medium">{city.name}</div>
                      <div className="text-[11px] text-slate-astral">
                        {[city.state, city.country].filter(Boolean).join(", ")}
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-gold-dim">{city.timezone}</span>
                  </li>
                );
              })}

              {showCustomOption && (
                <li
                  role="option"
                  aria-selected={activeIndex === suggestions.length}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelectCustomPlace();
                  }}
                  className={`mt-0.5 flex cursor-pointer items-center justify-between rounded-lg border-t border-glass-border-subtle px-3 py-2 text-xs transition ${
                    activeIndex === suggestions.length
                      ? "bg-gold-antique/20 text-gold-bright"
                      : "text-gold-bright/90 hover:bg-indigo-surface/80"
                  }`}
                >
                  <span>
                    ✦ {t("useCustomPlace")} <strong className="text-parchment">{trimmedPlace}</strong>
                  </span>
                </li>
              )}
            </ul>
          )}

          {showCustomCoords && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <input
                type="number"
                step="any"
                min="-90"
                max="90"
                value={customLat}
                onChange={(e) => setCustomLat(e.target.value)}
                placeholder={`${t("latitude")} (${fallbackCoords.lat.toFixed(2)})`}
                aria-label={t("latitude")}
                className="w-full rounded-lg border border-glass-border-subtle bg-indigo-void/65 px-3 py-1.5 font-mono text-xs text-parchment placeholder:text-slate-astral focus:border-gold-antique focus:outline-none"
              />
              <input
                type="number"
                step="any"
                min="-180"
                max="180"
                value={customLon}
                onChange={(e) => setCustomLon(e.target.value)}
                placeholder={`${t("longitude")} (${fallbackCoords.lon.toFixed(2)})`}
                aria-label={t("longitude")}
                className="w-full rounded-lg border border-glass-border-subtle bg-indigo-void/65 px-3 py-1.5 font-mono text-xs text-parchment placeholder:text-slate-astral focus:border-gold-antique focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Birth Date */}
        <div>
          <label htmlFor="jd-date" className="mb-1.5 block text-xs font-medium tracking-wide text-ivory-muted">
            {t("birthDate")}
          </label>
          <CosmicDatePicker
            id="jd-date"
            value={date}
            onChange={setDate}
            ariaLabel={t("birthDate")}
            language={language}
          />
        </div>

        {/* Birth Time */}
        <div>
          <label htmlFor="jd-time" className="mb-1.5 block text-xs font-medium tracking-wide text-ivory-muted">
            {t("birthTime")}
          </label>
          <CosmicTimePicker
            id="jd-time"
            value={time}
            onChange={setTime}
            ariaLabel={t("birthTime")}
            language={language}
          />
        </div>
      </div>

      {errorMsg && (
        <div role="alert" className="mt-4 rounded-xl border border-malefic/40 bg-malefic/10 px-4 py-2.5 text-xs text-malefic">
          {errorMsg}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#c89f2d] via-[#d4af37] to-[#e8c766] px-6 py-3 text-sm font-semibold text-indigo-void shadow-[0_6px_24px_-4px_rgba(212,175,55,0.45)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
        >
          {isLoading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-void border-t-transparent" />
              <span>{t("calculatingShort")}</span>
            </>
          ) : (
            <span>✦ {t("generate")}</span>
          )}
        </button>
      </div>
    </form>
  );
};
