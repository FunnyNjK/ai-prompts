package cmd

import (
	"encoding/json"
	"fmt"

	"github.com/spf13/cobra"
	"github.com/you/my-cli/internal/greeter"
)

func init() {
	var (
		name   string
		asJSON bool
	)

	greetCmd := &cobra.Command{
		Use:   "greet",
		Short: "Print a greeting",
		// RunE returns errors up the stack instead of printing/exiting here.
		RunE: func(cmd *cobra.Command, args []string) error {
			// Thin command layer: validate the flag, delegate to internal logic.
			msg, err := greeter.Greet(name)
			if err != nil {
				return err
			}

			if asJSON {
				out, err := json.Marshal(map[string]string{"greeting": msg})
				if err != nil {
					return err
				}
				fmt.Fprintln(cmd.OutOrStdout(), string(out))
				return nil
			}

			fmt.Fprintln(cmd.OutOrStdout(), msg)
			return nil
		},
	}

	greetCmd.Flags().StringVar(&name, "name", "world", "name to greet")
	greetCmd.Flags().BoolVar(&asJSON, "json", false, "emit machine-readable JSON output")

	rootCmd.AddCommand(greetCmd)
}
