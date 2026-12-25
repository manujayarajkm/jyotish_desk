package astro

import (
	"fmt"
	"math"
	"time"
)

// YogaDoshaItem represents a detected classical Vedic Yoga or Dosha.
type YogaDoshaItem struct {
	ID          string   `json:"id"`
	Name        string   `json:"name"`
	Category    string   `json:"category"` // "Yoga" or "Dosha"
	Present     bool     `json:"present"`
	Status      string   `json:"status"`
	StatusKey   string   `json:"statusKey,omitempty"`
	Params      []string `json:"params,omitempty"`
	Severity    string   `json:"severity,omitempty"`
	Description string   `json:"description"`
	Remedy      string   `json:"remedy,omitempty"`
}

// KujaDoshaReport holds detailed Kuja / Chovva Dosha analysis from Lagna, Moon, and Venus.
type KujaDoshaReport struct {
	Present          bool     `json:"present"`
	Severity         string   `json:"severity"` // "Nil", "Mild", "Moderate", "Severe", "Cancelled"
	FromLagna        bool     `json:"fromLagna"`
	LagnaHouse       int      `json:"lagnaHouse"`
	FromMoon         bool     `json:"fromMoon"`
	MoonHouse        int      `json:"moonHouse"`
	FromVenus        bool     `json:"fromVenus"`
	VenusHouse       int      `json:"venusHouse"`
	Cancellations    []string `json:"cancellations"`
	CancellationKeys []string `json:"cancellationKeys"`
	Summary          string   `json:"summary"`
	Remedies         []string `json:"remedies"`
}

// KeralaPanchanga holds extended Panchangam & Kerala Jathakam attributes.
type KeralaPanchanga struct {
	Kollavarsham     string `json:"kollavarsham"`
	MalayalamYear    int    `json:"malayalamYear"`
	MalayalamMonth   string `json:"malayalamMonth"`
	MalayalamMonthIdx int   `json:"malayalamMonthIdx"`
	MalayalamDay     int    `json:"malayalamDay"`
	WeekdayIdx       int    `json:"weekdayIdx"`
	Dinam            string `json:"dinam"`
	DinamMalayalam   string `json:"dinamMalayalam"`
	Nakshatra        string `json:"nakshatra"`
	NakshatraIdx     int    `json:"nakshatraIdx"`
	Pada             int    `json:"pada"`
	NakshatraStart   string `json:"nakshatraStart"`
	NakshatraEnd     string `json:"nakshatraEnd"`
	Tithi            string `json:"tithi"`
	Paksham          string `json:"paksham"`
	Yogam            string `json:"yogam"`
	Karanam          string `json:"karanam"`
	Gana             string `json:"gana"`
	Yoni             string `json:"yoni"`
	Pakshi           string `json:"pakshi"`
	Devata           string `json:"devata"`
	Mrigam           string `json:"mrigam"`
	Gothram          string `json:"gothram"`
	Bhutham          string `json:"bhutham"`
	Sunrise          string `json:"sunrise"`
	Sunset           string `json:"sunset"`
}

// GocharaItem represents a single planet's current transit relative to natal Moon sign.
type GocharaItem struct {
	Planet          string `json:"planet"`
	TransitRashi    int    `json:"transitRashi"`
	TransitRashiName string `json:"transitRashiName"`
	HouseFromMoon   int    `json:"houseFromMoon"`
	Favourable      bool   `json:"favourable"`
	Status          string `json:"status"`
	Prediction      string `json:"prediction"`
}

// FavourablePeriod highlights auspicious timing windows and personal favourable attributes.
type FavourablePeriod struct {
	Kind        string `json:"kind"`
	Planet      string `json:"planet,omitempty"`
	House       int    `json:"house,omitempty"`
	Title       string `json:"title"`
	Timeframe   string `json:"timeframe"`
	Nature      string `json:"nature"`
	Description string `json:"description"`
}

// GocharaReport holds current planetary transits and favourable periods.
type GocharaReport struct {
	ReferenceDate      string             `json:"referenceDate"`
	NatalMoonRashi     int                `json:"natalMoonRashi"`
	NatalMoonRashiName string             `json:"natalMoonRashiName"`
	Transits           []GocharaItem      `json:"transits"`
	FavourablePeriods  []FavourablePeriod `json:"favourablePeriods"`
}

// --- Kuja / Chovva Dosha ---

func analyzeKujaDosha(lagnaRashi, moonRashi int, byID map[string]PlanetPosition) KujaDoshaReport {
	mars, ok := byID["mars"]
	if !ok {
		return KujaDoshaReport{Severity: "Nil", Summary: "Mars position unavailable."}
	}

	isDoshaHouse := func(h int) bool {
		return h == 1 || h == 2 || h == 4 || h == 7 || h == 8 || h == 12
	}

	hLagna := mars.House
	hMoon := ((mars.Rashi - moonRashi + 12) % 12) + 1
	hVenus := 0
	if venus, hasV := byID["venus"]; hasV {
		hVenus = ((mars.Rashi - venus.Rashi + 12) % 12) + 1
	}

	fromLagna := isDoshaHouse(hLagna)
	fromMoon := isDoshaHouse(hMoon)
	fromVenus := hVenus > 0 && isDoshaHouse(hVenus)

	var cancellations []string
	var cancellationKeys []string
	// Classic Kuja Dosha Bhanga (Cancellation) rules
	if mars.Dignity == "Own Sign" || mars.Dignity == "Exalted" {
		cancellations = append(cancellations, fmt.Sprintf("Mars is in %s (%s)", mars.Dignity, mars.RashiName))
		cancellationKeys = append(cancellationKeys, "ownOrExalted")
	}
	if mars.Rashi == 5 || mars.Rashi == 11 {
		cancellations = append(cancellations, fmt.Sprintf("Mars occupies %s (classic exemption)", mars.RashiName))
		cancellationKeys = append(cancellationKeys, "leoOrAquarius")
	}
	if hLagna == 2 && (mars.Rashi == 3 || mars.Rashi == 6) {
		cancellations = append(cancellations, "Mars in 2nd house in Gemini or Virgo")
		cancellationKeys = append(cancellationKeys, "h2GemVir")
	}
	if hLagna == 4 && (mars.Rashi == 1 || mars.Rashi == 8) {
		cancellations = append(cancellations, "Mars in 4th house in Aries or Scorpio")
		cancellationKeys = append(cancellationKeys, "h4AriSco")
	}
	if hLagna == 7 && (mars.Rashi == 4 || mars.Rashi == 10) {
		cancellations = append(cancellations, "Mars in 7th house in Cancer or Capricorn")
		cancellationKeys = append(cancellationKeys, "h7CanCap")
	}
	if hLagna == 8 && (mars.Rashi == 9 || mars.Rashi == 12) {
		cancellations = append(cancellations, "Mars in 8th house in Sagittarius or Pisces")
		cancellationKeys = append(cancellationKeys, "h8SagPis")
	}
	if hLagna == 12 && (mars.Rashi == 2 || mars.Rashi == 7) {
		cancellations = append(cancellations, "Mars in 12th house in Taurus or Libra")
		cancellationKeys = append(cancellationKeys, "h12TauLib")
	}
	if lagnaRashi == 4 || lagnaRashi == 5 {
		cancellations = append(cancellations, "Cancer or Leo Ascendant (Mars is Yogakaraka)")
		cancellationKeys = append(cancellationKeys, "cancerLeoLagna")
	}
	if jup, hasJup := byID["jupiter"]; hasJup {
		diffJup := ((mars.Rashi - jup.Rashi + 12) % 12) + 1
		if diffJup == 1 || diffJup == 5 || diffJup == 7 || diffJup == 9 {
			cancellations = append(cancellations, "Benefic aspect/conjunction of Jupiter on Mars")
			cancellationKeys = append(cancellationKeys, "jupiterAspect")
		}
	}
	if moon, hasMoon := byID["moon"]; hasMoon {
		if mars.Rashi == moon.Rashi {
			cancellations = append(cancellations, "Mars conjunct Moon (Chandra-Mangala mitigation)")
			cancellationKeys = append(cancellationKeys, "moonConjunct")
		}
	}

	rawCount := 0
	if fromLagna {
		rawCount++
	}
	if fromMoon {
		rawCount++
	}
	if fromVenus {
		rawCount++
	}

	present := rawCount > 0 && len(cancellations) == 0
	severity := "Nil"
	switch {
	case rawCount == 0:
		severity = "Nil"
	case len(cancellations) > 0:
		severity = "Cancelled"
	case rawCount >= 2 || (fromLagna && (hLagna == 7 || hLagna == 8)):
		severity = "Severe"
	case fromLagna || fromMoon:
		severity = "Moderate"
	default:
		severity = "Mild"
	}

	summary := "No Kuja/Chovva Dosha detected from Lagna, Moon, or Venus."
	if rawCount > 0 {
		if len(cancellations) > 0 {
			summary = fmt.Sprintf("Kuja Dosha indicated (Lagna H%d, Moon H%d, Venus H%d) but cancelled due to classical Bhanga rules.", hLagna, hMoon, hVenus)
		} else {
			summary = fmt.Sprintf("%s Kuja/Chovva Dosha present (Mars in H%d from Lagna, H%d from Moon, H%d from Venus).", severity, hLagna, hMoon, hVenus)
		}
	}

	remedies := []string{
		"Recite Subrahmanya Ashtakam or Hanuman Chalisa on Tuesdays.",
		"Practice patience and transparent communication in partnerships.",
		"Perform Kuja Shanti or donate red lentils/coral-colored items on Tuesdays if advised.",
	}

	return KujaDoshaReport{
		Present:          present,
		Severity:         severity,
		FromLagna:        fromLagna,
		LagnaHouse:       hLagna,
		FromMoon:         fromMoon,
		MoonHouse:        hMoon,
		FromVenus:        fromVenus,
		VenusHouse:       hVenus,
		Cancellations:    cancellations,
		CancellationKeys: cancellationKeys,
		Summary:          summary,
		Remedies:         remedies,
	}
}

// --- Yogas & Doshas Detection ---

var kaalSarpTypes = [12]string{
	"Anant", "Kulik", "Vasuki", "Shankhpal", "Padma", "Mahapadma",
	"Takshak", "Karkotak", "Shankhachud", "Ghatak", "Vishdhar", "Sheshnag",
}

func detectYogasAndDoshas(
	lagnaRashi int,
	moonRashi int,
	planets []PlanetPosition,
	nowUTC time.Time,
) ([]YogaDoshaItem, KujaDoshaReport) {
	byID := make(map[string]PlanetPosition, len(planets))
	for _, p := range planets {
		byID[p.ID] = p
	}

	var items []YogaDoshaItem

	// 1. Gajakesari Yoga
	jup, hasJup := byID["jupiter"]
	moon, hasMoon := byID["moon"]
	if hasJup && hasMoon {
		diff := ((jup.Rashi - moon.Rashi + 12) % 12) + 1
		isGK := diff == 1 || diff == 4 || diff == 7 || diff == 10
		status := "Not Present"
		if isGK {
			status = fmt.Sprintf("Present (Jupiter in %dth from Moon)", diff)
		}
		items = append(items, YogaDoshaItem{
			ID:          "gajakesari",
			Name:        "Gajakesari Yoga",
			Category:    "Yoga",
			Present:     isGK,
			Status:      status,
			StatusKey:   map[bool]string{true: "present", false: "notPresent"}[isGK],
			Params:      []string{fmt.Sprintf("%d", diff)},
			Description: "Formed when Jupiter occupies a Kendra (1st, 4th, 7th, or 10th) from the Moon; bestows wisdom, respect, and enduring prosperity.",
			Remedy:      "Strengthen Jupiter through Thursday charity, mentoring, and Vishnu/Brihaspati worship.",
		})
	}

	// 2. Budhaditya Yoga
	sun, hasSun := byID["sun"]
	mer, hasMer := byID["mercury"]
	if hasSun && hasMer {
		isBA := sun.Rashi == mer.Rashi
		status := "Not Present"
		if isBA {
			status = fmt.Sprintf("Present in House %d (%s)", sun.House, sun.RashiName)
		}
		items = append(items, YogaDoshaItem{
			ID:          "budhaditya",
			Name:        "Budhaditya Yoga",
			Category:    "Yoga",
			Present:     isBA,
			Status:      status,
			StatusKey:   map[bool]string{true: "present", false: "notPresent"}[isBA],
			Params:      []string{fmt.Sprintf("%d", sun.House), fmt.Sprintf("%d", sun.Rashi)},
			Description: "Conjunction of Surya and Budha sharpens intellect, analytical clarity, eloquence, and administrative skill.",
			Remedy:      "Offer morning Arghya to Surya and chant Budha/Vishnu mantras on Wednesdays.",
		})
	}

	// 3. Pancha Mahapurusha Yoga
	var mahaNames []string
	mahaTitles := map[string]string{
		"mars": "Ruchaka", "mercury": "Bhadra", "jupiter": "Hamsa", "venus": "Malavya", "saturn": "Sasha",
	}
	for id, title := range mahaTitles {
		if p, ok := byID[id]; ok {
			isKendra := p.House == 1 || p.House == 4 || p.House == 7 || p.House == 10
			isStrong := p.Dignity == "Exalted" || p.Dignity == "Own Sign"
			if isKendra && isStrong {
				mahaNames = append(mahaNames, fmt.Sprintf("%s (%s)", title, p.Name))
			}
		}
	}
	hasMaha := len(mahaNames) > 0
	mahaStatus := "Not Present"
	if hasMaha {
		mahaStatus = "Present: " + joinStrings(mahaNames, ", ")
	}
	items = append(items, YogaDoshaItem{
		ID:          "pancha_mahapurusha",
		Name:        "Pancha Mahapurusha Yoga",
		Category:    "Yoga",
		Present:     hasMaha,
		Status:      mahaStatus,
		StatusKey:   map[bool]string{true: "present", false: "notPresent"}[hasMaha],
		Params:      mahaNames,
		Description: "Formed when Mars, Mercury, Jupiter, Venus, or Saturn occupies a Kendra in its Own or Exalted sign, conferring leadership and distinction.",
		Remedy:      "Cultivate the virtues of the activating Graha through ethical leadership and discipline.",
	})

	// 4. Raj Yoga & Dhana Yoga
	lord1 := rashiLords[lagnaRashi-1]
	lord5 := rashiLords[(lagnaRashi+4-1)%12]
	lord9 := rashiLords[(lagnaRashi+8-1)%12]
	lord2 := rashiLords[(lagnaRashi+1-1)%12]
	lord11 := rashiLords[(lagnaRashi+10-1)%12]

	isRaj, isDhana := false, false
	for _, p := range planets {
		inKendra := p.House == 1 || p.House == 4 || p.House == 7 || p.House == 10
		inTrikona := p.House == 1 || p.House == 5 || p.House == 9
		if (p.Name == lord5 || p.Name == lord9) && inKendra {
			isRaj = true
		}
		if p.Name == lord1 && inTrikona {
			isRaj = true
		}
		if (p.Name == lord2 || p.Name == lord11) && (inKendra || inTrikona) {
			isDhana = true
		}
	}
	rajStatus := "Moderate / Potential"
	if isRaj {
		rajStatus = "Present (Trikona-Kendra Sambandha)"
	}
	items = append(items, YogaDoshaItem{
		ID:          "raj_yoga",
		Name:        "Raj Yoga",
		Category:    "Yoga",
		Present:     isRaj,
		Status:      rajStatus,
		StatusKey:   map[bool]string{true: "present", false: "potential"}[isRaj],
		Description: "Links lords of Trines (1st, 5th, 9th) with Quadrants (1st, 4th, 7th, 10th), supporting rise in status, authority, and recognition.",
		Remedy:      "Honor your Ishta Devata and maintain dharmic conduct to activate Raj Yoga fruits.",
	})

	dhanaStatus := "Balanced"
	if isDhana {
		dhanaStatus = "Present (2nd/11th Lord well-placed)"
	}
	items = append(items, YogaDoshaItem{
		ID:          "dhana_yoga",
		Name:        "Dhana Yoga",
		Category:    "Yoga",
		Present:     isDhana,
		Status:      dhanaStatus,
		StatusKey:   map[bool]string{true: "present", false: "balanced"}[isDhana],
		Description: "Activated when lords of wealth (2nd and 11th houses) connect favorably with Kendra or Trikona houses.",
		Remedy:      "Practice regular charity (Dana) and recite Sri Suktam or Kanakadhara Stotram on Fridays.",
	})

	// 5. Neecha Bhanga Raj Yoga
	var nbPlanets []string
	for _, p := range planets {
		if p.Dignity == "Debilitated" {
			signLordName := rashiLords[p.Rashi-1]
			var signLord PlanetPosition
			for _, cand := range planets {
				if cand.Name == signLordName {
					signLord = cand
					break
				}
			}
			slFromLagna := signLord.House == 1 || signLord.House == 4 || signLord.House == 7 || signLord.House == 10
			slFromMoon := false
			if hasMoon {
				dm := ((signLord.Rashi - moon.Rashi + 12) % 12) + 1
				slFromMoon = dm == 1 || dm == 4 || dm == 7 || dm == 10
			}
			if slFromLagna || slFromMoon || p.House == 1 || p.House == 4 || p.House == 7 || p.House == 10 {
				nbPlanets = append(nbPlanets, p.Name)
			}
		}
	}
	hasNB := len(nbPlanets) > 0
	nbStatus := "Not Applicable / Not Present"
	if hasNB {
		nbStatus = "Present (" + joinStrings(nbPlanets, ", ") + ")"
	}
	items = append(items, YogaDoshaItem{
		ID:          "neecha_bhanga",
		Name:        "Neecha Bhanga Raj Yoga",
		Category:    "Yoga",
		Present:     hasNB,
		Status:      nbStatus,
		StatusKey:   map[bool]string{true: "present", false: "notPresent"}[hasNB],
		Params:      nbPlanets,
		Description: "Cancellation of planetary debilitation through Kendra placement of its dispositor, turning initial struggles into remarkable success.",
		Remedy:      "Persevere through early obstacles; propitiate the dispositor planet.",
	})

	// 6. Kuja / Chovva Dosha
	kujaReport := analyzeKujaDosha(lagnaRashi, moonRashi, byID)
	items = append(items, YogaDoshaItem{
		ID:          "kuja_dosha",
		Name:        "Kuja (Chovva / Manglik) Dosha",
		Category:    "Dosha",
		Present:     kujaReport.Present,
		Severity:    kujaReport.Severity,
		Status:      kujaReport.Summary,
		StatusKey:   kujaReport.Severity,
		Description: "Occurs when Mars occupies houses 1, 2, 4, 7, 8, or 12 from Lagna, Moon, or Venus; evaluated with classical cancellation rules.",
		Remedy:      joinStrings(kujaReport.Remedies, " "),
	})

	// 7. Kaal Sarp Dosha
	rahu, hasRahu := byID["rahu"]
	ketu, hasKetu := byID["ketu"]
	if hasRahu && hasKetu {
		allArc1, allArc2 := true, true
		for _, id := range []string{"sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn"} {
			p := byID[id]
			if !isBetweenArc(p.Longitude, rahu.Longitude, ketu.Longitude) {
				allArc1 = false
			}
			if !isBetweenArc(p.Longitude, ketu.Longitude, rahu.Longitude) {
				allArc2 = false
			}
		}
		isKS := allArc1 || allArc2
		ksStatus := "Not Present"
		ksType := kaalSarpTypes[(rahu.House-1)%12]
		if isKS {
			ksStatus = fmt.Sprintf("Present (%s Kaal Sarp Yoga — Rahu in H%d)", ksType, rahu.House)
		}
		items = append(items, YogaDoshaItem{
			ID:          "kaal_sarp",
			Name:        "Kaal Sarp Dosha",
			Category:    "Dosha",
			Present:     isKS,
			Status:      ksStatus,
			StatusKey:   map[bool]string{true: "present", false: "notPresent"}[isKS],
			Params:      []string{ksType, fmt.Sprintf("%d", rahu.House)},
			Description: "Occurs when all seven classical planets lie on one side of the Rahu–Ketu axis; emphasizes karmic focus and spiritual resilience.",
			Remedy:      "Recite Maha Mrityunjaya Mantra or Rahu-Ketu Stotra; perform Sarpa Bali / Nagapratishtha prayers if needed.",
		})
	}

	// 8. Shani Sade Sati
	nowJD := julianDay(nowUTC)
	satTransitSid := norm360(saturnTropicalLongitude(nowJD) - lahiriAyanamsa(nowJD))
	satTransitRashi := int(math.Floor(satTransitSid/30.0)) + 1
	rel := ((satTransitRashi - moonRashi + 12) % 12) + 1
	var sadeStatus, sadeKey string
	isSade := false
	switch rel {
	case 12:
		isSade = true
		sadeKey = "phase1"
		sadeStatus = "Active — 1st Phase (Rising, Saturn in 12th from Moon)"
	case 1:
		isSade = true
		sadeKey = "phase2"
		sadeStatus = "Active — 2nd Phase (Peak, Saturn over Natal Moon)"
	case 2:
		isSade = true
		sadeKey = "phase3"
		sadeStatus = "Active — 3rd Phase (Setting, Saturn in 2nd from Moon)"
	default:
		sadeKey = "notActive"
		sadeStatus = fmt.Sprintf("Not Active (Transit Saturn in %s)", rashiNames[satTransitRashi-1])
	}
	items = append(items, YogaDoshaItem{
		ID:          "sade_sati",
		Name:        "Shani Sade Sati",
		Category:    "Dosha",
		Present:     isSade,
		Status:      sadeStatus,
		StatusKey:   sadeKey,
		Params:      []string{fmt.Sprintf("%d", satTransitRashi)},
		Description: "7.5-year Saturn transit across the 12th, 1st, and 2nd signs from Natal Moon, refining discipline, humility, and maturity.",
		Remedy:      "Light a sesame oil lamp on Saturdays, chant Shani Stotram or Hanuman Chalisa, and serve the needy.",
	})

	// 9. Pitra Dosha
	isPitra := false
	var pitraReasons []string
	if hasSun && hasRahu && sun.Rashi == rahu.Rashi {
		isPitra = true
		pitraReasons = append(pitraReasons, "Sun conjunct Rahu")
	}
	if hasSun && hasKetu && sun.Rashi == ketu.Rashi {
		isPitra = true
		pitraReasons = append(pitraReasons, "Sun conjunct Ketu")
	}
	if hasRahu && rahu.House == 9 {
		isPitra = true
		pitraReasons = append(pitraReasons, "Rahu in 9th house")
	}
	if sat, hasSat := byID["saturn"]; hasSat && hasSun && sat.Rashi == sun.Rashi {
		isPitra = true
		pitraReasons = append(pitraReasons, "Sun conjunct Saturn")
	}
	pitraStatus := "Not Present"
	if isPitra {
		pitraStatus = "Present (" + joinStrings(pitraReasons, ", ") + ")"
	}
	items = append(items, YogaDoshaItem{
		ID:          "pitra_dosha",
		Name:        "Pitra Dosha",
		Category:    "Dosha",
		Present:     isPitra,
		Status:      pitraStatus,
		StatusKey:   map[bool]string{true: "present", false: "notPresent"}[isPitra],
		Params:      pitraReasons,
		Description: "Indicates ancestral karmic obligations when Surya or the 9th house is afflicted by Rahu, Ketu, or Saturn.",
		Remedy:      "Perform Shraddha / Til Tarpan on Amavasya, respect elders, and feed crows or cows.",
	})

	return items, kujaReport
}

// --- Kerala Jathakam & Extended Panchangam ---

var malayalamMonths = [12]string{
	"Medam", "Edavam", "Mithunam", "Karkidakam",
	"Chingam", "Kanni", "Thulam", "Vrischikam",
	"Dhanu", "Makaram", "Kumbham", "Meenam",
}

var dinamMalayalam = map[time.Weekday]string{
	time.Sunday:    "Njayar (Ravivara)",
	time.Monday:    "Thingal (Somavara)",
	time.Tuesday:   "Chovva (Mangalavara)",
	time.Wednesday: "Budhan (Budhavara)",
	time.Thursday:  "Vyazham (Guruvara)",
	time.Friday:    "Velli (Shukravara)",
	time.Saturday:  "Shani (Shanivara)",
}

var nakshatraPakshi = [27]string{
	"Pullu (Vulture)", "Pullu (Vulture)", "Pullu (Vulture)", "Pullu (Vulture)", "Pullu (Vulture)",
	"Kozhi (Cock)", "Kozhi (Cock)", "Kozhi (Cock)", "Kozhi (Cock)", "Kozhi (Cock)", "Kozhi (Cock)",
	"Kaka (Crow)", "Kaka (Crow)", "Kaka (Crow)", "Kaka (Crow)", "Kaka (Crow)", "Kaka (Crow)",
	"Mayil (Peacock)", "Mayil (Peacock)", "Mayil (Peacock)", "Mayil (Peacock)", "Mayil (Peacock)",
	"Chakoram (Owl)", "Chakoram (Owl)", "Chakoram (Owl)", "Chakoram (Owl)", "Chakoram (Owl)",
}

var nakshatraDevata = [27]string{
	"Ashwini Kumaras", "Yama", "Agni", "Brahma", "Soma (Chandra)", "Rudra",
	"Aditi", "Brihaspati", "Sarpa (Nagas)", "Pitris", "Bhaga", "Aryama",
	"Savita (Surya)", "Tvashta", "Vayu", "Indragni", "Mitra", "Indra",
	"Nirriti", "Apah", "Vishwadevas", "Vishnu", "Ashta Vasus", "Varuna",
	"Aja Ekapada", "Ahir Budhnya", "Pushan",
}

var nakshatraGothram = [27]string{
	"Marichi", "Vasishtha", "Angiras", "Atri", "Pulastya", "Pulaha",
	"Kratu", "Marichi", "Vasishtha", "Angiras", "Atri", "Pulastya",
	"Pulaha", "Kratu", "Marichi", "Vasishtha", "Angiras", "Atri",
	"Pulastya", "Pulaha", "Kratu", "Marichi", "Vasishtha", "Angiras",
	"Atri", "Pulastya", "Pulaha",
}

var nakshatraBhutham = [27]string{
	"Prithvi (Earth)", "Prithvi (Earth)", "Prithvi (Earth)", "Prithvi (Earth)", "Prithvi (Earth)",
	"Jala (Water)", "Jala (Water)", "Jala (Water)", "Jala (Water)", "Jala (Water)", "Jala (Water)",
	"Agni (Fire)", "Agni (Fire)", "Agni (Fire)", "Agni (Fire)", "Agni (Fire)", "Agni (Fire)",
	"Vayu (Air)", "Vayu (Air)", "Vayu (Air)", "Vayu (Air)", "Vayu (Air)",
	"Akasha (Ether)", "Akasha (Ether)", "Akasha (Ether)", "Akasha (Ether)", "Akasha (Ether)",
}

func computeKeralaPanchanga(
	jd float64,
	localDT time.Time,
	tz *time.Location,
	lat, lon float64,
	sunSid, moonSid float64,
	panchanga PanchangaInfo,
	avakhada AvakhadaInfo,
) KeralaPanchanga {
	// Kollavarsham (Malayalam Era): Sun in Mesha (Rashi 1) = Medam, Leo (Rashi 5) = Chingam
	sunRashi := int(sunSid/30.0) + 1
	if sunRashi > 12 {
		sunRashi = 12
	}
	malMonth := malayalamMonths[sunRashi-1]
	malDay := int(math.Mod(sunSid, 30.0)) + 1

	// Kollam Era starts at Chingam (Sun in Leo = Rashi 5, ~mid-August)
	malYear := localDT.Year() - 825
	if sunRashi >= 5 && localDT.Month() >= time.August {
		malYear = localDT.Year() - 824
	}
	// If Jan..Apr (Sun in Sagittarius..Aries before Vishu/or after Chingam): year - 825
	if localDT.Month() >= time.September && sunRashi >= 5 {
		malYear = localDT.Year() - 824
	}

	nakSpan := 360.0 / 27.0
	nakIdx := panchanga.Nakshatra - 1
	startLon := float64(nakIdx) * nakSpan
	endLon := float64(nakIdx+1) * nakSpan

	nakStartJD := findMoonCrossingJD(jd, startLon, -1)
	nakEndJD := findMoonCrossingJD(jd, endLon, 1)

	sunrise, sunset := computeSunriseSunset(localDT, tz, lat, lon)

	return KeralaPanchanga{
		Kollavarsham:      fmt.Sprintf("%d %s %d", malYear, malMonth, malDay),
		MalayalamYear:     malYear,
		MalayalamMonth:    malMonth,
		MalayalamMonthIdx: sunRashi,
		MalayalamDay:      malDay,
		WeekdayIdx:        int(localDT.Weekday()),
		Dinam:             panchanga.Vara,
		DinamMalayalam:    dinamMalayalam[localDT.Weekday()],
		Nakshatra:         panchanga.NakshatraName,
		NakshatraIdx:      panchanga.Nakshatra,
		Pada:              panchanga.Pada,
		NakshatraStart: jdToLocalTime(nakStartJD, tz).Format("2006-01-02 15:04"),
		NakshatraEnd:   jdToLocalTime(nakEndJD, tz).Format("2006-01-02 15:04"),
		Tithi:          panchanga.TithiName,
		Paksham:        panchanga.Paksha,
		Yogam:          panchanga.YogaName,
		Karanam:        panchanga.KaranaName,
		Gana:           avakhada.Gana,
		Yoni:           avakhada.Yoni,
		Pakshi:         nakshatraPakshi[nakIdx],
		Devata:         nakshatraDevata[nakIdx],
		Mrigam:         avakhada.Yoni,
		Gothram:        nakshatraGothram[nakIdx],
		Bhutham:        nakshatraBhutham[nakIdx],
		Sunrise:        sunrise,
		Sunset:         sunset,
	}
}

func findMoonCrossingJD(refJD, targetSidLon float64, dir int) float64 {
	moonSid := func(j float64) float64 {
		return norm360(moonTropicalLongitude(j) - lahiriAyanamsa(j))
	}
	// Moon moves ~13.176 deg/day; initial guess within 1.2 days
	cur := moonSid(refJD)
	diff := wrap180(targetSidLon - cur)
	if dir < 0 && diff > 0 {
		diff -= 360.0
	}
	if dir > 0 && diff < 0 {
		diff += 360.0
	}
	jdGuess := refJD + diff/13.176358
	for i := 0; i < 6; i++ {
		errDeg := wrap180(targetSidLon - moonSid(jdGuess))
		jdGuess += errDeg / 13.176358
	}
	return jdGuess
}

func jdToLocalTime(jd float64, tz *time.Location) time.Time {
	unixSec := (jd - 2440587.5) * 86400.0
	return time.Unix(int64(math.Round(unixSec)), 0).In(tz)
}

func computeSunriseSunset(localDT time.Time, tz *time.Location, latDeg, lonDeg float64) (string, string) {
	noonLocal := time.Date(localDT.Year(), localDT.Month(), localDT.Day(), 12, 0, 0, 0, tz)
	jdNoon := julianDay(noonLocal.UTC())
	t := (jdNoon - 2451545.0) / 36525.0

	// Sun declination & equation of time (Meeus)
	l0 := norm360(280.46646 + 36000.76983*t) * deg2rad
	m := norm360(357.52911 + 35999.05029*t) * deg2rad
	e := 0.016708634 - 0.000042037*t
	eps := meanObliquity(t) * deg2rad

	y := math.Tan(eps / 2.0)
	y *= y
	eqTimeMin := 4.0 * rad2deg * (y*math.Sin(2*l0) - 2*e*math.Sin(m) + 4*e*y*math.Sin(m)*math.Cos(2*l0) - 0.5*y*y*math.Sin(4*l0) - 1.25*e*e*math.Sin(2*m))

	sunLon := sunTropicalLongitude(jdNoon) * deg2rad
	decl := math.Asin(math.Sin(eps) * math.Sin(sunLon))

	latRad := latDeg * deg2rad
	zenith := 90.833 * deg2rad
	cosH := (math.Cos(zenith)/(math.Cos(latRad)*math.Cos(decl)) - math.Tan(latRad)*math.Tan(decl))
	if cosH > 1.0 || cosH < -1.0 {
		return "--:--", "--:--"
	}
	hourAngleDeg := math.Acos(cosH) * rad2deg

	_, offsetSec := noonLocal.Zone()
	tzHours := float64(offsetSec) / 3600.0
	solarNoonMin := 720.0 - 4.0*lonDeg - eqTimeMin + tzHours*60.0
	sunriseMin := solarNoonMin - 4.0*hourAngleDeg
	sunsetMin := solarNoonMin + 4.0*hourAngleDeg

	formatMin := func(mins float64) string {
		mInt := int(math.Round(mins))
		mInt = ((mInt % 1440) + 1440) % 1440
		return fmt.Sprintf("%02d:%02d", mInt/60, mInt%60)
	}
	return formatMin(sunriseMin), formatMin(sunsetMin)
}

// --- Gochara (Transits) & Favourable Periods ---

func computeGocharaReport(moonRashi int, nowUTC time.Time, dasha DashaTimeline, avakhada AvakhadaInfo) GocharaReport {
	nowJD := julianDay(nowUTC)
	ayan := lahiriAyanamsa(nowJD)

	type transitSpec struct {
		name string
		calc func(float64) float64
		fav  map[int]bool
	}
	specs := []transitSpec{
		{
			name: "Jupiter",
			calc: jupiterTropicalLongitude,
			fav:  map[int]bool{2: true, 5: true, 7: true, 9: true, 11: true},
		},
		{
			name: "Saturn",
			calc: saturnTropicalLongitude,
			fav:  map[int]bool{3: true, 6: true, 11: true},
		},
		{
			name: "Rahu",
			calc: rahuTropicalLongitude,
			fav:  map[int]bool{3: true, 6: true, 11: true},
		},
		{
			name: "Ketu",
			calc: func(j float64) float64 { return norm360(rahuTropicalLongitude(j) + 180.0) },
			fav:  map[int]bool{3: true, 6: true, 11: true},
		},
	}

	transits := make([]GocharaItem, 0, len(specs))
	for _, sp := range specs {
		sid := norm360(sp.calc(nowJD) - ayan)
		tRashi := int(sid/30.0) + 1
		if tRashi > 12 {
			tRashi = 12
		}
		h := ((tRashi - moonRashi + 12) % 12) + 1
		fav := sp.fav[h]
		status := "Challenging / Mixed"
		if fav {
			status = "Favourable"
		}
		pred := gocharaPrediction(sp.name, h, fav)
		transits = append(transits, GocharaItem{
			Planet:           sp.name,
			TransitRashi:     tRashi,
			TransitRashiName: rashiNames[tRashi-1],
			HouseFromMoon:    h,
			Favourable:       fav,
			Status:           status,
			Prediction:       pred,
		})
	}

	var favPeriods []FavourablePeriod
	favPeriods = append(favPeriods, FavourablePeriod{
		Kind:        "dasha",
		Planet:      dasha.CurrentMahadasha,
		Title:       fmt.Sprintf("Active %s Mahadasha", dasha.CurrentMahadasha),
		Timeframe:   fmt.Sprintf("%s → %s", dasha.CurrentMahadasha, dasha.CurrentAntardasha),
		Nature:      "Dasha Window",
		Description: fmt.Sprintf("Current %s–%s–%s period; align major decisions with %s (%s).", dasha.CurrentMahadasha, dasha.CurrentAntardasha, dasha.CurrentPratyantardasha, avakhada.LuckyDay, avakhada.LuckyColor),
	})

	for _, t := range transits {
		if t.Favourable {
			favPeriods = append(favPeriods, FavourablePeriod{
				Kind:        "gochara",
				Planet:      t.Planet,
				House:       t.HouseFromMoon,
				Title:       fmt.Sprintf("Favourable %s Gochara (H%d from Moon)", t.Planet, t.HouseFromMoon),
				Timeframe:   nowUTC.Format("2006-01"),
				Nature:      "Planetary Transit",
				Description: t.Prediction,
			})
		}
	}

	favPeriods = append(favPeriods, FavourablePeriod{
		Kind:        "nitya",
		Title:       "Auspicious Weekday & Gemstone Alignment",
		Timeframe:   avakhada.LuckyDay,
		Nature:      "Nitya Anukoola",
		Description: fmt.Sprintf("Lucky Day: %s | Lucky Number: %d | Gemstone: %s", avakhada.LuckyDay, avakhada.LuckyNumber, avakhada.LuckyStone),
	})

	return GocharaReport{
		ReferenceDate:      nowUTC.Format("2006-01-02"),
		NatalMoonRashi:     moonRashi,
		NatalMoonRashiName: rashiNames[moonRashi-1],
		Transits:           transits,
		FavourablePeriods:  favPeriods,
	}
}

func gocharaPrediction(planet string, house int, fav bool) string {
	switch planet {
	case "Jupiter":
		if fav {
			return fmt.Sprintf("Jupiter in house %d from Moon brings growth, wisdom, financial ease, and auspicious support.", house)
		}
		return fmt.Sprintf("Jupiter in house %d from Moon calls for measured optimism, careful budgeting, and spiritual steadiness.", house)
	case "Saturn":
		if fav {
			return fmt.Sprintf("Saturn in house %d from Moon rewards disciplined effort with career stability and gains.", house)
		}
		return fmt.Sprintf("Saturn in house %d from Moon tests patience and routines; steady perseverance brings long-term strength.", house)
	case "Rahu":
		if fav {
			return fmt.Sprintf("Rahu in house %d from Moon favors bold initiatives, innovation, and overcoming competition.", house)
		}
		return fmt.Sprintf("Rahu in house %d from Moon advises clarity in decisions and avoiding impulsive risks.", house)
	default: // Ketu
		if fav {
			return fmt.Sprintf("Ketu in house %d from Moon supports intuition, research, and decisive detachment from obstacles.", house)
		}
		return fmt.Sprintf("Ketu in house %d from Moon encourages inward reflection and mindful health care.", house)
	}
}

func isBetweenArc(lon, start, end float64) bool {
	span := norm360(end - start)
	pos := norm360(lon - start)
	return pos <= span
}

func joinStrings(parts []string, sep string) string {
	out := ""
	for i, p := range parts {
		if i > 0 {
			out += sep
		}
		out += p
	}
	return out
}
