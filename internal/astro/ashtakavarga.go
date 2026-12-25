package astro

// AshtakavargaTable represents a 12-sign bindu table (either raw, Trikona-reduced, or Ekadhipatya-reduced).
type AshtakavargaTable struct {
	Planet      string   `json:"planet"`
	Kind        string   `json:"kind"` // "BAV", "SAV", "Trikona", "Ekadhipatya"
	Bindus      [12]int  `json:"bindus"`
	Total       int      `json:"total"`
	Contributors []string `json:"contributors,omitempty"`
	// Matrix[contributorIndex][signIndex] is 1 if contributor gives a bindu in that sign (only for raw BAV).
	Matrix [8][12]int `json:"matrix,omitempty"`
}

// AshtakavargaResult holds all 24 Ashtakavarga views:
// 7 BAV + 1 SAV (8), 7 Trikona Sodhana + 1 Trikona SAV (8), 7 Ekadhipatya Sodhana + 1 Ekadhipatya SAV (8).
type AshtakavargaResult struct {
	BAV               []AshtakavargaTable `json:"bav"`
	SAV               AshtakavargaTable   `json:"sav"`
	TrikonaBAV        []AshtakavargaTable `json:"trikonaBav"`
	TrikonaSAV        AshtakavargaTable   `json:"trikonaSav"`
	EkadhipatyaBAV    []AshtakavargaTable `json:"ekadhipatyaBav"`
	EkadhipatyaSAV    AshtakavargaTable   `json:"ekadhipatyaSav"`
	TotalViews        int                 `json:"totalViews"`
	AllTables         []AshtakavargaTable `json:"allTables"`
}

var avContributors = [8]string{"Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Lagna"}
var avContributorIDs = [8]string{"sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "lagna"}

// Classic Parashara Ashtakavarga benefic houses (1-indexed from each contributor)
var bavRules = map[string][8][]int{
	"sun": {
		{1, 2, 4, 7, 8, 9, 10, 11}, // from Sun (8)
		{3, 6, 10, 11},             // from Moon (4)
		{1, 2, 4, 7, 8, 9, 10, 11}, // from Mars (8)
		{3, 5, 6, 9, 10, 11, 12},   // from Mercury (7)
		{5, 6, 9, 11},              // from Jupiter (4)
		{6, 7, 12},                 // from Venus (3)
		{1, 2, 4, 7, 8, 9, 10, 11}, // from Saturn (8)
		{3, 4, 6, 10, 11, 12},      // from Lagna (6) -> total 48
	},
	"moon": {
		{3, 6, 7, 8, 10, 11},       // from Sun (6)
		{1, 3, 6, 7, 10, 11},       // from Moon (6)
		{2, 3, 5, 6, 9, 10, 11},    // from Mars (7)
		{1, 3, 4, 5, 7, 8, 10, 11}, // from Mercury (8)
		{1, 4, 7, 8, 10, 11, 12},   // from Jupiter (7)
		{3, 4, 5, 7, 9, 10, 11},    // from Venus (7)
		{3, 5, 6, 11},              // from Saturn (4)
		{3, 6, 10, 11},             // from Lagna (4) -> total 49
	},
	"mars": {
		{3, 5, 6, 10, 11},          // from Sun (5)
		{3, 6, 11},                 // from Moon (3)
		{1, 2, 4, 7, 8, 10, 11},    // from Mars (7)
		{3, 5, 6, 11},              // from Mercury (4)
		{6, 10, 11, 12},            // from Jupiter (4)
		{6, 8, 11, 12},             // from Venus (4)
		{1, 4, 7, 8, 9, 10, 11},    // from Saturn (7)
		{1, 3, 6, 10, 11},          // from Lagna (5) -> total 39
	},
	"mercury": {
		{5, 6, 9, 11, 12},          // from Sun (5)
		{2, 4, 6, 8, 10, 11},       // from Moon (6)
		{1, 2, 4, 7, 8, 9, 10, 11}, // from Mars (8)
		{1, 3, 5, 6, 9, 10, 11, 12},// from Mercury (8)
		{6, 8, 11, 12},             // from Jupiter (4)
		{1, 2, 3, 4, 5, 8, 9, 11},  // from Venus (8)
		{1, 2, 4, 7, 8, 9, 10, 11}, // from Saturn (8)
		{1, 2, 4, 6, 8, 10, 11},    // from Lagna (7) -> total 54
	},
	"jupiter": {
		{1, 2, 3, 4, 7, 8, 9, 10, 11}, // from Sun (9)
		{2, 5, 7, 9, 11},              // from Moon (5)
		{1, 2, 4, 7, 8, 10, 11},       // from Mars (7)
		{1, 2, 4, 5, 6, 9, 10, 11},    // from Mercury (8)
		{1, 2, 3, 4, 7, 8, 10, 11},    // from Jupiter (8)
		{2, 5, 6, 9, 10, 11},          // from Venus (6)
		{3, 5, 6, 12},                 // from Saturn (4)
		{1, 2, 4, 5, 6, 7, 9, 10, 11}, // from Lagna (9) -> total 56
	},
	"venus": {
		{8, 11, 12},                   // from Sun (3)
		{1, 2, 3, 4, 5, 8, 9, 11, 12}, // from Moon (9)
		{3, 5, 6, 9, 11, 12},          // from Mars (6)
		{3, 5, 6, 9, 11},              // from Mercury (5)
		{5, 8, 9, 10, 11},             // from Jupiter (5)
		{1, 2, 3, 4, 5, 8, 9, 10, 11}, // from Venus (9)
		{3, 4, 5, 8, 9, 10, 11},       // from Saturn (7)
		{1, 2, 3, 4, 5, 8, 9, 11},     // from Lagna (8) -> total 52
	},
	"saturn": {
		{1, 2, 4, 7, 8, 10, 11},    // from Sun (7)
		{3, 6, 11},                 // from Moon (3)
		{3, 5, 6, 10, 11, 12},      // from Mars (6)
		{6, 8, 9, 10, 11, 12},      // from Mercury (6)
		{5, 6, 11, 12},             // from Jupiter (4)
		{6, 11, 12},                // from Venus (3)
		{3, 5, 6, 11},              // from Saturn (4)
		{1, 3, 4, 6, 10, 11},       // from Lagna (6) -> total 39
	},
}

func computeAshtakavarga(lagnaRashi int, planets []PlanetPosition) AshtakavargaResult {
	rashiByID := map[string]int{"lagna": lagnaRashi}
	var occupied [12]bool
	for _, p := range planets {
		rashiByID[p.ID] = p.Rashi
		if p.ID != "rahu" && p.ID != "ketu" && p.Rashi >= 1 && p.Rashi <= 12 {
			occupied[p.Rashi-1] = true
		}
	}

	classicalIDs := [7]string{"sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn"}
	classicalNames := [7]string{"Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"}

	bav := make([]AshtakavargaTable, 7)
	trikonaBAV := make([]AshtakavargaTable, 7)
	ekadhipatyaBAV := make([]AshtakavargaTable, 7)

	var savBindus, triSavBindus, ekaSavBindus [12]int

	for i, pid := range classicalIDs {
		rules := bavRules[pid]
		var bindus [12]int
		var matrix [8][12]int
		total := 0

		for cIdx, cid := range avContributorIDs {
			cRashi := rashiByID[cid]
			for _, h := range rules[cIdx] {
				targetSignIdx := (cRashi - 1 + (h - 1)) % 12
				matrix[cIdx][targetSignIdx] = 1
				bindus[targetSignIdx]++
				total++
			}
		}

		bav[i] = AshtakavargaTable{
			Planet:       classicalNames[i],
			Kind:         "BAV",
			Bindus:       bindus,
			Total:        total,
			Contributors: avContributors[:],
			Matrix:       matrix,
		}

		tri := applyTrikonaSodhana(bindus)
		triTotal := sumBindus(tri)
		trikonaBAV[i] = AshtakavargaTable{
			Planet: classicalNames[i],
			Kind:   "Trikona",
			Bindus: tri,
			Total:  triTotal,
		}

		eka := applyEkadhipatyaSodhana(tri, occupied)
		ekaTotal := sumBindus(eka)
		ekadhipatyaBAV[i] = AshtakavargaTable{
			Planet: classicalNames[i],
			Kind:   "Ekadhipatya",
			Bindus: eka,
			Total:  ekaTotal,
		}

		for s := 0; s < 12; s++ {
			savBindus[s] += bindus[s]
			triSavBindus[s] += tri[s]
			ekaSavBindus[s] += eka[s]
		}
	}

	sav := AshtakavargaTable{
		Planet: "Sarvashtakavarga",
		Kind:   "SAV",
		Bindus: savBindus,
		Total:  sumBindus(savBindus),
	}
	triSAV := AshtakavargaTable{
		Planet: "Sarvashtakavarga",
		Kind:   "Trikona",
		Bindus: triSavBindus,
		Total:  sumBindus(triSavBindus),
	}
	ekaSAV := AshtakavargaTable{
		Planet: "Sarvashtakavarga",
		Kind:   "Ekadhipatya",
		Bindus: ekaSavBindus,
		Total:  sumBindus(ekaSavBindus),
	}

	allTables := make([]AshtakavargaTable, 0, 24)
	allTables = append(allTables, bav...)
	allTables = append(allTables, sav)
	allTables = append(allTables, trikonaBAV...)
	allTables = append(allTables, triSAV)
	allTables = append(allTables, ekadhipatyaBAV...)
	allTables = append(allTables, ekaSAV)

	return AshtakavargaResult{
		BAV:            bav,
		SAV:            sav,
		TrikonaBAV:     trikonaBAV,
		TrikonaSAV:     triSAV,
		EkadhipatyaBAV: ekadhipatyaBAV,
		EkadhipatyaSAV: ekaSAV,
		TotalViews:     len(allTables),
		AllTables:      allTables,
	}
}

func applyTrikonaSodhana(in [12]int) [12]int {
	out := in
	trikonas := [4][3]int{
		{0, 4, 8},  // Fire: Aries, Leo, Sagittarius
		{1, 5, 9},  // Earth: Taurus, Virgo, Capricorn
		{2, 6, 10}, // Air: Gemini, Libra, Aquarius
		{3, 7, 11}, // Water: Cancer, Scorpio, Pisces
	}
	for _, grp := range trikonas {
		a, b, c := out[grp[0]], out[grp[1]], out[grp[2]]
		zeros := 0
		if a == 0 {
			zeros++
		}
		if b == 0 {
			zeros++
		}
		if c == 0 {
			zeros++
		}
		if zeros == 2 {
			// If two signs are zero, the third also becomes zero
			out[grp[0]], out[grp[1]], out[grp[2]] = 0, 0, 0
			continue
		}
		if zeros >= 1 {
			// If one sign is zero, no reduction
			continue
		}
		if a == b && b == c {
			out[grp[0]], out[grp[1]], out[grp[2]] = 0, 0, 0
			continue
		}
		minVal := a
		if b < minVal {
			minVal = b
		}
		if c < minVal {
			minVal = c
		}
		out[grp[0]] -= minVal
		out[grp[1]] -= minVal
		out[grp[2]] -= minVal
	}
	return out
}

func applyEkadhipatyaSodhana(in [12]int, occupied [12]bool) [12]int {
	out := in
	// Dual-lordship sign pairs (0-indexed)
	pairs := [5][2]int{
		{0, 7},  // Mars: Aries & Scorpio
		{1, 6},  // Venus: Taurus & Libra
		{2, 5},  // Mercury: Gemini & Virgo
		{8, 11}, // Jupiter: Sagittarius & Pisces
		{9, 10}, // Saturn: Capricorn & Aquarius
	}
	for _, p := range pairs {
		s1, s2 := p[0], p[1]
		v1, v2 := out[s1], out[s2]
		if v1 == 0 || v2 == 0 {
			continue
		}
		occ1, occ2 := occupied[s1], occupied[s2]
		if occ1 && occ2 {
			continue
		}
		if !occ1 && !occ2 {
			if v1 == v2 {
				out[s1], out[s2] = 0, 0
			} else if v1 < v2 {
				out[s2] = v1
			} else {
				out[s1] = v2
			}
			continue
		}
		// One occupied, one empty
		if occ1 && !occ2 {
			if v2 <= v1 {
				out[s2] = 0
			} else {
				out[s2] = v1
			}
		} else if occ2 && !occ1 {
			if v1 <= v2 {
				out[s1] = 0
			} else {
				out[s1] = v2
			}
		}
	}
	return out
}

func sumBindus(b [12]int) int {
	total := 0
	for _, v := range b {
		total += v
	}
	return total
}
