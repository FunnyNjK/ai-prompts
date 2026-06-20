// Command my-cli is a minimal Cobra-based CLI starter.
package main

import "github.com/you/my-cli/cmd"

// Set via -ldflags at release time (see .goreleaser.yml).
var (
	version = "dev"
	commit  = "none"
	date    = "unknown"
)

func main() {
	cmd.Execute(version, commit, date)
}
