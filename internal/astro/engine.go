package astro

import (
	"errors"
	"fmt"
	"math"
	"strings"
	"time"
	_ "time/tzdata"

	"jyotishdesk/internal/geo"
)

const (
	deg2rad = math.Pi / 180.0
	rad2deg = 180.0 / math.Pi
)

// BirthInput represents the user's birth details and preferences.
type BirthInput struct {
	Name      string   `json:"name"`
	Sex       string   `json:"sex"`
	Place     string   `json:"place"`
	Date      string   `json:"date"`     // YYYY-MM-DD
	Time      string   `json:"time"`     // HH:MM
	Language  string   `json:"language"` // en|ml|ta|kn|hi|te
	Latitude  *float64 `json:"latitude,omitempty"`
	Longitude *float64 `json:"longitude,omitempty"`
	Timezone  string   `json:"timezone,omitempty"`
}

// ResolvedLocation holds the geographic coordinates and timezone used for calculation.
type ResolvedLocation struct {
	Place     string  `json:"place"`
	Latitude  float64 `json:"latitude"`
	Longitude float64 `json:"longitude"`
	Timezone  string  `json:"timezone"`
	UTCOffset string  `json:"utcOffset"`
}

// PlanetPosition represents a graha or ascendant in sidereal Vedic coordinates.
type PlanetPosition struct {
	ID            string  `json:"id"`
	Name          string  `json:"name"`
	Longitude     float64 `json:"longitude"`
	Rashi         int     `json:"rashi"`
	RashiName     string  `json:"rashiName"`
	DegreeInSign  float64 `json:"degreeInSign"`
	DMS           string  `json:"dms"`
	Nakshatra     int     `json:"nakshatra"`
	NakshatraName string  `json:"nakshatraName"`
	NakshatraLord string  `json:"nakshatraLord"`
	Pada          int     `json:"pada"`
	House         int     `json:"house"`
	IsRetrograde  bool    `json:"isRetrograde"`
	IsCombust     bool    `json:"isCombust"`
	Dignity       string  `json:"dignity"`
}

// PanchangaInfo holds the five-limb Vedic calendar attributes at birth.
type PanchangaInfo struct {
	Tithi         int    `json:"tithi"`
	TithiName     string `json:"tithiName"`
	Paksha        string `json:"paksha"`
	Yoga          int    `json:"yoga"`
	YogaName      string `json:"yogaName"`
	Karana        int    `json:"karana"`
	KaranaName    string `json:"karanaName"`
	Nakshatra     int    `json:"nakshatra"`
	NakshatraName string `json:"nakshatraName"`
	Pada          int    `json:"pada"`
	Vara          string `json:"vara"`
}

// SouthIndianCell represents a fixed Rashi box in a South Indian chart.
type SouthIndianCell struct {
	Rashi     int      `json:"rashi"`
	RashiName string   `json:"rashiName"`
	IsLagna   bool     `json:"isLagna"`
	Planets   []string `json:"planets"`
}

// NorthIndianCell represents a house box in a North Indian diamond chart.
type NorthIndianCell struct {
	House     int      `json:"house"`
	Rashi     int      `json:"rashi"`
	RashiName string   `json:"rashiName"`
	IsLagna   bool     `json:"isLagna"`
	Planets   []string `json:"planets"`
}

// ChartData holds both South Indian and North Indian Rashi chart layouts.
type ChartData struct {
	SouthIndian []SouthIndianCell `json:"southIndian"`
	NorthIndian []NorthIndianCell `json:"northIndian"`
}

// HoroscopeResult is the complete Vedic horoscope output returned to the frontend.
type HoroscopeResult struct {
	Input           BirthInput         `json:"input"`
	Location        ResolvedLocation   `json:"location"`
	LocalTime       string             `json:"localTime"`
	UTCTime         string             `json:"utcTime"`
	JulianDay       float64            `json:"julianDay"`
	Ayanamsa        float64            `json:"ayanamsa"`
	Ascendant       PlanetPosition     `json:"ascendant"`
	MoonSign        int                `json:"moonSign"`
	MoonSignName    string             `json:"moonSignName"`
	SunSign         int                `json:"sunSign"`
	SunSignName     string             `json:"sunSignName"`
	Planets         []PlanetPosition   `json:"planets"`
	Panchanga       PanchangaInfo      `json:"panchanga"`
	KeralaPanchanga KeralaPanchanga    `json:"keralaPanchanga"`
	Avakhada        AvakhadaInfo       `json:"avakhada"`
	Charts          ChartData          `json:"charts"`
	Vargas          VargaCharts        `json:"vargas"`
	HouseLords      []HouseLordInfo    `json:"houseLords"`
	Ashtakavarga    AshtakavargaResult `json:"ashtakavarga"`
	Dasha           DashaTimeline      `json:"dasha"`
	YogasAndDoshas  []YogaDoshaItem    `json:"yogasAndDoshas"`
	KujaDosha       KujaDoshaReport    `json:"kujaDosha"`
	Gochara         GocharaReport      `json:"gochara"`
}

// Engine provides pure-Go (no CGO) Vedic astrology calculations using Lahiri Ayanamsa.
type Engine struct{}

// NewEngine creates a new astrology calculation engine.
func NewEngine() *Engine {
	return &Engine{}
}

// GenerateHoroscope computes a complete sidereal Vedic horoscope for the given birth input.
func (e *Engine) GenerateHoroscope(req BirthInput, geoStore *geo.Store) (HoroscopeResult, error) {
	if strings.TrimSpace(req.Name) == "" {
		return HoroscopeResult{}, errors.New("name is required")
	}
	if req.Sex == "" {
		req.Sex = "Other"
	}
	if req.Language == "" {
		req.Language = "en"
	}

	locInfo, err := resolveLocation(req, geoStore)
	if err != nil {
		return HoroscopeResult{}, err
	}

	tz, err := time.LoadLocation(locInfo.Timezone)
	if err != nil {
		return HoroscopeResult{}, fmt.Errorf("invalid timezone %q: %w", locInfo.Timezone, err)
	}

	birthDate, err := time.Parse("2006-01-02", strings.TrimSpace(req.Date))
	if err != nil {
		return HoroscopeResult{}, fmt.Errorf("invalid date %q (expected YYYY-MM-DD): %w", req.Date, err)
	}
	birthTime, err := time.Parse("15:04", strings.TrimSpace(req.Time))
	if err != nil {
		return HoroscopeResult{}, fmt.Errorf("invalid time %q (expected HH:MM): %w", req.Time, err)
	}

	localDT := time.Date(
		birthDate.Year(), birthDate.Month(), birthDate.Day(),
		birthTime.Hour(), birthTime.Minute(), 0, 0, tz,
	)
	utcDT := localDT.UTC()
	_, offsetSec := localDT.Zone()
	locInfo.UTCOffset = formatUTCOffset(offsetSec)

	jd := julianDay(utcDT)
	ayanamsa := lahiriAyanamsa(jd)

	// Ascendant (Lagna)
	ascTrop := tropicalAscendant(jd, locInfo.Latitude, locInfo.Longitude)
	ascSid := norm360(ascTrop - ayanamsa)
	ascPos := buildPosition("lagna", "Ascendant", ascSid, 0, false)
	ascPos.House = 1
	lagnaRashi := ascPos.Rashi

	// Planets
	type planetSpec struct {
		id     string
		name   string
		calc   func(float64) float64
		always bool
	}

	specs := []planetSpec{
		{id: "sun", name: "Sun", calc: sunTropicalLongitude},
		{id: "moon", name: "Moon", calc: moonTropicalLongitude},
		{id: "mars", name: "Mars", calc: func(j float64) float64 { return planetTropicalLongitude(j, elemMars) }},
		{id: "mercury", name: "Mercury", calc: func(j float64) float64 { return planetTropicalLongitude(j, elemMercury) }},
		{id: "jupiter", name: "Jupiter", calc: jupiterTropicalLongitude},
		{id: "venus", name: "Venus", calc: func(j float64) float64 { return planetTropicalLongitude(j, elemVenus) }},
		{id: "saturn", name: "Saturn", calc: saturnTropicalLongitude},
	}

	planets := make([]PlanetPosition, 0, 9)
	var sunSid, moonSid float64
	var sunRashi, moonRashi int

	for _, sp := range specs {
		trop := sp.calc(jd)
		sid := norm360(trop - ayanamsa)
		retro := false
		if sp.id != "sun" && sp.id != "moon" {
			lonPrev := sp.calc(jd - 0.05)
			lonNext := sp.calc(jd + 0.05)
			retro = wrap180(lonNext-lonPrev) < 0
		}
		pos := buildPosition(sp.id, sp.name, sid, lagnaRashi, retro)
		planets = append(planets, pos)
		if sp.id == "sun" {
			sunSid = sid
			sunRashi = pos.Rashi
		} else if sp.id == "moon" {
			moonSid = sid
			moonRashi = pos.Rashi
		}
	}

	// Rahu & Ketu (Mean Lunar Node)
	rahuTrop := rahuTropicalLongitude(jd)
	rahuSid := norm360(rahuTrop - ayanamsa)
	ketuSid := norm360(rahuSid + 180.0)
	planets = append(planets, buildPosition("rahu", "Rahu", rahuSid, lagnaRashi, true))
	planets = append(planets, buildPosition("ketu", "Ketu", ketuSid, lagnaRashi, true))

	// Populate Combustion relative to Sun
	for i := range planets {
		planets[i].IsCombust = isCombust(planets[i].ID, planets[i].Longitude, sunSid)
	}

	nowUTC := time.Now().UTC()
	mcSid := norm360(tropicalMC(jd, locInfo.Longitude) - ayanamsa)
	panchanga := computePanchanga(sunSid, moonSid, localDT.Weekday())
	avakhada := computeAvakhada(lagnaRashi, moonRashi, panchanga.Nakshatra)
	keralaPanchanga := computeKeralaPanchanga(jd, localDT, tz, locInfo.Latitude, locInfo.Longitude, sunSid, moonSid, panchanga, avakhada)
	charts := buildCharts(ascPos, planets)
	vargas := buildVargaCharts(ascPos, planets, mcSid)
	houseLords := buildHouseLords(lagnaRashi, planets)
	ashtakavarga := computeAshtakavarga(lagnaRashi, planets)
	dasha := computeVimshottariDasha(moonSid, utcDT, nowUTC)
	yogasAndDoshas, kujaDosha := detectYogasAndDoshas(lagnaRashi, moonRashi, planets, nowUTC)
	gochara := computeGocharaReport(moonRashi, nowUTC, dasha, avakhada)

	return HoroscopeResult{
		Input:           req,
		Location:        locInfo,
		LocalTime:       localDT.Format(time.RFC3339),
		UTCTime:         utcDT.Format(time.RFC3339),
		JulianDay:       roundTo(jd, 6),
		Ayanamsa:        roundTo(ayanamsa, 6),
		Ascendant:       ascPos,
		MoonSign:        moonRashi,
		MoonSignName:    rashiNames[moonRashi-1],
		SunSign:         sunRashi,
		SunSignName:     rashiNames[sunRashi-1],
		Planets:         planets,
		Panchanga:       panchanga,
		KeralaPanchanga: keralaPanchanga,
		Avakhada:        avakhada,
		Charts:          charts,
		Vargas:          vargas,
		HouseLords:      houseLords,
		Ashtakavarga:    ashtakavarga,
		Dasha:           dasha,
		YogasAndDoshas:  yogasAndDoshas,
		KujaDosha:       kujaDosha,
		Gochara:         gochara,
	}, nil
}

func resolveLocation(req BirthInput, geoStore *geo.Store) (ResolvedLocation, error) {
	if req.Latitude != nil && req.Longitude != nil && strings.TrimSpace(req.Timezone) != "" {
		place := strings.TrimSpace(req.Place)
		if place == "" {
			place = fmt.Sprintf("%.4f, %.4f", *req.Latitude, *req.Longitude)
		}
		return ResolvedLocation{
			Place:     place,
			Latitude:  *req.Latitude,
			Longitude: *req.Longitude,
			Timezone:  strings.TrimSpace(req.Timezone),
		}, nil
	}
	if geoStore == nil {
		return ResolvedLocation{}, errors.New("geo store unavailable to resolve place")
	}
	city, err := geoStore.ResolveCity(req.Place)
	if err != nil {
		return ResolvedLocation{}, err
	}
	return ResolvedLocation{
		Place:     city.DisplayName(),
		Latitude:  city.Lat,
		Longitude: city.Lon,
		Timezone:  city.Timezone,
	}, nil
}

func buildPosition(id, name string, sidLon float64, lagnaRashi int, retro bool) PlanetPosition {
	lon := norm360(sidLon)
	rashi := int(lon/30.0) + 1
	if rashi > 12 {
		rashi = 12
	}
	degInSign := math.Mod(lon, 30.0)

	nakSpan := 360.0 / 27.0
	padaSpan := 360.0 / 108.0
	nakIdx := int(lon / nakSpan)
	if nakIdx >= 27 {
		nakIdx = 26
	}
	remInNak := math.Mod(lon, nakSpan)
	pada := int(remInNak/padaSpan) + 1
	if pada > 4 {
		pada = 4
	}

	house := 1
	if lagnaRashi >= 1 && lagnaRashi <= 12 {
		house = ((rashi - lagnaRashi + 12) % 12) + 1
	}

	return PlanetPosition{
		ID:            id,
		Name:          name,
		Longitude:     roundTo(lon, 4),
		Rashi:         rashi,
		RashiName:     rashiNames[rashi-1],
		DegreeInSign:  roundTo(degInSign, 4),
		DMS:           formatDMS(degInSign),
		Nakshatra:     nakIdx + 1,
		NakshatraName: nakshatraNames[nakIdx],
		NakshatraLord: nakshatraLords27[nakIdx],
		Pada:          pada,
		House:         house,
		IsRetrograde:  retro,
		Dignity:       computeDignity(id, name, rashi),
	}
}

func buildCharts(asc PlanetPosition, planets []PlanetPosition) ChartData {
	south := make([]SouthIndianCell, 12)
	for i := 0; i < 12; i++ {
		r := i + 1
		south[i] = SouthIndianCell{
			Rashi:     r,
			RashiName: rashiNames[i],
			IsLagna:   r == asc.Rashi,
			Planets:   []string{},
		}
	}
	for _, p := range planets {
		label := p.Name
		if p.IsRetrograde && p.ID != "rahu" && p.ID != "ketu" {
			label += " (R)"
		}
		south[p.Rashi-1].Planets = append(south[p.Rashi-1].Planets, label)
	}

	north := make([]NorthIndianCell, 12)
	for h := 1; h <= 12; h++ {
		r := ((asc.Rashi - 1 + (h - 1)) % 12) + 1
		north[h-1] = NorthIndianCell{
			House:     h,
			Rashi:     r,
			RashiName: rashiNames[r-1],
			IsLagna:   h == 1,
			Planets:   []string{},
		}
	}
	for _, p := range planets {
		label := p.Name
		if p.IsRetrograde && p.ID != "rahu" && p.ID != "ketu" {
			label += " (R)"
		}
		north[p.House-1].Planets = append(north[p.House-1].Planets, label)
	}

	return ChartData{
		SouthIndian: south,
		NorthIndian: north,
	}
}

func computePanchanga(sunSid, moonSid float64, weekday time.Weekday) PanchangaInfo {
	diff := norm360(moonSid - sunSid)
	tithi := int(diff/12.0) + 1
	if tithi > 30 {
		tithi = 30
	}
	paksha := "Shukla"
	if tithi > 15 {
		paksha = "Krishna"
	}

	sum := norm360(moonSid + sunSid)
	yoga := int(sum/(360.0/27.0)) + 1
	if yoga > 27 {
		yoga = 27
	}

	halfTithi := int(diff/6.0) + 1
	karanaIdx := mapKarana(halfTithi)

	nakSpan := 360.0 / 27.0
	padaSpan := 360.0 / 108.0
	nakIdx := int(moonSid / nakSpan)
	if nakIdx >= 27 {
		nakIdx = 26
	}
	pada := int(math.Mod(moonSid, nakSpan)/padaSpan) + 1
	if pada > 4 {
		pada = 4
	}

	return PanchangaInfo{
		Tithi:         tithi,
		TithiName:     tithiNames[tithi-1],
		Paksha:        paksha,
		Yoga:          yoga,
		YogaName:      yogaNames[yoga-1],
		Karana:        karanaIdx + 1,
		KaranaName:    karanaNames[karanaIdx],
		Nakshatra:     nakIdx + 1,
		NakshatraName: nakshatraNames[nakIdx],
		Pada:          pada,
		Vara:          weekday.String(),
	}
}

func mapKarana(halfTithi int) int {
	// 1 -> Kimstughna (10), 2..57 -> 7 movable karanas (0..6), 58..60 -> fixed (7..9)
	switch {
	case halfTithi <= 1:
		return 10
	case halfTithi >= 58:
		return 7 + (halfTithi - 58) // 58->7 Shakuni, 59->8 Chatushpada, 60->9 Naga
	default:
		return (halfTithi - 2) % 7
	}
}

// --- Astronomical Calculations (Meeus / VSOP87 Simplified) ---

func julianDay(utc time.Time) float64 {
	y := utc.Year()
	m := int(utc.Month())
	d := float64(utc.Day()) + (float64(utc.Hour())+float64(utc.Minute())/60.0+float64(utc.Second())/3600.0)/24.0
	if m <= 2 {
		y--
		m += 12
	}
	a := y / 100
	b := 2 - a + (a / 4)
	return math.Floor(365.25*float64(y+4716)) + math.Floor(30.6001*float64(m+1)) + d + float64(b) - 1524.5
}

func lahiriAyanamsa(jd float64) float64 {
	t := (jd - 2451545.0) / 36525.0
	return 23.85709233 + (5029.0966*t+1.11161*t*t)/3600.0
}

func meanObliquity(t float64) float64 {
	return 23.43929111 - (46.8150*t+0.00059*t*t-0.001813*t*t*t)/3600.0
}

func tropicalAscendant(jd, latDeg, lonDeg float64) float64 {
	t := (jd - 2451545.0) / 36525.0
	gmst := 280.46061837 + 360.98564736629*(jd-2451545.0) + 0.000387933*t*t - (t*t*t)/38710000.0
	lst := norm360(gmst + lonDeg)

	ramc := lst * deg2rad
	phi := latDeg * deg2rad
	eps := meanObliquity(t) * deg2rad

	y := math.Cos(ramc)
	x := -(math.Sin(ramc)*math.Cos(eps) + math.Tan(phi)*math.Sin(eps))
	return norm360(math.Atan2(y, x) * rad2deg)
}

func tropicalMC(jd, lonDeg float64) float64 {
	t := (jd - 2451545.0) / 36525.0
	gmst := 280.46061837 + 360.98564736629*(jd-2451545.0) + 0.000387933*t*t - (t*t*t)/38710000.0
	ramc := norm360(gmst+lonDeg) * deg2rad
	eps := meanObliquity(t) * deg2rad
	return norm360(math.Atan2(math.Sin(ramc), math.Cos(ramc)*math.Cos(eps)) * rad2deg)
}

func sunTropicalLongitude(jd float64) float64 {
	t := (jd - 2451545.0) / 36525.0
	l0 := norm360(280.46646 + 36000.76983*t + 0.0003032*t*t)
	m := norm360(357.52911 + 35999.05029*t - 0.0001537*t*t)
	mr := m * deg2rad
	c := (1.914602-0.004817*t-0.000014*t*t)*math.Sin(mr) +
		(0.019993-0.000101*t)*math.Sin(2*mr) +
		0.000289*math.Sin(3*mr)
	trueLon := l0 + c
	omega := (125.04 - 1934.136*t) * deg2rad
	return norm360(trueLon - 0.00569 - 0.00478*math.Sin(omega))
}

func moonTropicalLongitude(jd float64) float64 {
	t := (jd - 2451545.0) / 36525.0
	t2 := t * t
	t3 := t2 * t
	t4 := t3 * t

	lp := norm360(218.3164477 + 481267.88123421*t - 0.0015786*t2 + t3/538841.0 - t4/65194000.0)
	d := norm360(297.8501921 + 445267.1114034*t - 0.0018819*t2 + t3/545868.0 - t4/113065000.0)
	m := norm360(357.5291092 + 35999.0502909*t - 0.0001536*t2 + t3/24490000.0)
	mp := norm360(134.9633964 + 477198.8675055*t + 0.0087414*t2 + t3/69699.0 - t4/14712000.0)
	f := norm360(93.2720950 + 483202.0175233*t - 0.0036539*t2 - t3/3526000.0 + t4/863310000.0)

	a1 := (119.75 + 131.849*t) * deg2rad
	a2 := (53.09 + 479264.290*t) * deg2rad
	e := 1.0 - 0.002516*t - 0.0000074*t2

	type moonTerm struct {
		d, m, mp, f int
		coeff       float64
	}
	terms := []moonTerm{
		{0, 0, 1, 0, 6288774},
		{2, 0, -1, 0, 1274027},
		{2, 0, 0, 0, 658314},
		{0, 0, 2, 0, 213618},
		{0, 1, 0, 0, -185116},
		{0, 0, 0, 2, -114332},
		{2, 0, -2, 0, 58793},
		{2, -1, -1, 0, 57066},
		{2, 0, 1, 0, 53322},
		{2, -1, 0, 0, 45758},
		{0, 1, -1, 0, -40923},
		{1, 0, 0, 0, -34720},
		{0, 1, 1, 0, -30383},
		{2, 0, 0, -2, 15327},
		{0, 0, 1, 2, -12528},
		{0, 0, 1, -2, 10980},
		{4, 0, -1, 0, 10675},
		{0, 0, 3, 0, 10034},
		{4, 0, -2, 0, 8548},
		{2, 1, -1, 0, -7888},
		{2, 1, 0, 0, -6766},
		{1, 0, -1, 0, -5163},
		{1, 1, 0, 0, 4987},
		{2, -1, 1, 0, 4036},
		{2, 0, 2, 0, 3994},
		{4, 0, 0, 0, 3861},
		{2, 0, -3, 0, 3665},
		{0, 1, -2, 0, -2689},
		{2, 0, -1, 2, -2602},
		{2, -1, -2, 0, 2390},
	}

	dr, mr, mpr, fr := d*deg2rad, m*deg2rad, mp*deg2rad, f*deg2rad
	sigmaL := 0.0
	for _, tm := range terms {
		arg := float64(tm.d)*dr + float64(tm.m)*mr + float64(tm.mp)*mpr + float64(tm.f)*fr
		c := tm.coeff
		if tm.m == 1 || tm.m == -1 {
			c *= e
		} else if tm.m == 2 || tm.m == -2 {
			c *= e * e
		}
		sigmaL += c * math.Sin(arg)
	}
	sigmaL += 3958.0*math.Sin(a1) + 1962.0*math.Sin(lp*deg2rad-fr) + 318.0*math.Sin(a2)

	return norm360(lp + sigmaL/1000000.0)
}

func rahuTropicalLongitude(jd float64) float64 {
	t := (jd - 2451545.0) / 36525.0
	t2 := t * t
	t3 := t2 * t
	t4 := t3 * t
	return norm360(125.0445479 - 1934.1362891*t + 0.0020754*t2 + t3/467441.0 - t4/60616000.0)
}

type orbitalElements struct {
	l0, l1 float64 // Mean longitude (deg, deg/cy)
	a      float64 // Semi-major axis (AU)
	e0, e1 float64 // Eccentricity
	i0, i1 float64 // Inclination (deg, deg/cy)
	w0, w1 float64 // Longitude of perihelion (deg, deg/cy)
	o0, o1 float64 // Longitude of ascending node (deg, deg/cy)
}

var (
	elemEarth = orbitalElements{
		l0: 100.466457, l1: 36000.769828,
		a: 1.00000102, e0: 0.01670863, e1: -0.00004204,
		i0: 0.0, i1: 0.0,
		w0: 102.937348, w1: 1.719537,
		o0: 0.0, o1: 0.0,
	}
	elemMercury = orbitalElements{
		l0: 252.250906, l1: 149474.072249,
		a: 0.38709831, e0: 0.20563175, e1: 0.00002041,
		i0: 7.004986, i1: 0.001822,
		w0: 77.456119, w1: 1.556478,
		o0: 48.330893, o1: 1.186188,
	}
	elemVenus = orbitalElements{
		l0: 181.979801, l1: 58519.213030,
		a: 0.72332982, e0: 0.00677192, e1: -0.00004777,
		i0: 3.394662, i1: 0.001004,
		w0: 131.563703, w1: 1.402229,
		o0: 76.679920, o1: 0.901121,
	}
	elemMars = orbitalElements{
		l0: 355.433000, l1: 19141.696447,
		a: 1.52367934, e0: 0.09340065, e1: 0.00009048,
		i0: 1.849726, i1: -0.000601,
		w0: 336.060234, w1: 1.841045,
		o0: 49.558093, o1: 0.772096,
	}
	elemJupiter = orbitalElements{
		l0: 34.351519, l1: 3036.302775,
		a: 5.20260321, e0: 0.04849793, e1: 0.00016323,
		i0: 1.303267, i1: -0.005497,
		w0: 14.331207, w1: 1.612635,
		o0: 100.464407, o1: 1.020977,
	}
	elemSaturn = orbitalElements{
		l0: 50.077444, l1: 1223.511069,
		a: 9.55490919, e0: 0.05554814, e1: -0.00034664,
		i0: 2.488879, i1: -0.003736,
		w0: 93.057237, w1: 1.963761,
		o0: 113.665503, o1: 0.877088,
	}
)

func heliocentricXYZ(t float64, el orbitalElements, lonCorr float64) (float64, float64, float64) {
	l := norm360(el.l0 + el.l1*t)
	e := el.e0 + el.e1*t
	i := (el.i0 + el.i1*t) * deg2rad
	wbar := norm360(el.w0 + el.w1*t)
	o := norm360(el.o0 + el.o1*t)
	w := (wbar - o) * deg2rad
	orad := o * deg2rad

	m := norm360(l-wbar) * deg2rad
	// Solve Kepler's equation M = E - e*sin(E)
	eccAnom := m
	for k := 0; k < 6; k++ {
		eccAnom = eccAnom - (eccAnom-e*math.Sin(eccAnom)-m)/(1.0-e*math.Cos(eccAnom))
	}
	xv := el.a * (math.Cos(eccAnom) - e)
	yv := el.a * math.Sqrt(1.0-e*e) * math.Sin(eccAnom)
	v := math.Atan2(yv, xv) + lonCorr*deg2rad
	r := math.Hypot(xv, yv)

	vw := v + w
	cosO, sinO := math.Cos(orad), math.Sin(orad)
	cosVW, sinVW := math.Cos(vw), math.Sin(vw)
	cosI, sinI := math.Cos(i), math.Sin(i)

	x := r * (cosO*cosVW - sinO*sinVW*cosI)
	y := r * (sinO*cosVW + cosO*sinVW*cosI)
	z := r * (sinVW * sinI)
	return x, y, z
}

func planetTropicalLongitudeWithCorr(jd float64, el orbitalElements, lonCorr float64) float64 {
	t := (jd - 2451545.0) / 36525.0
	xp, yp, _ := heliocentricXYZ(t, el, lonCorr)
	xe, ye, _ := heliocentricXYZ(t, elemEarth, 0)
	return norm360(math.Atan2(yp-ye, xp-xe) * rad2deg)
}

func planetTropicalLongitude(jd float64, el orbitalElements) float64 {
	return planetTropicalLongitudeWithCorr(jd, el, 0)
}

func jupiterTropicalLongitude(jd float64) float64 {
	t := (jd - 2451545.0) / 36525.0
	mj := norm360(19.8950+3034.9057*t) * deg2rad
	ms := norm360(316.9670+1222.1138*t) * deg2rad
	corr := -0.332*math.Sin(2*mj-5*ms-67.6*deg2rad) -
		0.056*math.Sin(2*mj-2*ms+21*deg2rad) +
		0.042*math.Sin(3*mj-5*ms+21*deg2rad) -
		0.036*math.Sin(mj-2*ms) +
		0.022*math.Cos(mj-ms) +
		0.023*math.Sin(2*mj-3*ms+52*deg2rad) -
		0.016*math.Sin(mj-5*ms-69*deg2rad)
	return planetTropicalLongitudeWithCorr(jd, elemJupiter, corr)
}

func saturnTropicalLongitude(jd float64) float64 {
	t := (jd - 2451545.0) / 36525.0
	mj := norm360(19.8950+3034.9057*t) * deg2rad
	ms := norm360(316.9670+1222.1138*t) * deg2rad
	corr := 0.812*math.Sin(2*mj-5*ms-67.6*deg2rad) -
		0.229*math.Cos(2*mj-4*ms-2*deg2rad) +
		0.119*math.Sin(mj-2*ms-3*deg2rad) +
		0.046*math.Sin(2*mj-6*ms-69*deg2rad) +
		0.014*math.Sin(mj-3*ms+32*deg2rad)
	return planetTropicalLongitudeWithCorr(jd, elemSaturn, corr)
}

// --- Helpers & Reference Tables ---

func norm360(deg float64) float64 {
	v := math.Mod(deg, 360.0)
	if v < 0 {
		v += 360.0
	}
	return v
}

func wrap180(deg float64) float64 {
	v := norm360(deg)
	if v > 180.0 {
		v -= 360.0
	}
	return v
}

func roundTo(val float64, decimals int) float64 {
	pow := math.Pow(10, float64(decimals))
	return math.Round(val*pow) / pow
}

func formatDMS(deg float64) string {
	d := int(deg)
	mFloat := (deg - float64(d)) * 60.0
	m := int(mFloat)
	s := int(math.Round((mFloat - float64(m)) * 60.0))
	if s >= 60 {
		s -= 60
		m++
	}
	if m >= 60 {
		m -= 60
		d++
	}
	return fmt.Sprintf("%02d° %02d' %02d\"", d, m, s)
}

func formatUTCOffset(offsetSec int) string {
	sign := "+"
	if offsetSec < 0 {
		sign = "-"
		offsetSec = -offsetSec
	}
	h := offsetSec / 3600
	m := (offsetSec % 3600) / 60
	return fmt.Sprintf("UTC%s%02d:%02d", sign, h, m)
}

var rashiNames = [12]string{
	"Mesha (Aries)", "Vrishabha (Taurus)", "Mithuna (Gemini)", "Karka (Cancer)",
	"Simha (Leo)", "Kanya (Virgo)", "Tula (Libra)", "Vrishchika (Scorpio)",
	"Dhanu (Sagittarius)", "Makara (Capricorn)", "Kumbha (Aquarius)", "Meena (Pisces)",
}

var nakshatraNames = [27]string{
	"Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra",
	"Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
	"Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
	"Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha",
	"Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
}

var tithiNames = [30]string{
	"Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami",
	"Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
	"Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima",
	"Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami",
	"Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
	"Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Amavasya",
}

var yogaNames = [27]string{
	"Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda",
	"Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva",
	"Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyan",
	"Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla",
	"Brahma", "Indra", "Vaidhriti",
}

var karanaNames = [11]string{
	"Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti",
	"Shakuni", "Chatushpada", "Naga", "Kimstughna",
}
