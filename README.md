# JyotishDesk

A **100% offline** Sidereal Vedic Astrology (Janam Kundli / Kerala Jathakam) and Marriage Matching (Dashakoot Jathaka Porutham) desktop application built with **pure Go (zero CGO)**, **Wails v3**, **React**, **TypeScript**, and **Tailwind CSS**.

---

## Features

### 1. Vedic Horoscope (Janam Kundli / Kerala Jathakam)
- **Astronomical Engine (`internal/astro/`)**: Pure-Go Meeus/VSOP87-based planetary longitudes, Lahiri Ayanamsa, tropical-to-sidereal Ascendant & Midheaven (MC), and NOAA sunrise/sunset calculations.
- **Birth Details, Panchangam & Avakhada**: Kollavarsham (Malayalam era) date, Dinam, Nakshatra + Pada + Start/End times, Tithi + Paksham, Yogam, Karanam, Gana, Nadi, Varna, Yoni, Tatva, Pakshi, Devata, Mrigam, Gothram, Bhutham, and Sunrise/Sunset.
- **Graha Nila & Charts**: Kerala / South Indian (warm parchment with maroon/gold double border, mandala watermark, and localized planet glyphs) and North Indian diamond SVG charts.
- **Grahasthithi Table**: Sidereal longitude, degree-in-sign (`DMS`), Rashi, Rashi Lord, Nakshatra + Pada, Nakshatra Lord, House, Dignity, Retrograde, and Combustion.
- **Shodasavarga (16 Divisional Charts) & Bhava Chalit**: `D1` (Rashi), `D2` (Hora), `D3` (Drekkana), `D4` (Chaturthamsa), `D7` (Saptamsa), `D9` (Navamsa), `D10` (Dasamsa), `D12` (Dwadasamsa), `D16` (Shodasamsa), `D20` (Vimsamsa), `D24` (Chaturvimsamsa), `D27` (Bhamsa), `D30` (Trimsamsa), `D40` (Khavedamsa), `D45` (Akshavedamsa), `D60` (Shashtiamsa), Moon Chart, plus Sripati Bhava Chalit with 12-house interpretations.
- **Ashtakavarga (24 Tables)**: 7 Bhinnashtakavarga (BAV) tables, Sarvashtakavarga (SAV, 337 bindus), 8 Trikona Sodhana tables, and 8 Ekadhipatya Sodhana tables.
- **Complete 120-Year Vimshottari Dasha**: Janma Shishta Dasha balance (years, months, days), all 9 Mahadashas, 81 Antardashas (Bhuktis), 729 Pratyantardashas, and Mahadasha effect summaries & remedies.
- **Doshas, Yogas, Gochara & Remedies**:
  - **Kuja / Chovva Dosha** evaluated from Lagna, Moon, and Venus with severity rating and classical Bhanga (cancellation) rules.
  - **Major Yogas & Doshas**: Gajakesari, Budhaditya, Pancha Mahapurusha, Raj, Dhana, Neecha Bhanga, Kaal Sarp (12 types), Shani Sade Sati, and Pitra Dosha.
  - **Gochara (Transits) & Favourable Periods**: Current Jupiter, Saturn, Rahu, and Ketu transits relative to natal Moon sign.

### 2. Kerala Marriage Matching (Dashakoot Jathaka Porutham)
- **10 Poruthams**: Dina, Gana, Mahendra, Stree Deergha, Yoni, Vedha, Rajju (with Rajju group), Rashi, Rashyadhipa, and Vasya scored out of `10`.
- **Kuja (Chovva) Dosha Comparison**: Side-by-side Bride & Groom evaluation and compatibility verdict.
- **Papasamyam (Malefic Balance)**: Evaluates Mars, Saturn, Sun, and Rahu from Lagna, Moon, and Venus for both Bride and Groom.
- **Dasha Sandhi Check**: Detects Mahadasha transitions falling within 12 months of each other.
- **Final Summary**: Combined recommendation (`Recommended`, `Average`, or `Not Recommended`).

### 3. Multilingual & Offline-First
- **6 Languages**: English (`en`), Malayalam (`ml`), Tamil (`ta`), Kannada (`kn`), Hindi (`hi`), and Telugu (`te`).
- **Offline Geo Store (`internal/geo/`)**: Embedded city coordinates and IANA timezone lookup with custom latitude/longitude fallback.
- **A4 Parchment PDF Export**: Print-ready A4 layout (`<name>_horoscope.pdf` and `<bride>_<groom>_porutham.pdf`) preserving Indic ligatures.

---

## Project Structure

```text
├── main.go                     # Wails v3 app & AstroService / GeoService / I18nService bindings
├── Taskfile.yml                # Build, binding generation, and Windows NSIS packaging tasks
├── internal/
│   ├── astro/                  # Pure-Go Vedic astrology & Porutham engine + unit tests
│   │   ├── engine.go           # Core ephemeris, Lahiri Ayanamsa, Panchanga, HoroscopeResult
│   │   ├── vargas.go           # Shodasavarga (D1–D60) & Sripati Bhava Chalit
│   │   ├── ashtakavarga.go     # 24 Ashtakavarga tables (BAV, SAV, Trikona, Ekadhipatya)
│   │   ├── dasha.go            # 120-year Vimshottari Dasha & Mahadasha effects
│   │   ├── dosha_yoga.go       # Kuja Dosha, Yogas/Doshas, Kerala Panchanga, Gochara
│   │   ├── avakhada.go         # Avakhada Chakra, combustion, planetary dignity
│   │   └── porutham.go         # Kerala Dashakoot Porutham, Papasamyam, Dasha Sandhi
│   ├── geo/                    # Embedded offline city database
│   └── i18n/                   # Backend locale bundle
└── frontend/                   # React + TypeScript + Vite + Tailwind CSS v4 UI
    ├── bindings/               # Auto-generated Wails v3 JS/TS bindings
    └── src/
        ├── components/         # BirthForm, HoroscopeView, PoruthamForm, PoruthamView, Charts
        ├── i18n/               # translations.json (en, ml, ta, kn, hi, te) & useI18n hook
        └── types/              # TypeScript interfaces matching Go models
```

---

## Development & Build

### Prerequisites
- **Go 1.26+**
- **Node.js 18+** and **npm**
- **Wails v3 CLI** (`wails3`)
- **NSIS** (`makensis`, optional — for building the Windows installer)

### Run Tests
```powershell
$env:CGO_ENABLED="0"
go test -v ./...
```

### Build Frontend & Generate Wails Bindings
```powershell
wails3 generate bindings
cd frontend
npm install
npm run build
```

### Build Executable & Windows Installer
```powershell
# Build bin/JyotishDesk.exe (CGO_ENABLED=0)
wails3 task build

# Build bin/JyotishDesk-1.0.0-amd64-installer.exe
wails3 task windows:package
```
