import React from "react";
import { type SupportedLanguage, useI18n } from "../../i18n/useI18n";

interface CosmicLoaderProps {
  language: SupportedLanguage;
}

export const CosmicLoader: React.FC<CosmicLoaderProps> = ({ language }) => {
  const { t } = useI18n(language);

  return (
    <div
      role="status"
      aria-live="polite"
      data-lang={language}
      className="no-print fixed inset-0 z-50 flex flex-col items-center justify-center bg-indigo-void/80 backdrop-blur-md animate-fade-up"
    >
      <div className="relative flex h-36 w-36 items-center justify-center">
        <svg
          viewBox="0 0 160 160"
          className="h-36 w-36 text-gold-antique animate-mandala-spin drop-shadow-[0_0_24px_rgba(212,175,55,0.35)]"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="80" cy="80" r="70" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="4 4" />
          <circle cx="80" cy="80" r="56" stroke="currentColor" strokeWidth="1.4" />
          <rect x="42" y="42" width="76" height="76" stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.2" />
          <rect x="42" y="42" width="76" height="76" transform="rotate(45 80 80)" stroke="currentColor" strokeOpacity="0.75" strokeWidth="1.2" />
          {Array.from({ length: 12 }, (_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const cx = 80 + Math.cos(angle) * 70;
            const cy = 80 + Math.sin(angle) * 70;
            return <circle key={i} cx={cx} cy={cy} r="2.2" fill="#e8c766" />;
          })}
        </svg>

        {/* Centered Bindu */}
        <div className="absolute h-4 w-4 rounded-full bg-gold-bright shadow-[0_0_16px_rgba(232,199,102,0.9)]" />
      </div>

      <p className="mt-5 text-sm font-medium tracking-wide text-gold-bright">
        {t("calculatingStatus")}
      </p>
    </div>
  );
};
