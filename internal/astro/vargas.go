package astro

import "math"

// VargaCharts holds all Shodasavarga (16 divisional charts), Chandra Kundli (Moon Chart), and Bhava Chalit.
type VargaCharts struct {
	D1Rashi          ChartData   `json:"d1Rashi"`
	D2Hora           ChartData   `json:"d2Hora"`
	D3Drekkana       ChartData   `json:"d3Drekkana"`
	D4Chaturthamsa   ChartData   `json:"d4Chaturthamsa"`
	D7Saptamsa       ChartData   `json:"d7Saptamsa"`
	D9Navamsa        ChartData   `json:"d9Navamsa"`
	D10Dasamsa       ChartData   `json:"d10Dasamsa"`
	D12Dwadasamsa    ChartData   `json:"d12Dwadasamsa"`
	D16Shodasamsa    ChartData   `json:"d16Shodasamsa"`
	D20Vimsamsa      ChartData   `json:"d20Vimsamsa"`
	D24Chaturvimsamsa ChartData  `json:"d24Chaturvimsamsa"`
	D27Bhamsa        ChartData   `json:"d27Bhamsa"`
	D30Trimsamsa     ChartData   `json:"d30Trimsamsa"`
	D40Khavedamsa    ChartData   `json:"d40Khavedamsa"`
	D45Akshavedamsa  ChartData   `json:"d45Akshavedamsa"`
	D60Shashtiamsa   ChartData   `json:"d60Shashtiamsa"`
	MoonChart        ChartData   `json:"moonChart"`
	BhavaChalit      ChartData   `json:"bhavaChalit"`
	BhavaCusps       []BhavaCusp `json:"bhavaCusps"`
}

// BhavaCusp represents a Sripati Bhava house with its midpoint (madhya) and boundaries (sandhis).
type BhavaCusp struct {
	House      int      `json:"house"`
	CuspLon    float64  `json:"cuspLon"`
	StartLon   float64  `json:"startLon"`
	EndLon     float64  `json:"endLon"`
	Rashi      int      `json:"rashi"`
	RashiName  string   `json:"rashiName"`
	Planets    []string `json:"planets"`
}

// HouseLordInfo describes each Whole Sign house, its sign, lord, and occupant planets.
type HouseLordInfo struct {
	House     int      `json:"house"`
	Rashi     int      `json:"rashi"`
	RashiName string   `json:"rashiName"`
	Lord      string   `json:"lord"`
	Planets   []string `json:"planets"`
}

func buildVargaCharts(asc PlanetPosition, planets []PlanetPosition, mcSid float64) VargaCharts {
	bhavaChart, bhavaCusps := buildBhavaChalit(asc, planets, mcSid)
	return VargaCharts{
		D1Rashi:          buildCharts(asc, planets),
		D2Hora:           buildDivisionalChart(asc, planets, vargaD2Rashi),
		D3Drekkana:       buildDivisionalChart(asc, planets, vargaD3Rashi),
		D4Chaturthamsa:   buildDivisionalChart(asc, planets, vargaD4Rashi),
		D7Saptamsa:       buildDivisionalChart(asc, planets, vargaD7Rashi),
		D9Navamsa:        buildDivisionalChart(asc, planets, vargaD9Rashi),
		D10Dasamsa:       buildDivisionalChart(asc, planets, vargaD10Rashi),
		D12Dwadasamsa:    buildDivisionalChart(asc, planets, vargaD12Rashi),
		D16Shodasamsa:    buildDivisionalChart(asc, planets, vargaD16Rashi),
		D20Vimsamsa:      buildDivisionalChart(asc, planets, vargaD20Rashi),
		D24Chaturvimsamsa: buildDivisionalChart(asc, planets, vargaD24Rashi),
		D27Bhamsa:        buildDivisionalChart(asc, planets, vargaD27Rashi),
		D30Trimsamsa:     buildDivisionalChart(asc, planets, vargaD30Rashi),
		D40Khavedamsa:    buildDivisionalChart(asc, planets, vargaD40Rashi),
		D45Akshavedamsa:  buildDivisionalChart(asc, planets, vargaD45Rashi),
		D60Shashtiamsa:   buildDivisionalChart(asc, planets, vargaD60Rashi),
		MoonChart:        buildMoonChart(planets),
		BhavaChalit:      bhavaChart,
		BhavaCusps:       bhavaCusps,
	}
}

func buildDivisionalChart(asc PlanetPosition, planets []PlanetPosition, mapFn func(float64) int) ChartData {
	lagnaV := mapFn(asc.Longitude)

	south := make([]SouthIndianCell, 12)
	for i := 0; i < 12; i++ {
		r := i + 1
		south[i] = SouthIndianCell{
			Rashi:     r,
			RashiName: rashiNames[i],
			IsLagna:   r == lagnaV,
			Planets:   []string{},
		}
	}

	north := make([]NorthIndianCell, 12)
	for h := 1; h <= 12; h++ {
		r := ((lagnaV - 1 + (h - 1)) % 12) + 1
		north[h-1] = NorthIndianCell{
			House:     h,
			Rashi:     r,
			RashiName: rashiNames[r-1],
			IsLagna:   h == 1,
			Planets:   []string{},
		}
	}

	for _, p := range planets {
		rV := mapFn(p.Longitude)
		hV := ((rV - lagnaV + 12) % 12) + 1
		label := formatPlanetChartLabel(p)
		south[rV-1].Planets = append(south[rV-1].Planets, label)
		north[hV-1].Planets = append(north[hV-1].Planets, label)
	}

	return ChartData{SouthIndian: south, NorthIndian: north}
}

func buildMoonChart(planets []PlanetPosition) ChartData {
	moonRashi := 1
	for _, p := range planets {
		if p.ID == "moon" {
			moonRashi = p.Rashi
			break
		}
	}

	south := make([]SouthIndianCell, 12)
	for i := 0; i < 12; i++ {
		r := i + 1
		south[i] = SouthIndianCell{
			Rashi:     r,
			RashiName: rashiNames[i],
			IsLagna:   r == moonRashi,
			Planets:   []string{},
		}
	}

	north := make([]NorthIndianCell, 12)
	for h := 1; h <= 12; h++ {
		r := ((moonRashi - 1 + (h - 1)) % 12) + 1
		north[h-1] = NorthIndianCell{
			House:     h,
			Rashi:     r,
			RashiName: rashiNames[r-1],
			IsLagna:   h == 1,
			Planets:   []string{},
		}
	}

	for _, p := range planets {
		hM := ((p.Rashi - moonRashi + 12) % 12) + 1
		label := formatPlanetChartLabel(p)
		south[p.Rashi-1].Planets = append(south[p.Rashi-1].Planets, label)
		north[hM-1].Planets = append(north[hM-1].Planets, label)
	}

	return ChartData{SouthIndian: south, NorthIndian: north}
}

func formatPlanetChartLabel(p PlanetPosition) string {
	if p.IsRetrograde && p.ID != "rahu" && p.ID != "ketu" {
		return p.Name + " (R)"
	}
	return p.Name
}

// buildBhavaChalit computes Sripati Bhava Chalit cusps and places planets into Bhavas.
func buildBhavaChalit(asc PlanetPosition, planets []PlanetPosition, mcSid float64) (ChartData, []BhavaCusp) {
	c1 := norm360(asc.Longitude)
	c10 := norm360(mcSid)
	c4 := norm360(c10 + 180.0)
	c7 := norm360(c1 + 180.0)

	// Sripati trisection of the 4 quadrants
	var cusps [12]float64
	cusps[0] = c1
	cusps[3] = c4
	cusps[6] = c7
	cusps[9] = c10

	arc1to4 := norm360(c4 - c1)
	cusps[1] = norm360(c1 + arc1to4/3.0)
	cusps[2] = norm360(c1 + 2.0*arc1to4/3.0)

	arc4to7 := norm360(c7 - c4)
	cusps[4] = norm360(c4 + arc4to7/3.0)
	cusps[5] = norm360(c4 + 2.0*arc4to7/3.0)

	arc7to10 := norm360(c10 - c7)
	cusps[7] = norm360(c7 + arc7to10/3.0)
	cusps[8] = norm360(c7 + 2.0*arc7to10/3.0)

	arc10to1 := norm360(c1 - c10)
	cusps[10] = norm360(c10 + arc10to1/3.0)
	cusps[11] = norm360(c10 + 2.0*arc10to1/3.0)

	// Sandhi[h] is the start boundary of house h+1 (midpoint between cusp[h-1] and cusp[h])
	var starts, ends [12]float64
	for h := 0; h < 12; h++ {
		prev := (h + 11) % 12
		next := (h + 1) % 12
		starts[h] = norm360(cusps[prev] + norm360(cusps[h]-cusps[prev])/2.0)
		ends[h] = norm360(cusps[h] + norm360(cusps[next]-cusps[h])/2.0)
	}

	bhavaCusps := make([]BhavaCusp, 12)
	north := make([]NorthIndianCell, 12)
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

	for h := 0; h < 12; h++ {
		rCusp := int(cusps[h]/30.0) + 1
		if rCusp > 12 {
			rCusp = 12
		}
		bhavaCusps[h] = BhavaCusp{
			House:     h + 1,
			CuspLon:   roundTo(cusps[h], 4),
			StartLon:  roundTo(starts[h], 4),
			EndLon:    roundTo(ends[h], 4),
			Rashi:     rCusp,
			RashiName: rashiNames[rCusp-1],
			Planets:   []string{},
		}
		rNorth := ((asc.Rashi - 1 + h) % 12) + 1
		north[h] = NorthIndianCell{
			House:     h + 1,
			Rashi:     rNorth,
			RashiName: rashiNames[rNorth-1],
			IsLagna:   h == 0,
			Planets:   []string{},
		}
	}

	for _, p := range planets {
		bhavaIdx := 0
		for h := 0; h < 12; h++ {
			if isBetweenArc(p.Longitude, starts[h], ends[h]) {
				bhavaIdx = h
				break
			}
		}
		label := formatPlanetChartLabel(p)
		bhavaCusps[bhavaIdx].Planets = append(bhavaCusps[bhavaIdx].Planets, label)
		north[bhavaIdx].Planets = append(north[bhavaIdx].Planets, label)
		// In South Indian Bhava Chalit, place planet in the sign of that Bhava's cusp
		rSign := ((asc.Rashi - 1 + bhavaIdx) % 12) + 1
		south[rSign-1].Planets = append(south[rSign-1].Planets, label)
	}

	return ChartData{SouthIndian: south, NorthIndian: north}, bhavaCusps
}

// --- Shodasavarga Mapping Functions ---

func vargaPart(lon float64, divisions int) (rashi int, part int) {
	rashi = int(lon/30.0) + 1
	if rashi > 12 {
		rashi = 12
	}
	deg := math.Mod(lon, 30.0)
	part = int(deg / (30.0 / float64(divisions)))
	if part >= divisions {
		part = divisions - 1
	}
	return rashi, part
}

// D2 (Hora): Odd signs: 0-15 Leo (5), 15-30 Cancer (4); Even signs: 0-15 Cancer (4), 15-30 Leo (5)
func vargaD2Rashi(lon float64) int {
	r, part := vargaPart(lon, 2)
	if r%2 == 1 {
		if part == 0 {
			return 5
		}
		return 4
	}
	if part == 0 {
		return 4
	}
	return 5
}

// D3 (Drekkana): 1st/5th/9th from sign
func vargaD3Rashi(lon float64) int {
	r, part := vargaPart(lon, 3)
	return ((r - 1 + part*4) % 12) + 1
}

// D4 (Chaturthamsa): each 7°30' quadrant shifts by 0, 3, 6, 9 signs
func vargaD4Rashi(lon float64) int {
	r, part := vargaPart(lon, 4)
	return ((r - 1 + part*3) % 12) + 1
}

// D7 (Saptamsa): odd signs start from same sign, even signs from 7th sign
func vargaD7Rashi(lon float64) int {
	r, part := vargaPart(lon, 7)
	start := r
	if r%2 == 0 {
		start = ((r - 1 + 6) % 12) + 1
	}
	return ((start - 1 + part) % 12) + 1
}

// D9 (Navamsa): continuous 3°20' division across the zodiac
func vargaD9Rashi(lon float64) int {
	idx := int(lon / (30.0 / 9.0))
	return (idx % 12) + 1
}

// D10 (Dasamsa): odd signs start from same sign, even signs from 9th sign
func vargaD10Rashi(lon float64) int {
	r, part := vargaPart(lon, 10)
	start := r
	if r%2 == 0 {
		start = ((r - 1 + 8) % 12) + 1
	}
	return ((start - 1 + part) % 12) + 1
}

// D12 (Dwadasamsa): starts from same sign
func vargaD12Rashi(lon float64) int {
	r, part := vargaPart(lon, 12)
	return ((r - 1 + part) % 12) + 1
}

// D16 (Shodasamsa): Movable->Aries(1), Fixed->Leo(5), Dual->Sagittarius(9)
func vargaD16Rashi(lon float64) int {
	r, part := vargaPart(lon, 16)
	var start int
	switch r % 3 {
	case 1:
		start = 1
	case 2:
		start = 5
	default:
		start = 9
	}
	return ((start - 1 + part) % 12) + 1
}

// D20 (Vimsamsa): Movable->Aries(1), Fixed->Sagittarius(9), Dual->Leo(5)
func vargaD20Rashi(lon float64) int {
	r, part := vargaPart(lon, 20)
	var start int
	switch r % 3 {
	case 1:
		start = 1
	case 2:
		start = 9
	default:
		start = 5
	}
	return ((start - 1 + part) % 12) + 1
}

// D24 (Chaturvimsamsa): Odd->Leo(5), Even->Cancer(4)
func vargaD24Rashi(lon float64) int {
	r, part := vargaPart(lon, 24)
	start := 5
	if r%2 == 0 {
		start = 4
	}
	return ((start - 1 + part) % 12) + 1
}

// D27 (Bhamsa): Fire->Aries(1), Earth->Cancer(4), Air->Libra(7), Water->Capricorn(10)
func vargaD27Rashi(lon float64) int {
	r, part := vargaPart(lon, 27)
	var start int
	switch r % 4 {
	case 1:
		start = 1
	case 2:
		start = 4
	case 3:
		start = 7
	default:
		start = 10
	}
	return ((start - 1 + part) % 12) + 1
}

// D30 (Trimsamsa): Parashara unequal 5-part divisions
func vargaD30Rashi(lon float64) int {
	r := int(lon/30.0) + 1
	if r > 12 {
		r = 12
	}
	deg := math.Mod(lon, 30.0)
	if r%2 == 1 {
		switch {
		case deg < 5:
			return 1
		case deg < 10:
			return 11
		case deg < 18:
			return 9
		case deg < 25:
			return 3
		default:
			return 7
		}
	}
	switch {
	case deg < 5:
		return 2
	case deg < 12:
		return 6
	case deg < 20:
		return 12
	case deg < 25:
		return 10
	default:
		return 8
	}
}

// D40 (Khavedamsa): Odd->Aries(1), Even->Libra(7)
func vargaD40Rashi(lon float64) int {
	r, part := vargaPart(lon, 40)
	start := 1
	if r%2 == 0 {
		start = 7
	}
	return ((start - 1 + part) % 12) + 1
}

// D45 (Akshavedamsa): Movable->Aries(1), Fixed->Leo(5), Dual->Sagittarius(9)
func vargaD45Rashi(lon float64) int {
	r, part := vargaPart(lon, 45)
	var start int
	switch r % 3 {
	case 1:
		start = 1
	case 2:
		start = 5
	default:
		start = 9
	}
	return ((start - 1 + part) % 12) + 1
}

// D60 (Shashtiamsa): starts from same sign
func vargaD60Rashi(lon float64) int {
	r, part := vargaPart(lon, 60)
	return ((r - 1 + part) % 12) + 1
}

func buildHouseLords(lagnaRashi int, planets []PlanetPosition) []HouseLordInfo {
	out := make([]HouseLordInfo, 12)
	for h := 1; h <= 12; h++ {
		r := ((lagnaRashi - 1 + (h - 1)) % 12) + 1
		out[h-1] = HouseLordInfo{
			House:     h,
			Rashi:     r,
			RashiName: rashiNames[r-1],
			Lord:      rashiLords[r-1],
			Planets:   []string{},
		}
	}
	for _, p := range planets {
		out[p.House-1].Planets = append(out[p.House-1].Planets, p.Name)
	}
	return out
}
