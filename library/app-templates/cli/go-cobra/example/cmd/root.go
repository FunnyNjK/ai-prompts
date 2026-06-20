// Package cmd wires up the Cobra command tree. Keep it thin: parse and
// validate flags here, then delegate to internal packages for real work.
package cmd

import (
	"fmt"
	"os"

	"github.com/spf13/cobra"
)

var rootCmd = &cobra.Command{
	Use:   "my-cli",
	Short: "my-cli is a minimal Cobra starter",
	Long:  "my-cli is a minimal, idiomatic Cobra CLI starter. Replace this with your tool.",
}

// Execute runs the root command. Build/version info is injected from main.
func Execute(version, commit, date string) {
	rootCmd.Version = fmt.Sprintf("%s (commit %s, built %s)", version, commit, date)
	if err := rootCmd.Execute(); err != nil {
		// Cobra already prints the error; we just set a non-zero exit code.
		os.Exit(1)
	}
}
