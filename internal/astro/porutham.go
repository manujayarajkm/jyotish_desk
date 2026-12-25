package astro

import (
	"math"
	"time"

	"jyotishdesk/internal/geo"
)

// PoruthamInput represents birth details for both Bride and Groom.
type PoruthamInput struct {
	Bride    BirthInput `json:"bride"`
	Groom    BirthInput `json:"groom"`
	Language string     `json:"language"`
}

// PoruthamPersonSummary holds key natal details and D1 chart for Bride or Groom.
type PoruthamPersonSummary struct {
	Name          string    `json:"name"`
	Date          string    `json:"date"`
	Time          string    `json:"time"`
	Place         string    `json:"place"`
	Rashi         int       `json:"rashi"`
	RashiLord     string    `json:"rashiLord"`
	Nakshatra     int       `json:"nakshatra"`
	Pada          int       `json:"pada"`
	Gana          string    `json:"gana"`
	Yoni          string    `json:"yoni"`
	RajjuGroup    string    `json:"rajjuGroup"`
	D1Chart       ChartData `json:"d1Chart"`
}

// PoruthamItem represents one of the 10 Kerala Dashakoot Poruthams.
type PoruthamItem struct {
	ID         string  `json:"id"`
	Key        string  `json:"key"`
	LifeArea   string  `json:"lifeArea"`
	BrideValue string  `json:"brideValue"`
	GroomValue string  `json:"groomValue"`
	Points     float64 `json:"points"` // 0, 0.5, or 1
	MaxPoints  float64 `json:"maxPoints"`
	StatusKey  string  `json:"statusKey"` // "uttamam" | "madhyamam" | "unsatisfactory"
}

// KujaComparison compares Kuja / Chovva Dosha between Bride and Groom.
type KujaComparison struct {
	Bride      KujaDoshaReport `json:"bride"`
	Groom      KujaDoshaReport `json:"groom"`
	VerdictKey string          `json:"verdictKey"` // "compatible" | "cancellable" | "mismatch"
}

// PapaPlanetRow records a single planet's malefic house placements from Lagna, Moon, and Venus.
type PapaPlanetRow struct {
	Planet     string `json:"planet"`
	LagnaHouse int    `json:"lagnaHouse"`
	LagnaPoint int    `json:"lagnaPoint"`
	MoonHouse  int    `json:"moonHouse"`
	MoonPoint  int    `json:"moonPoint"`
	VenusHouse int    `json:"venusHouse"`
	VenusPoint int    `json:"venusPoint"`
	Total      int    `json:"total"`
}

// PapaPersonScore holds the complete Papasamyam breakdown for one person.
type PapaPersonScore struct {
	Rows       []PapaPlanetRow `json:"rows"`
	TotalScore int             `json:"totalScore"`
}

// PapasamyamReport compares malefic balance between Bride and Groom.
type PapasamyamReport struct {
	Bride      PapaPersonScore `json:"bride"`
	Groom      PapaPersonScore `json:"groom"`
	VerdictKey string          `json:"verdictKey"` // "balanced" | "favourable" | "unfavourable"
}

// DashaSandhiConflict represents a Mahadasha transition pair falling within 12 months.
type DashaSandhiConflict struct {
	BrideLord string `json:"brideLord"`
	BrideDate string `json:"brideDate"`
	GroomLord string `json:"groomLord"`
	GroomDate string `json:"groomDate"`
	GapMonths int    `json:"gapMonths"`
}

// DashaSandhiReport holds Vimshottari Dasha Sandhi comparison between Bride and Groom.
type DashaSandhiReport struct {
	BrideBalance DashaBalance          `json:"brideBalance"`
	GroomBalance DashaBalance          `json:"groomBalance"`
	Conflicts    []DashaSandhiConflict `json:"conflicts"`
	StatusKey    string                `json:"statusKey"` // "satisfactory" | "unsatisfactory"
}

// PoruthamSummary holds final compatibility verdict keys.
type PoruthamSummary struct {
	NakshatraStatusKey string `json:"nakshatraStatusKey"` // "uttamam" | "madhyamam" | "unsatisfactory"
	PapasamyamKey      string `json:"papasamyamKey"`
	DashaSandhiKey     string `json:"dashaSandhiKey"`
	KujaDoshaKey       string `json:"kujaDoshaKey"`
	RecommendationKey  string `json:"recommendationKey"` // "recommended" | "average" | "not_recommended"
}

// PoruthamResult is the complete Kerala Jathaka Porutham evaluation output.
type PoruthamResult struct {
	SystemKey   string                `json:"systemKey"` // "dashakoot_kerala"
	Bride       PoruthamPersonSummary `json:"bride"`
	Groom       PoruthamPersonSummary `json:"groom"`
	Poruthams   []PoruthamItem        `json:"poruthams"`
	TotalScore  float64               `json:"totalScore"`
	MaxScore    float64               `json:"maxScore"`
	Kuja        KujaComparison        `json:"kuja"`
	Papasamyam  PapasamyamReport      `json:"papasamyam"`
	DashaSandhi DashaSandhiReport     `json:"dashaSandhi"`
	Summary     PoruthamSummary       `json:"summary"`
}

// CheckPorutham computes complete Kerala Dashakoot Jathaka Porutham for Bride and Groom.
func (e *Engine) CheckPorutham(req PoruthamInput, geoStore *geo.Store) (PoruthamResult, error) {
	if req.Language != "" {
		req.Bride.Language = req.Language
		req.Groom.Language = req.Language
	}
	brideRes, err := e.GenerateHoroscope(req.Bride, geoStore)
	if err != nil {
		return PoruthamResult{}, err
	}
	groomRes, err := e.GenerateHoroscope(req.Groom, geoStore)
	if err != nil {
		return PoruthamResult{}, err
	}

	bNak := brideRes.Panchanga.Nakshatra
	gNak := groomRes.Panchanga.Nakshatra
	bRashi := brideRes.MoonSign
	gRashi := groomRes.MoonSign

	brideSummary := PoruthamPersonSummary{
		Name:       brideRes.Input.Name,
		Date:       brideRes.Input.Date,
		Time:       brideRes.Input.Time,
		Place:      brideRes.Location.Place,
		Rashi:      bRashi,
		RashiLord:  rashiLords[bRashi-1],
		Nakshatra:  bNak,
		Pada:       brideRes.Panchanga.Pada,
		Gana:       nakshatraGana[bNak-1],
		Yoni:       nakshatraYoni[bNak-1],
		RajjuGroup: nakshatraRajju[bNak-1],
		D1Chart:    brideRes.Vargas.D1Rashi,
	}
	groomSummary := PoruthamPersonSummary{
		Name:       groomRes.Input.Name,
		Date:       groomRes.Input.Date,
		Time:       groomRes.Input.Time,
		Place:      groomRes.Location.Place,
		Rashi:      gRashi,
		RashiLord:  rashiLords[gRashi-1],
		Nakshatra:  gNak,
		Pada:       groomRes.Panchanga.Pada,
		Gana:       nakshatraGana[gNak-1],
		Yoni:       nakshatraYoni[gNak-1],
		RajjuGroup: nakshatraRajju[gNak-1],
		D1Chart:    groomRes.Vargas.D1Rashi,
	}

	poruthams := computeDashakootPoruthams(bNak, gNak, bRashi, gRashi)
	totalScore := 0.0
	for _, p := range poruthams {
		totalScore += p.Points
	}

	kujaComp := compareKujaDosha(brideRes.KujaDosha, groomRes.KujaDosha)
	papaReport := computePapasamyam(brideRes, groomRes)
	dashaSandhi := computeDashaSandhi(brideRes, groomRes)

	nakStatus := "unsatisfactory"
	if totalScore >= 7.0 {
		nakStatus = "uttamam"
	} else if totalScore >= 5.0 {
		nakStatus = "madhyamam"
	}

	// Final Recommendation combining 10 Poruthams, Rajju/Vedha, Kuja Dosha, Papasamyam, and Dasha Sandhi
	rajjuOK := poruthams[6].Points > 0
	vedhaOK := poruthams[5].Points > 0
	recKey := "not_recommended"
	if totalScore >= 6.5 && rajjuOK && vedhaOK && kujaComp.VerdictKey != "mismatch" && papaReport.VerdictKey != "unfavourable" && dashaSandhi.StatusKey == "satisfactory" {
		recKey = "recommended"
	} else if totalScore >= 4.5 && rajjuOK && kujaComp.VerdictKey != "mismatch" {
		recKey = "average"
	}

	return PoruthamResult{
		SystemKey:   "dashakoot_kerala",
		Bride:       brideSummary,
		Groom:       groomSummary,
		Poruthams:   poruthams,
		TotalScore:  roundTo(totalScore, 1),
		MaxScore:    10.0,
		Kuja:        kujaComp,
		Papasamyam:  papaReport,
		DashaSandhi: dashaSandhi,
		Summary: PoruthamSummary{
			NakshatraStatusKey: nakStatus,
			PapasamyamKey:      papaReport.VerdictKey,
			DashaSandhiKey:     dashaSandhi.StatusKey,
			KujaDoshaKey:       kujaComp.VerdictKey,
			RecommendationKey:  recKey,
		},
	}, nil
}

// --- 10 Kerala Dashakoot Porutham Calculators ---

var nakshatraRajju = [27]string{
	"pada", "kati", "nabhi", "kantha", "siro", "kantha", "nabhi", "kati", "pada",
	"pada", "kati", "nabhi", "kantha", "siro", "kantha", "nabhi", "kati", "pada",
	"pada", "kati", "nabhi", "kantha", "siro", "kantha", "nabhi", "kati", "pada",
}

var hostileYoniPairs = map[string]string{
	"Horse": "Buffalo", "Buffalo": "Horse",
	"Elephant": "Lion", "Lion": "Elephant",
	"Sheep": "Monkey", "Monkey": "Sheep",
	"Serpent": "Mongoose", "Mongoose": "Serpent",
	"Dog": "Deer", "Deer": "Dog",
	"Cat": "Rat", "Rat": "Cat",
	"Cow": "Tiger", "Tiger": "Cow",
}

var vedhaPairs = map[[2]int]bool{
	{1, 18}: true, {2, 17}: true, {3, 16}: true, {4, 15}: true,
	{5, 14}: true, {5, 23}: true, {14, 23}: true,
	{6, 22}: true, {7, 21}: true, {8, 20}: true, {9, 19}: true,
	{10, 27}: true, {11, 26}: true, {12, 25}: true, {13, 24}: true,
}

var vasyaRashiMap = map[int][]int{
	1: {5, 8}, 2: {4, 7}, 3: {6}, 4: {8, 9},
	5: {7}, 6: {3, 12}, 7: {6, 10}, 8: {4},
	9: {12}, 10: {1, 11}, 11: {1}, 12: {10},
}

func statusFromPoints(pts float64) string {
	if pts >= 1.0 {
		return "uttamam"
	}
	if pts >= 0.5 {
		return "madhyamam"
	}
	return "unsatisfactory"
}

func computeDashakootPoruthams(bNak, gNak, bRashi, gRashi int) []PoruthamItem {
	count := ((gNak - bNak + 27) % 27) + 1
	rCount := ((gRashi - bRashi + 12) % 12) + 1

	// 1. Dina Porutham
	rem9 := count % 9
	if rem9 == 0 {
		rem9 = 9
	}
	dinaPts := 0.0
	if rem9 == 2 || rem9 == 4 || rem9 == 6 || rem9 == 8 || rem9 == 9 {
		dinaPts = 1.0
	} else if count == 1 {
		dinaPts = 0.5
	}

	// 2. Gana Porutham
	bGana := nakshatraGana[bNak-1]
	gGana := nakshatraGana[gNak-1]
	ganaPts := 0.0
	if bGana == gGana {
		ganaPts = 1.0
	} else if (bGana == "Deva" && gGana == "Manushya") || (bGana == "Manushya" && gGana == "Deva") || (bGana == "Rakshasa" && gGana == "Manushya") {
		ganaPts = 0.5
	}

	// 3. Mahendra Porutham
	mahPts := 0.0
	if count == 4 || count == 7 || count == 10 || count == 13 || count == 16 || count == 19 || count == 22 || count == 25 {
		mahPts = 1.0
	}

	// 4. Stree Deergha Porutham
	streePts := 0.0
	if count >= 15 {
		streePts = 1.0
	} else if count >= 8 {
		streePts = 0.5
	}

	// 5. Yoni Porutham
	bYoni := nakshatraYoni[bNak-1]
	gYoni := nakshatraYoni[gNak-1]
	yoniPts := 0.5
	if bYoni == gYoni {
		yoniPts = 1.0
	} else if hostileYoniPairs[bYoni] == gYoni {
		yoniPts = 0.0
	}

	// 6. Vedha Porutham
	a, b := bNak, gNak
	if a > b {
		a, b = b, a
	}
	vedhaPts := 1.0
	vedhaVal := "no_vedha"
	if vedhaPairs[[2]int{a, b}] {
		vedhaPts = 0.0
		vedhaVal = "vedha_present"
	}

	// 7. Rajju Porutham
	bRajju := nakshatraRajju[bNak-1]
	gRajju := nakshatraRajju[gNak-1]
	rajjuPts := 1.0
	if bRajju == gRajju {
		rajjuPts = 0.0
	}

	// 8. Rashi Porutham
	rashiPts := 0.0
	if rCount == 1 || rCount == 7 || rCount == 9 || rCount == 10 || rCount == 11 || rCount == 12 {
		rashiPts = 1.0
	} else if rCount == 3 || rCount == 4 || rCount == 5 {
		rashiPts = 0.5
	}

	// 9. Rashyadhipa Porutham
	bLord := rashiLords[bRashi-1]
	gLord := rashiLords[gRashi-1]
	lordPts := 0.5
	if bLord == gLord || (planetFriends[bLord][gLord] && planetFriends[gLord][bLord]) {
		lordPts = 1.0
	} else if planetEnemies[bLord][gLord] || planetEnemies[gLord][bLord] {
		lordPts = 0.0
	}

	// 10. Vasya Porutham
	vasyaPts := 0.0
	vasyaVal := "none"
	if bRashi == gRashi {
		vasyaPts = 1.0
		vasyaVal = "mutual"
	} else {
		inList := func(list []int, target int) bool {
			for _, x := range list {
				if x == target {
					return true
				}
			}
			return false
		}
		bVasya := inList(vasyaRashiMap[bRashi], gRashi)
		gVasya := inList(vasyaRashiMap[gRashi], bRashi)
		if bVasya || gVasya {
			vasyaPts = 1.0
			vasyaVal = "present"
		}
	}

	return []PoruthamItem{
		{ID: "dina", Key: "dina", LifeArea: "health", BrideValue: nakshatraNames[bNak-1], GroomValue: nakshatraNames[gNak-1], Points: dinaPts, MaxPoints: 1, StatusKey: statusFromPoints(dinaPts)},
		{ID: "gana", Key: "gana", LifeArea: "temperament", BrideValue: bGana, GroomValue: gGana, Points: ganaPts, MaxPoints: 1, StatusKey: statusFromPoints(ganaPts)},
		{ID: "mahendra", Key: "mahendra", LifeArea: "wealth_progeny", BrideValue: nakshatraNames[bNak-1], GroomValue: nakshatraNames[gNak-1], Points: mahPts, MaxPoints: 1, StatusKey: statusFromPoints(mahPts)},
		{ID: "stree_deergha", Key: "stree_deergha", LifeArea: "longevity", BrideValue: nakshatraNames[bNak-1], GroomValue: nakshatraNames[gNak-1], Points: streePts, MaxPoints: 1, StatusKey: statusFromPoints(streePts)},
		{ID: "yoni", Key: "yoni", LifeArea: "intimacy", BrideValue: bYoni, GroomValue: gYoni, Points: yoniPts, MaxPoints: 1, StatusKey: statusFromPoints(yoniPts)},
		{ID: "vedha", Key: "vedha", LifeArea: "obstacles", BrideValue: vedhaVal, GroomValue: vedhaVal, Points: vedhaPts, MaxPoints: 1, StatusKey: statusFromPoints(vedhaPts)},
		{ID: "rajju", Key: "rajju", LifeArea: "marital_longevity", BrideValue: bRajju, GroomValue: gRajju, Points: rajjuPts, MaxPoints: 1, StatusKey: statusFromPoints(rajjuPts)},
		{ID: "rashi", Key: "rashi", LifeArea: "progeny_harmony", BrideValue: rashiNames[bRashi-1], GroomValue: rashiNames[gRashi-1], Points: rashiPts, MaxPoints: 1, StatusKey: statusFromPoints(rashiPts)},
		{ID: "rashyadhipa", Key: "rashyadhipa", LifeArea: "affection", BrideValue: bLord, GroomValue: gLord, Points: lordPts, MaxPoints: 1, StatusKey: statusFromPoints(lordPts)},
		{ID: "vasya", Key: "vasya", LifeArea: "attraction", BrideValue: vasyaVal, GroomValue: vasyaVal, Points: vasyaPts, MaxPoints: 1, StatusKey: statusFromPoints(vasyaPts)},
	}
}

func compareKujaDosha(bride, groom KujaDoshaReport) KujaComparison {
	verdict := "compatible"
	if bride.Present && groom.Present {
		verdict = "compatible" // Mutual Kuja Dosha cancels
	} else if bride.Present || groom.Present {
		verdict = "mismatch"
	} else if bride.Severity == "Cancelled" || groom.Severity == "Cancelled" {
		verdict = "cancellable"
	}
	return KujaComparison{
		Bride:      bride,
		Groom:      groom,
		VerdictKey: verdict,
	}
}

func computePapasamyam(brideRes, groomRes HoroscopeResult) PapasamyamReport {
	scorePerson := func(res HoroscopeResult) PapaPersonScore {
		byID := make(map[string]PlanetPosition, len(res.Planets))
		for _, p := range res.Planets {
			byID[p.ID] = p
		}
		lagnaR := res.Ascendant.Rashi
		moonR := res.MoonSign
		venusR := lagnaR
		if v, ok := byID["venus"]; ok {
			venusR = v.Rashi
		}
		isPapaHouse := func(h int) int {
			if h == 1 || h == 2 || h == 4 || h == 7 || h == 8 || h == 12 {
				return 1
			}
			return 0
		}
		var rows []PapaPlanetRow
		total := 0
		for _, spec := range []struct{ id, name string }{
			{"mars", "Mars"}, {"saturn", "Saturn"}, {"sun", "Sun"}, {"rahu", "Rahu"},
		} {
			p := byID[spec.id]
			hl := ((p.Rashi - lagnaR + 12) % 12) + 1
			hm := ((p.Rashi - moonR + 12) % 12) + 1
			hv := ((p.Rashi - venusR + 12) % 12) + 1
			pl, pm, pv := isPapaHouse(hl), isPapaHouse(hm), isPapaHouse(hv)
			rowTotal := pl + pm + pv
			total += rowTotal
			rows = append(rows, PapaPlanetRow{
				Planet:     spec.name,
				LagnaHouse: hl,
				LagnaPoint: pl,
				MoonHouse:  hm,
				MoonPoint:  pm,
				VenusHouse: hv,
				VenusPoint: pv,
				Total:      rowTotal,
			})
		}
		return PapaPersonScore{Rows: rows, TotalScore: total}
	}

	bScore := scorePerson(brideRes)
	gScore := scorePerson(groomRes)

	verdict := "balanced"
	if gScore.TotalScore > bScore.TotalScore {
		if gScore.TotalScore-bScore.TotalScore <= 3 {
			verdict = "favourable"
		} else {
			verdict = "unfavourable"
		}
	} else if bScore.TotalScore > gScore.TotalScore {
		if bScore.TotalScore-gScore.TotalScore <= 1 {
			verdict = "balanced"
		} else {
			verdict = "unfavourable"
		}
	}

	return PapasamyamReport{
		Bride:      bScore,
		Groom:      gScore,
		VerdictKey: verdict,
	}
}

func computeDashaSandhi(brideRes, groomRes HoroscopeResult) DashaSandhiReport {
	bBirth, _ := time.Parse("2006-01-02", brideRes.Input.Date)
	gBirth, _ := time.Parse("2006-01-02", groomRes.Input.Date)
	minDate := bBirth.AddDate(18, 0, 0)
	if gBirth.AddDate(18, 0, 0).After(minDate) {
		minDate = gBirth.AddDate(18, 0, 0)
	}
	maxDate := minDate.AddDate(45, 0, 0)

	var conflicts []DashaSandhiConflict
	for _, bm := range brideRes.Dasha.Mahadashas {
		bEnd, err1 := time.Parse("2006-01-02", bm.End)
		if err1 != nil || bEnd.Before(minDate) || bEnd.After(maxDate) {
			continue
		}
		for _, gm := range groomRes.Dasha.Mahadashas {
			gEnd, err2 := time.Parse("2006-01-02", gm.End)
			if err2 != nil || gEnd.Before(minDate) || gEnd.After(maxDate) {
				continue
			}
			diffDays := math.Abs(bEnd.Sub(gEnd).Hours() / 24.0)
			if diffDays <= 365.0 {
				conflicts = append(conflicts, DashaSandhiConflict{
					BrideLord: bm.Lord,
					BrideDate: bm.End,
					GroomLord: gm.Lord,
					GroomDate: gm.End,
					GapMonths: int(math.Round(diffDays / 30.4375)),
				})
			}
		}
	}

	status := "satisfactory"
	if len(conflicts) > 0 {
		status = "unsatisfactory"
	}

	return DashaSandhiReport{
		BrideBalance: brideRes.Dasha.Balance,
		GroomBalance: groomRes.Dasha.Balance,
		Conflicts:    conflicts,
		StatusKey:    status,
	}
}
