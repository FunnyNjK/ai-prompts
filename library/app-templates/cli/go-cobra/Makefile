# Adjust BINARY to your module name.
BINARY := my-cli
PKG    := ./...

.PHONY: build test lint vet fmt tidy clean run

build: ## Compile the CLI binary
	go build -o $(BINARY) .

test: ## Run all tests
	go test $(PKG)

vet: ## Run go vet
	go vet $(PKG)

lint: ## Run golangci-lint (install: https://golangci-lint.run/usage/install/)
	golangci-lint run

fmt: ## Format the codebase
	go fmt $(PKG)

tidy: ## Sync go.mod / go.sum
	go mod tidy

run: build ## Build then run the binary
	./$(BINARY)

clean: ## Remove build artifacts
	rm -rf $(BINARY) $(BINARY).exe dist/
