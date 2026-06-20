// Package config loads service configuration from the environment.
// No secrets are hardcoded; every value has a sensible default for local dev.
package config

import (
	"fmt"
	"os"
	"time"
)

// Config holds runtime configuration for the HTTP service.
type Config struct {
	Addr            string
	ReadTimeout     time.Duration
	WriteTimeout    time.Duration
	IdleTimeout     time.Duration
	ShutdownTimeout time.Duration
	LogLevel        string
}

// Load reads configuration from environment variables, applying defaults.
// It returns an error if a provided value cannot be parsed.
func Load() (Config, error) {
	cfg := Config{
		Addr:     getString("APP_ADDR", ":8080"),
		LogLevel: getString("APP_LOG_LEVEL", "info"),
	}

	var err error
	if cfg.ReadTimeout, err = getDuration("APP_READ_TIMEOUT", 5*time.Second); err != nil {
		return Config{}, err
	}
	if cfg.WriteTimeout, err = getDuration("APP_WRITE_TIMEOUT", 10*time.Second); err != nil {
		return Config{}, err
	}
	if cfg.IdleTimeout, err = getDuration("APP_IDLE_TIMEOUT", 120*time.Second); err != nil {
		return Config{}, err
	}
	if cfg.ShutdownTimeout, err = getDuration("APP_SHUTDOWN_TIMEOUT", 15*time.Second); err != nil {
		return Config{}, err
	}

	return cfg, nil
}

func getString(key, def string) string {
	if v, ok := os.LookupEnv(key); ok && v != "" {
		return v
	}
	return def
}

func getDuration(key string, def time.Duration) (time.Duration, error) {
	v, ok := os.LookupEnv(key)
	if !ok || v == "" {
		return def, nil
	}
	d, err := time.ParseDuration(v)
	if err != nil {
		return 0, fmt.Errorf("config: invalid duration for %s=%q: %w", key, v, err)
	}
	return d, nil
}
