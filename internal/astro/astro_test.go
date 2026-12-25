package astro

import (
	"testing"

	"jyotishdesk/internal/geo"
)

func TestGenerateHoroscopeComplete(t *testing.T) {
	store, err := geo.NewStore()
	if err != nil {
		t.Fatalf("geo.NewStore() failed: %v", err)
	}

	eng := NewEngine()
	lat := 9.9312
	lon := 76.2673
	res, err := eng.GenerateHoroscope(BirthInput{
		Name:      "Arjun Nair",
		Sex:       "Male",
		Place:     "Kochi, Kerala",
		Date:      "1994-05-15",
		Time:      "06:30",
		Language:  "en",
		Latitude:  &lat,
		Longitude: &lon,
		Timezone:  "Asia/Kolkata",
	}, store)
	if err != nil {
		t.Fatalf("GenerateHoroscope failed: %v", err)
	}

	// 1. Shodasavarga & Bhava Chalit
	vargaCharts := []struct {
		name  string
		chart ChartData
	}{
		{"D1", res.Vargas.D1Rashi},
		{"D2", res.Vargas.D2Hora},
		{"D3", res.Vargas.D3Drekkana},
		{"D4", res.Vargas.D4Chaturthamsa},
		{"D7", res.Vargas.D7Saptamsa},
		{"D9", res.Vargas.D9Navamsa},
		{"D10", res.Vargas.D10Dasamsa},
		{"D12", res.Vargas.D12Dwadasamsa},
		{"D16", res.Vargas.D16Shodasamsa},
		{"D20", res.Vargas.D20Vimsamsa},
		{"D24", res.Vargas.D24Chaturvimsamsa},
		{"D27", res.Vargas.D27Bhamsa},
		{"D30", res.Vargas.D30Trimsamsa},
		{"D40", res.Vargas.D40Khavedamsa},
		{"D45", res.Vargas.D45Akshavedamsa},
		{"D60", res.Vargas.D60Shashtiamsa},
		{"Moon", res.Vargas.MoonChart},
		{"Bhava", res.Vargas.BhavaChalit},
	}
	for _, vc := range vargaCharts {
		if len(vc.chart.SouthIndian) != 12 || len(vc.chart.NorthIndian) != 12 {
			t.Errorf("%s chart does not have 12 cells", vc.name)
		}
	}
	if len(res.Vargas.BhavaCusps) != 12 {
		t.Errorf("expected 12 BhavaCusps, got %d", len(res.Vargas.BhavaCusps))
	}
	bhavaPlanetCount := 0
	for _, bc := range res.Vargas.BhavaCusps {
		bhavaPlanetCount += len(bc.Planets)
	}
	if bhavaPlanetCount != 9 {
		t.Errorf("expected 9 planets placed in BhavaCusps, got %d", bhavaPlanetCount)
	}

	// 2. Ashtakavarga (24 tables, SAV == 337)
	if res.Ashtakavarga.SAV.Total != 337 {
		t.Errorf("expected SAV total 337, got %d", res.Ashtakavarga.SAV.Total)
	}
	if res.Ashtakavarga.TotalViews != 24 || len(res.Ashtakavarga.AllTables) != 24 {
		t.Errorf("expected 24 Ashtakavarga views, got %d / %d", res.Ashtakavarga.TotalViews, len(res.Ashtakavarga.AllTables))
	}
	expectedBAVTotals := []int{48, 49, 39, 54, 56, 52, 39}
	for i, exp := range expectedBAVTotals {
		if res.Ashtakavarga.BAV[i].Total != exp {
			t.Errorf("BAV[%d] (%s) expected %d bindus, got %d", i, res.Ashtakavarga.BAV[i].Planet, exp, res.Ashtakavarga.BAV[i].Total)
		}
	}

	// 3. Vimshottari Dasha (9 Mahadashas, 81 Antardashas, 729 Pratyantardashas)
	if len(res.Dasha.Mahadashas) != 9 {
		t.Fatalf("expected 9 Mahadashas, got %d", len(res.Dasha.Mahadashas))
	}
	antarCount := 0
	pratyCount := 0
	for _, m := range res.Dasha.Mahadashas {
		if m.Effect.Key == "" {
			t.Errorf("Mahadasha %s missing Effect.Key", m.Lord)
		}
		antarCount += len(m.Antardashas)
		for _, a := range m.Antardashas {
			pratyCount += len(a.Pratyantardashas)
		}
	}
	if antarCount != 81 {
		t.Errorf("expected 81 Antardashas, got %d", antarCount)
	}
	if pratyCount != 729 {
		t.Errorf("expected 729 Pratyantardashas, got %d", pratyCount)
	}
	if res.Dasha.Balance.Formatted == "" {
		t.Errorf("expected formatted Janma Shishta Dasha balance")
	}

	// 4. Kerala Panchanga, Kuja Dosha, Yogas/Doshas, Gochara
	if res.KeralaPanchanga.Kollavarsham == "" || res.KeralaPanchanga.Sunrise == "" || res.KeralaPanchanga.Sunset == "" {
		t.Errorf("incomplete KeralaPanchanga: %+v", res.KeralaPanchanga)
	}
	if res.KeralaPanchanga.NakshatraStart == "" || res.KeralaPanchanga.NakshatraEnd == "" {
		t.Errorf("missing Nakshatra start/end times")
	}
	if res.KujaDosha.Severity == "" || res.KujaDosha.Summary == "" {
		t.Errorf("incomplete KujaDosha report")
	}
	if len(res.Gochara.Transits) != 4 {
		t.Errorf("expected 4 Gochara transits (Jupiter, Saturn, Rahu, Ketu), got %d", len(res.Gochara.Transits))
	}
	if len(res.Gochara.FavourablePeriods) == 0 {
		t.Errorf("expected non-empty FavourablePeriods")
	}
	if len(res.YogasAndDoshas) < 8 {
		t.Errorf("expected at least 8 YogasAndDoshas items, got %d", len(res.YogasAndDoshas))
	}
}
