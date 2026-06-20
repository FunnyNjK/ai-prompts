// Package greeter holds the real logic, decoupled from Cobra so it can be
// unit-tested without invoking the CLI.
package greeter

import (
	"fmt"
	"strings"
)

// Greet builds a greeting for name. It validates input and returns an error
// rather than panicking, so the command layer can surface a clean message.
func Greet(name string) (string, error) {
	name = strings.TrimSpace(name)
	if name == "" {
		return "", fmt.Errorf("name must not be empty")
	}
	return fmt.Sprintf("Hello, %s!", name), nil
}
