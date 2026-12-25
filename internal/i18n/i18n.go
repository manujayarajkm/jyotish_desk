package i18n

import "embed"

//go:embed locales/*.json
var LocalesFS embed.FS

// Bundle provides offline localization dictionaries.
type Bundle struct{}

// NewBundle creates a new i18n bundle.
func NewBundle() *Bundle {
	return &Bundle{}
}
