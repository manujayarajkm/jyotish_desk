package astro

import "math"

// AvakhadaInfo holds traditional Vedic Avakhada Chakra and auspicious attributes.
type AvakhadaInfo struct {
	LagnaLord     string `json:"lagnaLord"`
	RashiLord     string `json:"rashiLord"`
	NakshatraLord string `json:"nakshatraLord"`
	Gana          string `json:"gana"`
	Nadi          string `json:"nadi"`
	Varna         string `json:"varna"`
	Yoni          string `json:"yoni"`
	Tatva         string `json:"tatva"`
	LuckyStone    string `json:"luckyStone"`
	LuckyColor    string `json:"luckyColor"`
	LuckyNumber   int    `json:"luckyNumber"`
	LuckyDay      string `json:"luckyDay"`
}

var rashiLords = [12]string{
	"Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury",
	"Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter",
}

var nakshatraLords27 = [27]string{
	"Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury",
	"Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury",
	"Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury",
}

var nakshatraGana = [27]string{
	"Deva", "Manushya", "Rakshasa", "Manushya", "Deva", "Manushya",
	"Deva", "Deva", "Rakshasa", "Rakshasa", "Manushya", "Manushya",
	"Deva", "Rakshasa", "Deva", "Rakshasa", "Deva", "Rakshasa",
	"Rakshasa", "Manushya", "Manushya", "Deva", "Rakshasa", "Rakshasa",
	"Manushya", "Manushya", "Deva",
}

var nakshatraNadi = [27]string{
	"Adi", "Madhya", "Antya", "Antya", "Madhya", "Adi",
	"Adi", "Madhya", "Antya", "Antya", "Madhya", "Adi",
	"Adi", "Madhya", "Antya", "Antya", "Madhya", "Adi",
	"Adi", "Madhya", "Antya", "Antya", "Madhya", "Adi",
	"Adi", "Madhya", "Antya",
}

var nakshatraYoni = [27]string{
	"Horse", "Elephant", "Sheep", "Serpent", "Serpent", "Dog",
	"Cat", "Sheep", "Cat", "Rat", "Rat", "Cow",
	"Buffalo", "Tiger", "Buffalo", "Tiger", "Deer", "Deer",
	"Dog", "Monkey", "Mongoose", "Monkey", "Lion", "Horse",
	"Lion", "Cow", "Elephant",
}

// Varna & Tatva by Rashi (1..12)
var rashiVarna = [12]string{
	"Kshatriya", "Vaishya", "Shudra", "Brahmin",
	"Kshatriya", "Vaishya", "Shudra", "Brahmin",
	"Kshatriya", "Vaishya", "Shudra", "Brahmin",
}

var rashiTatva = [12]string{
	"Agni (Fire)", "Prithvi (Earth)", "Vayu (Air)", "Jala (Water)",
	"Agni (Fire)", "Prithvi (Earth)", "Vayu (Air)", "Jala (Water)",
	"Agni (Fire)", "Prithvi (Earth)", "Vayu (Air)", "Jala (Water)",
}

type luckyProfile struct {
	stone  string
	color  string
	number int
	day    string
}

var lordLuckyMap = map[string]luckyProfile{
	"Sun":     {"Ruby (Manikya)", "Saffron / Crimson", 1, "Sunday"},
	"Moon":    {"Pearl (Moti)", "Pearl White / Silver", 2, "Monday"},
	"Mars":    {"Red Coral (Moonga)", "Coral Red", 9, "Tuesday"},
	"Mercury": {"Emerald (Panna)", "Emerald Green", 5, "Wednesday"},
	"Jupiter": {"Yellow Sapphire (Pukhraj)", "Golden Yellow", 3, "Thursday"},
	"Venus":   {"Diamond / White Sapphire", "Ivory / Pastel Blue", 6, "Friday"},
	"Saturn":  {"Blue Sapphire (Neelam)", "Deep Indigo / Navy", 8, "Saturday"},
}

func computeAvakhada(lagnaRashi, moonRashi, moonNakshatra int) AvakhadaInfo {
	lagnaLord := rashiLords[lagnaRashi-1]
	rashiLord := rashiLords[moonRashi-1]
	nakLord := nakshatraLords27[moonNakshatra-1]
	lucky, ok := lordLuckyMap[lagnaLord]
	if !ok {
		lucky = lordLuckyMap["Jupiter"]
	}

	return AvakhadaInfo{
		LagnaLord:     lagnaLord,
		RashiLord:     rashiLord,
		NakshatraLord: nakLord,
		Gana:          nakshatraGana[moonNakshatra-1],
		Nadi:          nakshatraNadi[moonNakshatra-1],
		Varna:         rashiVarna[moonRashi-1],
		Yoni:          nakshatraYoni[moonNakshatra-1],
		Tatva:         rashiTatva[moonRashi-1],
		LuckyStone:    lucky.stone,
		LuckyColor:    lucky.color,
		LuckyNumber:   lucky.number,
		LuckyDay:      lucky.day,
	}
}

// Planetary Combustion orbs (in degrees from Sun) per Surya Siddhanta
var combustOrbs = map[string]float64{
	"moon":    12.0,
	"mars":    17.0,
	"mercury": 14.0,
	"jupiter": 11.0,
	"venus":   10.0,
	"saturn":  15.0,
}

func isCombust(id string, planetSid, sunSid float64) bool {
	orb, ok := combustOrbs[id]
	if !ok {
		return false
	}
	diff := math.Abs(wrap180(planetSid - sunSid))
	return diff <= orb
}

// Parashara Planetary Dignity
var exaltedSign = map[string]int{
	"sun": 1, "moon": 2, "mars": 10, "mercury": 6,
	"jupiter": 4, "venus": 12, "saturn": 7, "rahu": 3, "ketu": 9,
}

var debilitatedSign = map[string]int{
	"sun": 7, "moon": 8, "mars": 4, "mercury": 12,
	"jupiter": 10, "venus": 6, "saturn": 1, "rahu": 9, "ketu": 3,
}

var ownSigns = map[string][]int{
	"sun": {5}, "moon": {4}, "mars": {1, 8}, "mercury": {3, 6},
	"jupiter": {9, 12}, "venus": {2, 7}, "saturn": {10, 11},
}

var planetFriends = map[string]map[string]bool{
	"Sun":     {"Moon": true, "Mars": true, "Jupiter": true},
	"Moon":    {"Sun": true, "Mercury": true},
	"Mars":    {"Sun": true, "Moon": true, "Jupiter": true},
	"Mercury": {"Sun": true, "Venus": true},
	"Jupiter": {"Sun": true, "Moon": true, "Mars": true},
	"Venus":   {"Mercury": true, "Saturn": true},
	"Saturn":  {"Mercury": true, "Venus": true},
}

var planetEnemies = map[string]map[string]bool{
	"Sun":     {"Venus": true, "Saturn": true},
	"Moon":    {},
	"Mars":    {"Mercury": true},
	"Mercury": {"Moon": true},
	"Jupiter": {"Mercury": true, "Venus": true},
	"Venus":   {"Sun": true, "Moon": true},
	"Saturn":  {"Sun": true, "Moon": true, "Mars": true},
}

func computeDignity(id, name string, rashi int) string {
	if id == "lagna" {
		return "Ascendant"
	}
	if ex, ok := exaltedSign[id]; ok && ex == rashi {
		return "Exalted"
	}
	if deb, ok := debilitatedSign[id]; ok && deb == rashi {
		return "Debilitated"
	}
	if own, ok := ownSigns[id]; ok {
		for _, s := range own {
			if s == rashi {
				return "Own Sign"
			}
		}
	}
	if id == "rahu" || id == "ketu" {
		return "Neutral"
	}
	signLord := rashiLords[rashi-1]
	if planetFriends[name][signLord] {
		return "Friend"
	}
	if planetEnemies[name][signLord] {
		return "Enemy"
	}
	return "Neutral"
}
