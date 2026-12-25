package astro

import (
	"testing"

	"jyotishdesk/internal/geo"
)

func TestCheckPorutham(t *testing.T) {
	store, err := geo.NewStore()
	if err != nil {
		t.Fatalf("geo.NewStore() failed: %v", err)
	}
	eng := NewEngine()
	lat := 8.5241
	lon := 76.9366

	res, err := eng.CheckPorutham(PoruthamInput{
		Language: "ml",
		Bride: BirthInput{
			Name:      "Meera Nair",
			Sex:       "Female",
			Place:     "Thiruvananthapuram",
			Date:      "1996-08-18",
			Time:      "07:15",
			Latitude:  &lat,
			Longitude: &lon,
			Timezone:  "Asia/Kolkata",
		},
		Groom: BirthInput{
			Name:      "Rahul Menon",
			Sex:       "Male",
			Place:     "Thiruvananthapuram",
			Date:      "1994-05-15",
			Time:      "06:30",
			Latitude:  &lat,
			Longitude: &lon,
			Timezone:  "Asia/Kolkata",
		},
	}, store)
	if err != nil {
		t.Fatalf("CheckPorutham failed: %v", err)
	}

	if res.SystemKey != "dashakoot_kerala" {
		t.Errorf("expected systemKey dashakoot_kerala, got %q", res.SystemKey)
	}
	if len(res.Poruthams) != 10 {
		t.Fatalf("expected 10 Poruthams, got %d", len(res.Poruthams))
	}
	if res.MaxScore != 10.0 || res.TotalScore < 0 || res.TotalScore > 10.0 {
		t.Errorf("invalid score %v / %v", res.TotalScore, res.MaxScore)
	}
	if len(res.Papasamyam.Bride.Rows) != 4 || len(res.Papasamyam.Groom.Rows) != 4 {
		t.Errorf("expected 4 Papasamyam planet rows each")
	}
	if res.Kuja.VerdictKey == "" || res.Papasamyam.VerdictKey == "" || res.DashaSandhi.StatusKey == "" || res.Summary.RecommendationKey == "" {
		t.Errorf("missing verdict/summary keys: %+v", res.Summary)
	}
	if len(res.Bride.D1Chart.SouthIndian) != 12 || len(res.Groom.D1Chart.SouthIndian) != 12 {
		t.Errorf("expected 12 cells in Bride and Groom D1 charts")
	}
}
