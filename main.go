package main

import (
	"embed"
	"log"

	"github.com/wailsapp/wails/v3/pkg/application"

	"jyotishdesk/internal/astro"
	"jyotishdesk/internal/geo"
	"jyotishdesk/internal/i18n"
)

//go:embed all:frontend/dist
var assets embed.FS

// AstroService exposes Vedic astrology calculations to the frontend.
type AstroService struct {
	engine   *astro.Engine
	geoStore *geo.Store
	app      *application.App
}

// NewAstroService creates an AstroService backed by the pure-Go engine and offline geo store.
func NewAstroService(engine *astro.Engine, geoStore *geo.Store) *AstroService {
	return &AstroService{engine: engine, geoStore: geoStore}
}

// GenerateHoroscope computes a complete sidereal Vedic horoscope from birth details.
func (s *AstroService) GenerateHoroscope(req astro.BirthInput) (astro.HoroscopeResult, error) {
	return s.engine.GenerateHoroscope(req, s.geoStore)
}

// CheckPorutham computes Kerala Dashakoot Jathaka Porutham compatibility for Bride and Groom.
func (s *AstroService) CheckPorutham(req astro.PoruthamInput) (astro.PoruthamResult, error) {
	return s.engine.CheckPorutham(req, s.geoStore)
}

// SavePDFDialog opens a native Windows Save File dialog for choosing a PDF export path.
func (s *AstroService) SavePDFDialog(defaultFilename string) (string, error) {
	if s.app == nil {
		return "", nil
	}
	if defaultFilename == "" {
		defaultFilename = "horoscope.pdf"
	}
	return s.app.Dialog.SaveFile().
		SetFilename(defaultFilename).
		AddFilter("PDF Documents", "*.pdf").
		PromptForSingleSelection()
}

// GeoService exposes offline city coordinate and timezone lookups.
type GeoService struct {
	store *geo.Store
}

// NewGeoService creates a GeoService backed by the embedded city store.
func NewGeoService(store *geo.Store) *GeoService {
	return &GeoService{store: store}
}

// SearchCities searches embedded Indian and global cities by prefix or substring.
func (s *GeoService) SearchCities(query string, limit int) []geo.City {
	return s.store.SearchCities(query, limit)
}

// I18nService exposes embedded localization dictionaries.
type I18nService struct {
	bundle *i18n.Bundle
}

// NewI18nService creates an I18nService backed by the embedded locale bundle.
func NewI18nService(bundle *i18n.Bundle) *I18nService {
	return &I18nService{bundle: bundle}
}

// Ping is a Wails v3 service binding stub.
func (s *I18nService) Ping() string {
	return "JyotishDesk I18nService ready"
}

func main() {
	astroEngine := astro.NewEngine()
	geoStore, err := geo.NewStore()
	if err != nil {
		log.Fatal(err)
	}
	i18nBundle := i18n.NewBundle()

	astroService := NewAstroService(astroEngine, geoStore)

	app := application.New(application.Options{
		Name:        "JyotishDesk",
		Description: "100% offline Vedic Astrology (Horoscope) generator",
		Services: []application.Service{
			application.NewService(astroService),
			application.NewService(NewGeoService(geoStore)),
			application.NewService(NewI18nService(i18nBundle)),
		},
		Assets: application.AssetOptions{
			Handler: application.AssetFileServerFS(assets),
		},
	})
	astroService.app = app

	app.Window.NewWithOptions(application.WebviewWindowOptions{
		Title:            "JyotishDesk",
		Width:            1280,
		Height:           840,
		BackgroundColour: application.NewRGB(11, 14, 31),
	})

	if err := app.Run(); err != nil {
		log.Fatal(err)
	}
}
