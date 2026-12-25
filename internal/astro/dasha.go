package astro

import (
	"fmt"
	"math"
	"time"
)

// DashaBalance represents Janma Shishta Dasha (balance of birth Mahadasha) in years, months, and days.
type DashaBalance struct {
	Lord      string `json:"lord"`
	Years     int    `json:"years"`
	Months    int    `json:"months"`
	Days      int    `json:"days"`
	Formatted string `json:"formatted"`
}

// MahadashaEffect provides structured translation keys and classical effect summaries for a Mahadasha lord.
type MahadashaEffect struct {
	Key           string   `json:"key"`
	TitleKey      string   `json:"titleKey"`
	SummaryKey    string   `json:"summaryKey"`
	Summary       string   `json:"summary"`
	PositiveThemes []string `json:"positiveThemes"`
	CautionThemes  []string `json:"cautionThemes"`
	RemedyKey     string   `json:"remedyKey"`
	Remedy        string   `json:"remedy"`
}

// PratyantardashaPeriod represents a sub-sub-period inside an Antardasha.
type PratyantardashaPeriod struct {
	Lord        string `json:"lord"`
	Start       string `json:"start"`
	End         string `json:"end"`
	IsCurrent   bool   `json:"isCurrent"`
	BeforeBirth bool   `json:"beforeBirth,omitempty"`
}

// AntardashaPeriod represents a sub-period (Bhukti) inside a Vimshottari Mahadasha.
type AntardashaPeriod struct {
	Lord             string                  `json:"lord"`
	Start            string                  `json:"start"`
	End              string                  `json:"end"`
	IsCurrent        bool                    `json:"isCurrent"`
	BeforeBirth      bool                    `json:"beforeBirth,omitempty"`
	Pratyantardashas []PratyantardashaPeriod `json:"pratyantardashas"`
}

// MahadashaPeriod represents a major Vimshottari Dasha period.
type MahadashaPeriod struct {
	Lord        string             `json:"lord"`
	Years       float64            `json:"years"`
	Start       string             `json:"start"`
	End         string             `json:"end"`
	IsCurrent   bool               `json:"isCurrent"`
	Effect      MahadashaEffect    `json:"effect"`
	Antardashas []AntardashaPeriod `json:"antardashas"`
}

// DashaTimeline holds the full 120-year Vimshottari Dasha timeline and current active periods.
type DashaTimeline struct {
	BirthNakshatraLord     string                  `json:"birthNakshatraLord"`
	BalanceYears           float64                 `json:"balanceYears"`
	Balance                DashaBalance            `json:"balance"`
	CurrentMahadasha       string                  `json:"currentMahadasha"`
	CurrentAntardasha      string                  `json:"currentAntardasha"`
	CurrentPratyantardasha string                  `json:"currentPratyantardasha"`
	Mahadashas             []MahadashaPeriod       `json:"mahadashas"`
	Pratyantardashas       []PratyantardashaPeriod `json:"pratyantardashas"`
}

type dashaLordSpec struct {
	name  string
	years float64
}

var dashaOrder = [9]dashaLordSpec{
	{"Ketu", 7},
	{"Venus", 20},
	{"Sun", 6},
	{"Moon", 10},
	{"Mars", 7},
	{"Rahu", 18},
	{"Jupiter", 16},
	{"Saturn", 19},
	{"Mercury", 17},
}

const tropicalYearDays = 365.242199

var mahadashaEffectsMap = map[string]MahadashaEffect{
	"Ketu": {
		Key:            "dasha.effect.ketu",
		TitleKey:       "dasha.effect.ketu.title",
		SummaryKey:     "dasha.effect.ketu.summary",
		Summary:        "Period of introspection, spiritual awakening, detachment from superficial pursuits, and sudden intuitive breakthroughs.",
		PositiveThemes: []string{"Spiritual insight", "Research & occult depth", "Karmic resolution"},
		CautionThemes:  []string{"Restlessness", "Unexplained delays", "Health sensitivity"},
		RemedyKey:      "dasha.remedy.ketu",
		Remedy:         "Offer prayers to Lord Ganesha, practice meditation, and donate blankets or sesame.",
	},
	"Venus": {
		Key:            "dasha.effect.venus",
		TitleKey:       "dasha.effect.venus.title",
		SummaryKey:     "dasha.effect.venus.summary",
		Summary:        "20-year cycle favoring harmony, marriage, artistic expression, material comforts, and refined social relationships.",
		PositiveThemes: []string{"Relationship harmony", "Creative & financial growth", "Comforts & travel"},
		CautionThemes:  []string{"Overindulgence", "Emotional attachment"},
		RemedyKey:      "dasha.remedy.venus",
		Remedy:         "Chant Shukra mantra on Fridays and support charitable acts for women or arts.",
	},
	"Sun": {
		Key:            "dasha.effect.sun",
		TitleKey:       "dasha.effect.sun.title",
		SummaryKey:     "dasha.effect.sun.summary",
		Summary:        "6-year cycle highlighting leadership, authority, career visibility, fatherly blessings, and vitality.",
		PositiveThemes: []string{"Leadership & recognition", "Government/authority favor", "Self-confidence"},
		CautionThemes:  []string{"Ego friction", "Heat/eye strain", "Relocation"},
		RemedyKey:      "dasha.remedy.sun",
		Remedy:         "Offer Arghya to the rising Sun and recite Aditya Hridayam on Sundays.",
	},
	"Moon": {
		Key:            "dasha.effect.moon",
		TitleKey:       "dasha.effect.moon.title",
		SummaryKey:     "dasha.effect.moon.summary",
		Summary:        "10-year cycle nurturing emotional sensitivity, home life, public connection, maternal bonds, and mental adaptability.",
		PositiveThemes: []string{"Emotional fulfillment", "Public goodwill", "Domestic peace"},
		CautionThemes:  []string{"Mood fluctuations", "Overthinking"},
		RemedyKey:      "dasha.remedy.moon",
		Remedy:         "Offer milk or water on Mondays, practice pranayama, and honor elders.",
	},
	"Mars": {
		Key:            "dasha.effect.mars",
		TitleKey:       "dasha.effect.mars.title",
		SummaryKey:     "dasha.effect.mars.summary",
		Summary:        "7-year cycle of courage, decisive action, property/land matters, technical enterprise, and physical vigor.",
		PositiveThemes: []string{"Courage & initiative", "Real estate & engineering", "Victory over rivals"},
		CautionThemes:  []string{"Impulsiveness", "Conflicts or minor injuries"},
		RemedyKey:      "dasha.remedy.mars",
		Remedy:         "Recite Hanuman Chalisa or Subrahmanya stotra on Tuesdays and cultivate patience.",
	},
	"Rahu": {
		Key:            "dasha.effect.rahu",
		TitleKey:       "dasha.effect.rahu.title",
		SummaryKey:     "dasha.effect.rahu.summary",
		Summary:        "18-year cycle of ambition, unconventional paths, foreign connections, technology, and rapid worldly transformation.",
		PositiveThemes: []string{"Foreign travel & innovation", "Sudden rise", "Breaking conventions"},
		CautionThemes:  []string{"Illusion or anxiety", "Unpredictable shifts"},
		RemedyKey:      "dasha.remedy.rahu",
		Remedy:         "Worship Goddess Durga, stay grounded in ethics, and serve the underprivileged.",
	},
	"Jupiter": {
		Key:            "dasha.effect.jupiter",
		TitleKey:       "dasha.effect.jupiter.title",
		SummaryKey:     "dasha.effect.jupiter.summary",
		Summary:        "16-year auspicious cycle of wisdom, higher learning, children, dharma, wealth expansion, and benevolent guidance.",
		PositiveThemes: []string{"Wisdom & teaching", "Prosperity & family growth", "Dharmic grace"},
		CautionThemes:  []string{"Complacency", "Weight or liver care"},
		RemedyKey:      "dasha.remedy.jupiter",
		Remedy:         "Honor teachers/gurus, chant Brihaspati mantra on Thursdays, and donate yellow items.",
	},
	"Saturn": {
		Key:            "dasha.effect.saturn",
		TitleKey:       "dasha.effect.saturn.title",
		SummaryKey:     "dasha.effect.saturn.summary",
		Summary:        "19-year cycle of discipline, perseverance, karmic accountability, long-term career foundations, and enduring mastery.",
		PositiveThemes: []string{"Lasting achievements", "Discipline & resilience", "Service & justice"},
		CautionThemes:  []string{"Slow progress", "Fatigue or joint care"},
		RemedyKey:      "dasha.remedy.saturn",
		Remedy:         "Light sesame oil lamp on Saturdays, practice humility, and assist elderly or laborers.",
	},
	"Mercury": {
		Key:            "dasha.effect.mercury",
		TitleKey:       "dasha.effect.mercury.title",
		SummaryKey:     "dasha.effect.mercury.summary",
		Summary:        "17-year cycle of intellect, commerce, communication, writing, analytics, and versatile skill acquisition.",
		PositiveThemes: []string{"Communication & trade", "Academic excellence", "Networking"},
		CautionThemes:  []string{"Nervous tension", "Scattered focus"},
		RemedyKey:      "dasha.remedy.mercury",
		Remedy:         "Chant Vishnu Sahasranama on Wednesdays and engage in structured study.",
	},
}

func computeVimshottariDasha(moonSid float64, birthUTC, nowUTC time.Time) DashaTimeline {
	nakSpan := 360.0 / 27.0
	nakIdx := int(moonSid / nakSpan)
	if nakIdx >= 27 {
		nakIdx = 26
	}
	fracElapsed := math.Mod(moonSid, nakSpan) / nakSpan
	fracRemaining := 1.0 - fracElapsed

	startLordIdx := nakIdx % 9
	firstLord := dashaOrder[startLordIdx]
	balanceYears := firstLord.years * fracRemaining
	balance := formatDashaBalance(firstLord.name, balanceYears)

	// Theoretical start of the birth Mahadasha (before birth)
	elapsedYears := firstLord.years * fracElapsed
	mahaStart := addYears(birthUTC, -elapsedYears)

	mahadashas := make([]MahadashaPeriod, 0, 9)
	activePratyantars := make([]PratyantardashaPeriod, 0, 9)
	currentMaha := ""
	currentAntar := ""
	currentPratyantar := ""

	cursor := mahaStart
	for i := 0; i < 9; i++ {
		idx := (startLordIdx + i) % 9
		lord := dashaOrder[idx]
		mahaEnd := addYears(cursor, lord.years)

		displayStart := cursor
		if i == 0 {
			displayStart = birthUTC
		}

		isCurMaha := !nowUTC.Before(displayStart) && nowUTC.Before(mahaEnd)
		if isCurMaha {
			currentMaha = lord.name
		}

		antardashas := make([]AntardashaPeriod, 0, 9)
		aCursor := cursor
		for j := 0; j < 9; j++ {
			aIdx := (idx + j) % 9
			aLord := dashaOrder[aIdx]
			aYears := (lord.years * aLord.years) / 120.0
			aEnd := addYears(aCursor, aYears)

			aBeforeBirth := !aEnd.After(birthUTC)
			aStartDisplay := aCursor
			if !aBeforeBirth && aStartDisplay.Before(birthUTC) {
				aStartDisplay = birthUTC
			}
			isCurAntar := isCurMaha && !aBeforeBirth && !nowUTC.Before(aStartDisplay) && nowUTC.Before(aEnd)
			if isCurAntar {
				currentAntar = aLord.name
			}

			// Compute all 9 Pratyantardashas for EVERY Antardasha
			pratyList := make([]PratyantardashaPeriod, 0, 9)
			pCursor := aCursor
			for k := 0; k < 9; k++ {
				pIdx := (aIdx + k) % 9
				pLord := dashaOrder[pIdx]
				pYears := (aYears * pLord.years) / 120.0
				pEnd := addYears(pCursor, pYears)

				pBeforeBirth := !pEnd.After(birthUTC)
				pStartDisp := pCursor
				if !pBeforeBirth && pStartDisp.Before(birthUTC) {
					pStartDisp = birthUTC
				}
				isCurPraty := isCurAntar && !pBeforeBirth && !nowUTC.Before(pStartDisp) && nowUTC.Before(pEnd)
				if isCurPraty {
					currentPratyantar = pLord.name
				}
				pratyList = append(pratyList, PratyantardashaPeriod{
					Lord:        pLord.name,
					Start:       pStartDisp.Format("2006-01-02"),
					End:         pEnd.Format("2006-01-02"),
					IsCurrent:   isCurPraty,
					BeforeBirth: pBeforeBirth,
				})
				pCursor = pEnd
			}

			if isCurAntar {
				for _, pr := range pratyList {
					if !pr.BeforeBirth {
						activePratyantars = append(activePratyantars, pr)
					}
				}
			}

			antardashas = append(antardashas, AntardashaPeriod{
				Lord:             aLord.name,
				Start:            aStartDisplay.Format("2006-01-02"),
				End:              aEnd.Format("2006-01-02"),
				IsCurrent:        isCurAntar,
				BeforeBirth:      aBeforeBirth,
				Pratyantardashas: pratyList,
			})
			aCursor = aEnd
		}

		mahadashas = append(mahadashas, MahadashaPeriod{
			Lord:        lord.name,
			Years:       lord.years,
			Start:       displayStart.Format("2006-01-02"),
			End:         mahaEnd.Format("2006-01-02"),
			IsCurrent:   isCurMaha,
			Effect:      mahadashaEffectsMap[lord.name],
			Antardashas: antardashas,
		})
		cursor = mahaEnd
	}

	return DashaTimeline{
		BirthNakshatraLord:     firstLord.name,
		BalanceYears:           roundTo(balanceYears, 4),
		Balance:                balance,
		CurrentMahadasha:       currentMaha,
		CurrentAntardasha:      currentAntar,
		CurrentPratyantardasha: currentPratyantar,
		Mahadashas:             mahadashas,
		Pratyantardashas:       activePratyantars,
	}
}

func formatDashaBalance(lord string, balanceYears float64) DashaBalance {
	totalDays := int(math.Round(balanceYears * 360.0))
	years := totalDays / 360
	rem := totalDays % 360
	months := rem / 30
	days := rem % 30
	return DashaBalance{
		Lord:      lord,
		Years:     years,
		Months:    months,
		Days:      days,
		Formatted: fmt.Sprintf("%s: %d Yrs, %d Mos, %d Days", lord, years, months, days),
	}
}

func addYears(t time.Time, years float64) time.Time {
	dur := time.Duration(years * tropicalYearDays * 24.0 * float64(time.Hour))
	return t.Add(dur)
}
