import React, { useEffect, useId, useRef, useState } from "react";
import { type SupportedLanguage, useI18n } from "../i18n/useI18n";
import { searchCities } from "../services/wailsBridge";
import type { BirthInput, City, PoruthamInput } from "../types/astro";
import { CosmicDatePicker } from "./ui/CosmicDatePicker";
import { CosmicTimePicker } from "./ui/CosmicTimePicker";

interface PoruthamFormProps {
  language: SupportedLanguage;
  onSubmit: (input: PoruthamInput) => Promise<void> | void;
  isLoading?: boolean;
}

interface PersonDraft {
  name: string;
  placeQuery: string;
  selectedCity: City | null;
  customMode: boolean;
  customLat: string;
  customLon: string;
  date: string;
  time: string;
}

const DEFAULT_CITY: City = {
  name: "Thiruvananthapuram",
  state: "Kerala",
  country: "India",
  lat: 8.5241,
  lon: 76.9366,
  timezone: "Asia/Kolkata",
};

const PersonColumn: React.FC<{
  title: string;
  sex: "Female" | "Male";
  draft: PersonDraft;
  onChange: (next: PersonDraft) => void;
  language: SupportedLanguage;
}> = ({ title, draft, onChange, language }) => {
  const { t } = useI18n(language);
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [suggestions, setSuggestions] = useState<City[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const res = await searchCities(draft.placeQuery, 6);
        if (!cancelled) setSuggestions(res);
      } catch {
        if (!cancelled) setSuggestions([]);
      }
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [draft.placeQuery]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const trimmed = draft.placeQuery.trim();
  const hasExact = suggestions.some((c) => c.name.toLowerCase() === trimmed.toLowerCase());
  const showCustomOpt = trimmed.length > 0 && !hasExact;
  const showCustomCoords = draft.customMode || (!draft.selectedCity && trimmed.length > 0);

  return (
    <div className="space-y-4 rounded-xl border border-glass-border-subtle bg-indigo-void/45 p-4 sm:p-5">
      <h3 className="border-b border-gold-antique/25 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-gold-bright">
        ✦ {title}
      </h3>

      <div>
        <label className="mb-1 block text-xs font-medium text-ivory-muted">{t("name")}</label>
        <input
          type="text"
          required
          value={draft.name}
          onChange={(e) => onChange({ ...draft, name: e.target.value })}
          placeholder={t("namePlaceholder")}
          className="w-full rounded-xl border border-glass-border-subtle bg-indigo-void/70 px-3.5 py-2 text-sm text-parchment placeholder:text-slate-astral focus:border-gold-antique focus:outline-none"
        />
      </div>

      <div ref={containerRef} className="relative">
        <label className="mb-1 block text-xs font-medium text-ivory-muted">{t("birthPlace")}</label>
        <input
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          value={draft.placeQuery}
          onFocus={() => setIsOpen(true)}
          onChange={(e) =>
            onChange({
              ...draft,
              placeQuery: e.target.value,
              selectedCity: null,
              customMode: false,
            })
          }
          placeholder={t("placePlaceholder")}
          className="w-full rounded-xl border border-glass-border-subtle bg-indigo-void/70 px-3.5 py-2 text-sm text-parchment placeholder:text-slate-astral focus:border-gold-antique focus:outline-none"
        />
        {isOpen && (suggestions.length > 0 || showCustomOpt) && (
          <ul
            id={listboxId}
            role="listbox"
            className="absolute z-30 mt-1 max-h-52 w-full overflow-auto rounded-xl border border-gold-antique/35 bg-indigo-deep/95 p-1 shadow-2xl backdrop-blur-xl"
          >
            {suggestions.map((c) => (
              <li
                key={`${c.name}-${c.lat}-${c.lon}`}
                role="option"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange({
                    ...draft,
                    selectedCity: c,
                    customMode: false,
                    placeQuery: c.state && c.state !== c.name ? `${c.name}, ${c.state}` : c.name,
                  });
                  setIsOpen(false);
                }}
                className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-xs text-parchment hover:bg-gold-antique/20"
              >
                <span>{c.name}</span>
                <span className="font-mono text-[10px] text-gold-dim">{c.timezone}</span>
              </li>
            ))}
            {showCustomOpt && (
              <li
                role="option"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange({ ...draft, selectedCity: null, customMode: true });
                  setIsOpen(false);
                }}
                className="cursor-pointer rounded-lg border-t border-glass-border-subtle px-3 py-2 text-xs text-gold-bright hover:bg-indigo-surface/80"
              >
                ✦ {t("useCustomPlace")} <strong>{trimmed}</strong>
              </li>
            )}
          </ul>
        )}

        {showCustomCoords && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            <input
              type="number"
              step="any"
              value={draft.customLat}
              onChange={(e) => onChange({ ...draft, customLat: e.target.value })}
              placeholder={`${t("latitude")} (${DEFAULT_CITY.lat.toFixed(2)})`}
              className="w-full rounded-lg border border-glass-border-subtle bg-indigo-void/65 px-2.5 py-1.5 font-mono text-xs text-parchment"
            />
            <input
              type="number"
              step="any"
              value={draft.customLon}
              onChange={(e) => onChange({ ...draft, customLon: e.target.value })}
              placeholder={`${t("longitude")} (${DEFAULT_CITY.lon.toFixed(2)})`}
              className="w-full rounded-lg border border-glass-border-subtle bg-indigo-void/65 px-2.5 py-1.5 font-mono text-xs text-parchment"
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-ivory-muted">{t("birthDate")}</label>
          <CosmicDatePicker
            value={draft.date}
            onChange={(date) => onChange({ ...draft, date })}
            ariaLabel={t("birthDate")}
            language={language}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ivory-muted">{t("birthTime")}</label>
          <CosmicTimePicker
            value={draft.time}
            onChange={(time) => onChange({ ...draft, time })}
            ariaLabel={t("birthTime")}
            language={language}
          />
        </div>
      </div>
    </div>
  );
};

export const PoruthamForm: React.FC<PoruthamFormProps> = ({ language, onSubmit, isLoading = false }) => {
  const { t } = useI18n(language);
  const [bride, setBride] = useState<PersonDraft>({
    name: "",
    placeQuery: "Thiruvananthapuram",
    selectedCity: DEFAULT_CITY,
    customMode: false,
    customLat: "",
    customLon: "",
    date: "1996-08-18",
    time: "07:15",
  });
  const [groom, setGroom] = useState<PersonDraft>({
    name: "",
    placeQuery: "Thiruvananthapuram",
    selectedCity: DEFAULT_CITY,
    customMode: false,
    customLat: "",
    customLon: "",
    date: "1994-05-15",
    time: "06:30",
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const buildBirthInput = (d: PersonDraft, sex: "Female" | "Male"): BirthInput => {
    const lat = d.customLat.trim() ? Number(d.customLat) : DEFAULT_CITY.lat;
    const lon = d.customLon.trim() ? Number(d.customLon) : DEFAULT_CITY.lon;
    return {
      name: d.name.trim(),
      sex,
      place: d.selectedCity ? d.selectedCity.name : d.placeQuery.trim(),
      date: d.date,
      time: d.time,
      language,
      latitude: d.selectedCity ? d.selectedCity.lat : Number.isFinite(lat) ? lat : DEFAULT_CITY.lat,
      longitude: d.selectedCity ? d.selectedCity.lon : Number.isFinite(lon) ? lon : DEFAULT_CITY.lon,
      timezone: d.selectedCity ? d.selectedCity.timezone : DEFAULT_CITY.timezone,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!bride.name.trim() || !groom.name.trim()) {
      setErrorMsg(`${t("name")} ${t("requiredField")}`);
      return;
    }
    try {
      await onSubmit({
        bride: buildBirthInput(bride, "Female"),
        groom: buildBirthInput(groom, "Male"),
        language,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t("generateFailed"));
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      data-lang={language}
      className="glass-card-elevated animate-fade-up rounded-2xl p-6 sm:p-8 text-parchment"
    >
      <div className="mb-5 border-b border-glass-border-subtle pb-3 text-center">
        <h2 className="font-display text-lg font-bold tracking-wide text-gold-bright">{t("poruthamTitle")}</h2>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <PersonColumn title={t("brideDetails")} sex="Female" draft={bride} onChange={setBride} language={language} />
        <PersonColumn title={t("groomDetails")} sex="Male" draft={groom} onChange={setGroom} language={language} />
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
            <span>✦ {t("checkPorutham")}</span>
          )}
        </button>
      </div>
    </form>
  );
};
