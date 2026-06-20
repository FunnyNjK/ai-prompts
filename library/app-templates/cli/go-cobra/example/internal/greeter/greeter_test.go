package greeter

import "testing"

func TestGreet(t *testing.T) {
	tests := []struct {
		name    string
		input   string
		want    string
		wantErr bool
	}{
		{name: "simple", input: "Ada", want: "Hello, Ada!"},
		{name: "default", input: "world", want: "Hello, world!"},
		{name: "trims whitespace", input: "  Grace  ", want: "Hello, Grace!"},
		{name: "empty is an error", input: "", wantErr: true},
		{name: "whitespace-only is an error", input: "   ", wantErr: true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := Greet(tt.input)
			if (err != nil) != tt.wantErr {
				t.Fatalf("Greet(%q) error = %v, wantErr %v", tt.input, err, tt.wantErr)
			}
			if got != tt.want {
				t.Errorf("Greet(%q) = %q, want %q", tt.input, got, tt.want)
			}
		})
	}
}
