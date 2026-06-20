# Build/test/lint/run for the Go HTTP service.
# The runnable example lives under ./example. Point these at your own module
# layout (e.g. ./cmd/api) once you copy the example out.

BINARY      ?= api
PKG         ?= ./example/cmd/api
BIN_DIR     ?= bin

.PHONY: all build run test test-race lint vet fmt tidy clean

all: lint test build

build: ## Compile the API binary into ./bin
	go build -o $(BIN_DIR)/$(BINARY) $(PKG)

run: ## Run the API locally
	go run $(PKG)

test: ## Run tests
	go test ./...

test-race: ## Run tests with the race detector
	go test -race ./...

vet: ## Run go vet
	go vet ./...

lint: ## Run golangci-lint (install: https://golangci-lint.run)
	golangci-lint run

fmt: ## Format all Go source
	gofmt -w .

tidy: ## Sync go.mod/go.sum
	go mod tidy

clean: ## Remove build artifacts
	rm -rf $(BIN_DIR)
