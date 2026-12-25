import { useState } from "react";
import { BirthForm } from "./components/BirthForm";
import { HoroscopeView } from "./components/HoroscopeView";
import { PoruthamForm } from "./components/PoruthamForm";
import { PoruthamView } from "./components/PoruthamView";
import { CosmicLoader } from "./components/ui/CosmicLoader";
import { useDivineAudio } from "./hooks/useDivineAudio";
import { LANGUAGE_OPTIONS, type SupportedLanguage, useI18n } from "./i18n/useI18n";
import { checkPorutham, generateHoroscope } from "./services/wailsBridge";
import type { BirthInput, HoroscopeResult, PoruthamInput, PoruthamResult } from "./types/astro";

type AppMode = "horoscope" | "porutham";

const PILL_LABELS: Record<SupportedLanguage, string> = {
  en: "EN",
  ml: "മലയാളം",
  ta: "தமிழ்",
  kn: "ಕನ್ನಡ",
  hi: "हिन्दी",
  te: "తెలుగు",
};

export function App() {
  const [mode, setMode] = useState<AppMode>("horoscope");
  const [language, setLanguage] = useState<SupportedLanguage>("en");
  const [result, setResult] = useState<HoroscopeResult | null>(null);
  const [poruthamResult, setPoruthamResult] = useState<PoruthamResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useI18n(language);
  const { isMuted, toggleMute } = useDivineAudio();

  const handleGenerate = async (input: BirthInput) => {
    setIsLoading(true);
    try {
      const [res] = await Promise.all([
        generateHoroscope(input),
        new Promise<void>((resolve) => window.setTimeout(resolve, 900)),
      ]);
      setResult(res);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckPorutham = async (input: PoruthamInput) => {
    setIsLoading(true);
    try {
      const [res] = await Promise.all([
        checkPorutham(input),
        new Promise<void>((resolve) => window.setTimeout(resolve, 900)),
      ]);
      setPoruthamResult(res);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      data-lang={language}
      className="relative min-h-screen overflow-x-hidden bg-indigo-void text-parchment"
    >
      {/* Subtle Starfield & Celestial Gradient Backdrop */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.10)_0%,_rgba(17,22,51,0.55)_45%,_#0b0e1f_100%)]"
      />

      {isLoading && <CosmicLoader language={language} />}

      <main className="relative z-10 mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <header className="no-print relative text-center">
          {/* Subtle Golden Audio Mute/Unmute Toggle */}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? t("unmuteAudio") : t("muteAudio")}
            title={isMuted ? t("unmuteAudio") : t("muteAudio")}
            className="absolute right-0 top-0 flex h-9 w-9 items-center justify-center rounded-full border border-gold-antique/35 bg-indigo-deep/75 text-gold-bright transition hover:border-gold-antique hover:bg-gold-antique/15 cursor-pointer"
          >
            {isMuted ? (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M23 9l-6 6M17 9l6 6" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            )}
          </button>

          <div className="text-xs font-semibold uppercase tracking-[0.3em] text-gold-antique">
            ✦ {t("appTitle")} ✦
          </div>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-wide text-gold-bright sm:text-4xl">
            {t("appTitle")}
          </h1>
          <p className="mt-1 text-xs text-ivory-muted">{t("appSubtitle")}</p>

          {/* Top Mode Switcher + Global Language Pills */}
          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row sm:justify-between">
            <div
              role="tablist"
              className="inline-flex rounded-full border border-gold-antique/40 bg-indigo-deep/85 p-1 shadow-[0_4px_20px_rgba(3,5,15,0.5)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "horoscope"}
                onClick={() => setMode("horoscope")}
                className={`rounded-full px-5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  mode === "horoscope"
                    ? "bg-gradient-to-r from-[#c89f2d] via-[#d4af37] to-[#e8c766] text-indigo-void shadow"
                    : "text-ivory-muted hover:text-parchment"
                }`}
              >
                ✦ {t("modeHoroscope")}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "porutham"}
                onClick={() => setMode("porutham")}
                className={`rounded-full px-5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  mode === "porutham"
                    ? "bg-gradient-to-r from-[#c89f2d] via-[#d4af37] to-[#e8c766] text-indigo-void shadow"
                    : "text-ivory-muted hover:text-parchment"
                }`}
              >
                ✦ {t("modePorutham")}
              </button>
            </div>

            <div role="radiogroup" aria-label={t("language")} className="flex flex-wrap justify-center gap-1.5">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = opt.code === language;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setLanguage(opt.code)}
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
        </header>

        {mode === "horoscope" ? (
          <>
            <BirthForm
              language={language}
              onLanguageChange={setLanguage}
              onSubmit={handleGenerate}
              isLoading={isLoading}
            />
            {result && (
              <div key={result.utcTime} className="animate-fade-up">
                <HoroscopeView result={result} language={language} />
              </div>
            )}
          </>
        ) : (
          <>
            <PoruthamForm
              language={language}
              onSubmit={handleCheckPorutham}
              isLoading={isLoading}
            />
            {poruthamResult && (
              <div key={`${poruthamResult.bride.name}-${poruthamResult.groom.name}`} className="animate-fade-up">
                <PoruthamView result={poruthamResult} language={language} />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
