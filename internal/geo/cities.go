package geo

import (
	"embed"
	"encoding/json"
	"errors"
	"fmt"
	"sort"
	"strings"
)

//go:embed cities.json
var CitiesFS embed.FS

// City represents an offline geographic location with coordinates and IANA timezone.
type City struct {
	Name     string  `json:"name"`
	State    string  `json:"state"`
	Country  string  `json:"country"`
	Lat      float64 `json:"lat"`
	Lon      float64 `json:"lon"`
	Timezone string  `json:"timezone"`
}

// DisplayName returns a formatted "City, State, Country" label.
func (c City) DisplayName() string {
	if c.State != "" && c.State != c.Name {
		return fmt.Sprintf("%s, %s, %s", c.Name, c.State, c.Country)
	}
	return fmt.Sprintf("%s, %s", c.Name, c.Country)
}

// Store provides offline city coordinate and timezone lookups.
type Store struct {
	cities []City
}

// NewStore loads the embedded cities.json into memory.
func NewStore() (*Store, error) {
	data, err := CitiesFS.ReadFile("cities.json")
	if err != nil {
		return nil, fmt.Errorf("read embedded cities.json: %w", err)
	}
	var cities []City
	if err := json.Unmarshal(data, &cities); err != nil {
		return nil, fmt.Errorf("parse cities.json: %w", err)
	}
	return &Store{cities: cities}, nil
}

// SearchCities returns up to limit cities matching query by prefix or substring.
func (s *Store) SearchCities(query string, limit int) []City {
	if limit <= 0 {
		limit = 15
	}
	q := strings.ToLower(strings.TrimSpace(query))
	if q == "" {
		if len(s.cities) < limit {
			limit = len(s.cities)
		}
		out := make([]City, limit)
		copy(out, s.cities[:limit])
		return out
	}

	type scored struct {
		city  City
		score int
	}
	var matches []scored
	for _, c := range s.cities {
		nameLower := strings.ToLower(c.Name)
		fullLower := strings.ToLower(c.DisplayName())
		switch {
		case nameLower == q || fullLower == q:
			matches = append(matches, scored{c, 0})
		case strings.HasPrefix(nameLower, q):
			matches = append(matches, scored{c, 1})
		case strings.Contains(nameLower, q):
			matches = append(matches, scored{c, 2})
		case strings.Contains(fullLower, q):
			matches = append(matches, scored{c, 3})
		}
	}

	sort.SliceStable(matches, func(i, j int) bool {
		if matches[i].score != matches[j].score {
			return matches[i].score < matches[j].score
		}
		return matches[i].city.Name < matches[j].city.Name
	})

	if len(matches) > limit {
		matches = matches[:limit]
	}
	out := make([]City, len(matches))
	for i, m := range matches {
		out[i] = m.city
	}
	return out
}

// ResolveCity finds the best matching City for a place string (exact or top search match).
func (s *Store) ResolveCity(place string) (City, error) {
	q := strings.TrimSpace(place)
	if q == "" {
		return City{}, errors.New("place is required")
	}
	matches := s.SearchCities(q, 1)
	if len(matches) == 0 {
		return City{}, fmt.Errorf("unknown place: %q", place)
	}
	return matches[0], nil
}
