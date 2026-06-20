# --- build stage ---
FROM golang:1.22 AS build
WORKDIR /src

# Cache dependencies first.
COPY go.mod go.sum* ./
RUN go mod download

COPY . .

# Static binary: no cgo, trimmed paths, stripped symbols.
RUN CGO_ENABLED=0 GOOS=linux go build \
    -trimpath -ldflags="-s -w" \
    -o /out/api ./example/cmd/api

# --- final stage ---
# Distroless static: no shell, runs as nonroot. Swap to scratch if you
# don't need CA certs / tzdata.
FROM gcr.io/distroless/static-debian12:nonroot
WORKDIR /
COPY --from=build /out/api /api
EXPOSE 8080
USER nonroot:nonroot
ENTRYPOINT ["/api"]
